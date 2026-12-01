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
    delete (globalThis as Record<string, unknown>).__ptLoginFailures;
    mockHome.value = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-auth-test-'));
    process.env.NEXTAUTH_SECRET = 'test-nextauth-secret-key-at-least-32-chars!!';
  });

  afterEach(async () => {
    process.env.NEXTAUTH_SECRET = origSecret;
    process.env.AUTH_PASSWORD = origAuthPass;
    process.env.INIT_PASSWORD = origInitPass;
    delete (globalThis as Record<string, unknown>).__ptLoginFailures;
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

    expect(MIN_PASSWORD_LENGTH).toBeGreaterThanOrEqual(4);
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
});
