import { NextRequest, NextResponse } from 'next/server';
import {
  verifySessionToken,
  signSessionToken,
  buildCookieHeader,
  SESSION_COOKIE,
  MAX_AGE,
} from '@/lib/auth';
import { verifyTokenValue } from '@/lib/cli-token';

const isCliTokenAllowedPath = (pathname: string): boolean =>
  pathname.startsWith('/api/cli/') ||
  pathname === '/api/status/statusline' ||
  pathname === '/api/status/hook' ||
  pathname === '/api/codex/launch-args' ||
  pathname === '/api/browser-data' ||
  pathname === '/api/local-file/token' ||
  pathname.startsWith('/api/uploads/');

export const proxy = async (request: NextRequest) => {
  const cliToken = request.headers.get('x-pmux-token');
  if (cliToken && isCliTokenAllowedPath(request.nextUrl.pathname) && verifyTokenValue(cliToken)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const payload = token ? await verifySessionToken(token) : null;
  if (!payload) {
    if (request.nextUrl.pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const response = NextResponse.next();

  const exp = typeof payload.exp === 'number' ? payload.exp : 0;
  const remaining = exp - Math.floor(Date.now() / 1000);
  if (remaining > 0 && remaining < MAX_AGE / 2) {
    const secure =
      request.nextUrl.protocol === 'https:' ||
      request.headers.get('x-forwarded-proto') === 'https';
    const fresh = await signSessionToken();
    response.headers.set('Set-Cookie', buildCookieHeader(fresh, secure));
  }

  return response;
};

export const config = {
  matcher: [
    '/((?!login(?:/|$)|api/auth(?:/|$)|api/install(?:/|$)|api/cli/|api/local-file/t/|api/status/hook(?:/|$)|api/health(?:/|$)|api/manifest(?:/|$)|_next(?:/|$)|favicon\\.ico$|fonts(?:/|$)|(?!api/).*\\.(?:svg|png|ico|jpg|jpeg|webp|webmanifest|ttf|woff|woff2)$).*)',
  ],
};
