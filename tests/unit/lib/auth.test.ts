import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { NextApiRequest, NextApiResponse } from 'next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockHome = vi.hoisted(() => ({ value: '' }));

vi.mock('os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('os')>();
  return {
    ...actual,
    default: { ...actual, homedir: () => mockHome.value },
    homedir: () => mockHome.value,
  };
});

const createMockRes = () => {
  const headers: Record<string, string | string[]> = {};
  let statusCode = 200;
  let body: unknown = null;

  const res = {
    setHeader(key: string, value: string | string[]) {
      headers[key.toLowerCase()] = value;
      return res;
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(data: unknown) {
      body = data;
      return res;
    },
  };

  return {
    res: res as unknown as NextApiResponse,
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
    headers,
  };
};

describe('auth & credentials', () => {
  const origSecret = process.env.NEXTAUTH_SECRET;
  const origAuthPass = process.env.AUTH_PASSWORD;
  const origInitPass = process.env.INIT_PASSWORD;

  beforeEach(async () => {
    vi.resetModules();
    const g = globalThis as Record<string, unknown>;
    delete g.__ptLoginFailures;
    delete g.__ptConfigContentCache;
    delete g.__pmuxAuthRuntime;
    mockHome.value = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-auth-test-'));
    process.env.NEXTAUTH_SECRET = 'test-nextauth-secret-key-at-least-32-chars!!';
  });

  afterEach(async () => {
    process.env.NEXTAUTH_SECRET = origSecret;
    process.env.AUTH_PASSWORD = origAuthPass;
    process.env.INIT_PASSWORD = origInitPass;
    const g = globalThis as Record<string, unknown>;
    delete g.__ptLoginFailures;
    delete g.__ptConfigContentCache;
    delete g.__pmuxAuthRuntime;
    if (mockHome.value) {
      await fs.rm(mockHome.value, { recursive: true, force: true });
      mockHome.value = '';
    }
  });

  it('hashes and verifies passwords with scrypt and enforces MIN_PASSWORD_LENGTH', async () => {
    const {
      MIN_PASSWORD_LENGTH,
      hashPassword,
      verifyPassword,
      isHashedPassword,
    } = await import('@/lib/config-store');

    expect(MIN_PASSWORD_LENGTH).toBe(8);
    const hash = await hashPassword('s3cret-pass');
    expect(isHashedPassword(hash)).toBe(true);
    expect(await verifyPassword('s3cret-pass', hash)).toBe(true);
    expect(await verifyPassword('wrong-pass', hash)).toBe(false);
    expect(await verifyPassword('s3cret-pass', 'plaintext')).toBe(false);
  });

  it('signs, verifies, extracts, and detects tampered session tokens', async () => {
    const {
      SESSION_COOKIE,
      signSessionToken,
      verifySessionToken,
      verifyRequestSession,
      buildCookieHeader,
      clearCookieHeader,
      isSecureRequest,
      extractCookie,
    } = await import('@/lib/auth');

    const token = await signSessionToken();
    const payload = await verifySessionToken(token);
    expect(payload?.sub).toBe('user');

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(await verifySessionToken(tampered)).toBeNull();

    const cookieHeader = `foo=bar; ${SESSION_COOKIE}=${token}; baz=1`;
    expect(extractCookie(cookieHeader, SESSION_COOKIE)).toBe(token);
    expect(await verifyRequestSession(cookieHeader)).toBe(true);
    expect(await verifyRequestSession(`foo=bar; ${SESSION_COOKIE}=${tampered}`)).toBe(false);
    expect(await verifyRequestSession(undefined)).toBe(false);

    expect(buildCookieHeader(token, true)).toContain('Secure');
    expect(buildCookieHeader(token, false)).not.toContain('Secure');
    expect(clearCookieHeader()).toContain('Max-Age=0');
    expect(isSecureRequest({ headers: { 'x-forwarded-proto': 'https' } })).toBe(true);
    expect(isSecureRequest({ headers: { 'x-forwarded-proto': 'http' } })).toBe(false);
  });

  it('detects init mode via isInitMode()', async () => {
    const { isInitMode } = await import('@/lib/auth-credentials');
    delete process.env.INIT_PASSWORD;
    expect(isInitMode()).toBe(false);
    process.env.INIT_PASSWORD = 'temp-init-password';
    expect(isInitMode()).toBe(true);
  });

  it('validates login inputs, rejects non-strings, rate limits repeated failures, and sets cookie on success', async () => {
    const { hashPassword } = await import('@/lib/config-store');
    process.env.AUTH_PASSWORD = await hashPassword('correct-horse');
    const { default: loginHandler } = await import('@/pages/api/auth/login');

    const getRes = createMockRes();
    await loginHandler(
      { method: 'GET', headers: {}, socket: { remoteAddress: '10.0.0.1' } } as unknown as NextApiRequest,
      getRes.res,
    );
    expect(getRes.statusCode).toBe(405);

    const nonStringRes = createMockRes();
    await loginHandler(
      {
        method: 'POST',
        headers: {},
        body: { password: { $ne: '' } },
        socket: { remoteAddress: '10.0.0.1' },
      } as unknown as NextApiRequest,
      nonStringRes.res,
    );
    expect(nonStringRes.statusCode).toBe(400);

    for (let i = 0; i < 16; i++) {
      const failRes = createMockRes();
      await loginHandler(
        {
          method: 'POST',
          headers: {},
          body: { password: 'bad' },
          socket: { remoteAddress: '10.0.0.2' },
        } as unknown as NextApiRequest,
        failRes.res,
      );
      expect(failRes.statusCode).toBe(401);
    }

    const blockedRes = createMockRes();
    await loginHandler(
      {
        method: 'POST',
        headers: {},
        body: { password: 'correct-horse' },
        socket: { remoteAddress: '10.0.0.2' },
      } as unknown as NextApiRequest,
      blockedRes.res,
    );
    expect(blockedRes.statusCode).toBe(429);

    const okRes = createMockRes();
    await loginHandler(
      {
        method: 'POST',
        headers: { 'x-forwarded-proto': 'https' },
        body: { password: 'correct-horse' },
        socket: { remoteAddress: '10.0.0.3' },
      } as unknown as NextApiRequest,
      okRes.res,
    );
    expect(okRes.statusCode).toBe(200);
    expect(String(okRes.headers['set-cookie'])).toContain('session-token=');
  });

  it('defaults networkAccess to localhost and verifies currentPassword on password rotation', async () => {
    const { DEFAULT_NETWORK_ACCESS } = await import('@/lib/network-access');
    expect(DEFAULT_NETWORK_ACCESS).toBe('localhost');

    const { hashPassword, updateConfig, initConfigStore, verifyPassword, getConfig } =
      await import('@/lib/config-store');
    const { default: configHandler } = await import('@/pages/api/config');

    await initConfigStore();
    // Simulate legacy 4-char stored password hash
    const legacyHash = await hashPassword('1234');
    await updateConfig({ authPassword: legacyHash });

    // Missing currentPassword -> 400
    const missingRes = createMockRes();
    await configHandler(
      { method: 'PATCH', body: { authPassword: 'new-strong-password' } } as unknown as NextApiRequest,
      missingRes.res,
    );
    expect(missingRes.statusCode).toBe(400);

    // Wrong currentPassword -> 403
    const wrongRes = createMockRes();
    await configHandler(
      {
        method: 'PATCH',
        body: { authPassword: 'new-strong-password', currentPassword: 'wrong' },
      } as unknown as NextApiRequest,
      wrongRes.res,
    );
    expect(wrongRes.statusCode).toBe(403);

    // Short new password (< 8) -> 400 even with valid currentPassword
    const shortRes = createMockRes();
    await configHandler(
      {
        method: 'PATCH',
        body: { authPassword: 'short', currentPassword: '1234' },
      } as unknown as NextApiRequest,
      shortRes.res,
    );
    expect(shortRes.statusCode).toBe(400);

    // Valid legacy 4-char currentPassword + >=8-char new password -> 200
    const rotateRes = createMockRes();
    await configHandler(
      {
        method: 'PATCH',
        body: { authPassword: 'new-strong-password', currentPassword: '1234' },
      } as unknown as NextApiRequest,
      rotateRes.res,
    );
    expect(rotateRes.statusCode).toBe(200);
    const updated = await getConfig();
    expect(await verifyPassword('new-strong-password', updated.authPassword!)).toBe(true);
  });

  it('stores runtime credentials outside process.env and strips secrets from subprocess env', async () => {
    delete process.env.NEXTAUTH_SECRET;
    delete process.env.AUTH_PASSWORD;
    delete process.env.INIT_PASSWORD;
    process.env.__PMUX_PRISTINE_ENV = JSON.stringify({ SECRET_TOKEN: 'leaked' });

    const { setRuntimeAuthCredentials, getRuntimeAuthSecret, getRuntimeAuthPassword } =
      await import('@/lib/auth-runtime');
    const { signSessionToken, verifySessionToken } = await import('@/lib/auth');
    const { buildSanitizedSubprocessEnv } = await import('@/lib/shell-env');

    setRuntimeAuthCredentials({
      password: 'scrypt:salt:hash',
      secret: 'runtime-only-secret-at-least-32-bytes-long!!',
      initMode: false,
    });

    expect(getRuntimeAuthSecret()).toBe('runtime-only-secret-at-least-32-bytes-long!!');
    expect(getRuntimeAuthPassword()).toBe('scrypt:salt:hash');
    expect(process.env.NEXTAUTH_SECRET).toBeUndefined();
    expect(process.env.AUTH_PASSWORD).toBeUndefined();

    const jwt = await signSessionToken();
    const payload = await verifySessionToken(jwt);
    expect(payload?.sub).toBe('user');

    process.env.NEXTAUTH_SECRET = 'should-be-stripped';
    process.env.AUTH_PASSWORD = 'should-be-stripped';
    process.env.INIT_PASSWORD = 'should-be-stripped';
    const subEnv = buildSanitizedSubprocessEnv({ PATH: '/usr/bin:/bin' });
    expect(subEnv.NEXTAUTH_SECRET).toBeUndefined();
    expect(subEnv.AUTH_PASSWORD).toBeUndefined();
    expect(subEnv.INIT_PASSWORD).toBeUndefined();
    expect(subEnv.__PMUX_PRISTINE_ENV).toBeUndefined();
    expect(subEnv.PATH).toBe('/usr/bin:/bin');
    delete process.env.__PMUX_PRISTINE_ENV;
  });

  it('creates ~/.purplemux with 0700 and repairs 0644 config.json permissions to 0600 on startup', async () => {
    const baseDir = path.join(mockHome.value, '.purplemux');
    const configFile = path.join(baseDir, 'config.json');
    await fs.mkdir(baseDir, { recursive: true, mode: 0o755 });
    await fs.chmod(baseDir, 0o755);
    await fs.writeFile(configFile, JSON.stringify({ updatedAt: new Date().toISOString() }), { mode: 0o644 });
    await fs.chmod(configFile, 0o644);

    const { initConfigStore } = await import('@/lib/config-store');
    await initConfigStore();

    const dirStat = await fs.stat(baseDir);
    const fileStat = await fs.stat(configFile);
    expect(dirStat.mode & 0o777).toBe(0o700);
    expect(fileStat.mode & 0o777).toBe(0o600);
  });
});
