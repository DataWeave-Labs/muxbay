import { NextRequest } from 'next/server';
import { SignJWT } from 'jose';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const cliTokenMock = vi.hoisted(() => ({
  token: 'cli-test-token-123456',
}));

vi.mock('@/lib/cli-token', () => ({
  verifyTokenValue: (value: string | null | undefined) => value === cliTokenMock.token,
}));

const matcherRegex = (pattern: string): RegExp => new RegExp(`^${pattern}$`);

describe('proxy auth & matcher', () => {
  const origSecret = process.env.NEXTAUTH_SECRET;

  beforeEach(() => {
    process.env.NEXTAUTH_SECRET = 'test-nextauth-secret-key-at-least-32-chars!!';
  });

  afterEach(() => {
    process.env.NEXTAUTH_SECRET = origSecret;
  });

  it('allows X-Pmux-Token only on allowlisted CLI/hook routes and rejects admin routes', async () => {
    const { proxy } = await import('@/proxy');

    for (const allowedPath of ['/api/status/statusline', '/api/codex/launch-args', '/api/local-file/token']) {
      const okReq = new NextRequest(`http://localhost:8022${allowedPath}`, {
        headers: { 'x-pmux-token': cliTokenMock.token },
      });
      const okRes = await proxy(okReq);
      expect(okRes.status).toBe(200);
      expect(okRes.headers.get('location')).toBeNull();
    }

    const badReq = new NextRequest('http://localhost:8022/api/status/statusline', {
      headers: { 'x-pmux-token': 'wrong-token' },
    });
    const badRes = await proxy(badReq);
    expect(badRes.status).toBe(401);

    for (const adminPath of ['/api/trusted-commands', '/api/config', '/api/push/subscribe', '/api/cli-profiles']) {
      const adminRes = await proxy(new NextRequest(`http://localhost:8022${adminPath}`, {
        headers: { 'x-pmux-token': cliTokenMock.token },
      }));
      expect(adminRes.status).toBe(401);
    }
  });

  it('returns 401 for unauthenticated API routes and redirects pages to /login', async () => {
    const { proxy } = await import('@/proxy');

    const apiRes = await proxy(new NextRequest('http://localhost:8022/api/config'));
    expect(apiRes.status).toBe(401);

    const pageRes = await proxy(new NextRequest('http://localhost:8022/stats'));
    expect(pageRes.status).toBe(307);
    expect(pageRes.headers.get('location')).toBe('http://localhost:8022/login');
  });

  it('passes authenticated session requests and refreshes near-expiry tokens', async () => {
    const { proxy } = await import('@/proxy');
    const { SESSION_COOKIE, MAX_AGE, signSessionToken } = await import('@/lib/auth');

    const freshToken = await signSessionToken();
    const freshReq = new NextRequest('http://localhost:8022/', {
      headers: { cookie: `${SESSION_COOKIE}=${freshToken}` },
    });
    const freshRes = await proxy(freshReq);
    expect(freshRes.status).toBe(200);
    expect(freshRes.headers.get('set-cookie')).toBeNull();

    // Token expiring in < MAX_AGE / 2 should trigger rolling cookie refresh
    const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET);
    const soonExpiring = await new SignJWT({ sub: 'user' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(Math.floor(Date.now() / 1000) + Math.floor(MAX_AGE / 4))
      .sign(secret);

    const refreshReq = new NextRequest('https://example.com/', {
      headers: { cookie: `${SESSION_COOKIE}=${soonExpiring}` },
    });
    const refreshRes = await proxy(refreshReq);
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.headers.get('set-cookie')).toContain(`${SESSION_COOKIE}=`);
    expect(refreshRes.headers.get('set-cookie')).toContain('Secure');

    const forwardedHttpsReq = new NextRequest('http://127.0.0.1:8022/', {
      headers: {
        cookie: `${SESSION_COOKIE}=${soonExpiring}`,
        'x-forwarded-proto': 'https',
      },
    });
    const forwardedHttpsRes = await proxy(forwardedHttpsReq);
    expect(forwardedHttpsRes.status).toBe(200);
    expect(forwardedHttpsRes.headers.get('set-cookie')).toContain(`${SESSION_COOKIE}=`);
    expect(forwardedHttpsRes.headers.get('set-cookie')).toContain('Secure');
  });

  it('protects /api/*.png while allowing public routes and non-api static assets in matcher', async () => {
    const { config } = await import('@/proxy');
    const re = matcherRegex(config.matcher[0]);

    // Protected paths MUST match proxy
    expect(re.test('/')).toBe(true);
    expect(re.test('/api/config')).toBe(true);
    expect(re.test('/api/uploads/foo.png')).toBe(true);
    expect(re.test('/api/evil.svg')).toBe(true);
    expect(re.test('/login-evil')).toBe(true);

    // Public endpoints & non-API static assets skip proxy
    expect(re.test('/login')).toBe(false);
    expect(re.test('/api/auth/login')).toBe(false);
    expect(re.test('/api/install')).toBe(false);
    expect(re.test('/api/cli/workspaces')).toBe(false);
    expect(re.test('/api/status/hook')).toBe(false);
    expect(re.test('/api/health')).toBe(false);
    expect(re.test('/api/manifest')).toBe(false);
    expect(re.test('/_next/static/chunk.js')).toBe(false);
    expect(re.test('/favicon.ico')).toBe(false);
    expect(re.test('/fonts/Meslo.woff2')).toBe(false);
    expect(re.test('/avatars/avatar0.png')).toBe(false);
  });
});
