import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyPassword } from '@/lib/config-store';
import { signSessionToken, buildCookieHeader, isSecureRequest, MAX_PASSWORD_LENGTH } from '@/lib/auth';
import { getRuntimeAuthPassword } from '@/lib/auth-runtime';

const MAX_FAILURES = 16;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_TRACKED_IPS = 1000;

interface IFailureEntry {
  count: number;
  resetAt: number;
}

const g = globalThis as unknown as {
  __ptLoginFailures?: Map<string, IFailureEntry>;
};
if (!g.__ptLoginFailures) g.__ptLoginFailures = new Map();
const failuresMap = g.__ptLoginFailures;

const isLoopbackAddr = (addr: string | undefined): boolean =>
  addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';

const getClientKey = (req: NextApiRequest): string => {
  const remoteAddr = req.socket?.remoteAddress;
  if (isLoopbackAddr(remoteAddr)) {
    const forwarded = req.headers?.['x-pmux-client-ip'];
    const clientIp = Array.isArray(forwarded) ? forwarded[0] : forwarded;
    if (typeof clientIp === 'string' && clientIp.trim()) {
      return clientIp.trim();
    }
  }
  return remoteAddr || 'unknown';
};

const pruneExpiredFailures = (now: number) => {
  for (const [k, v] of failuresMap.entries()) {
    if (now >= v.resetAt) failuresMap.delete(k);
  }
  while (failuresMap.size >= MAX_TRACKED_IPS) {
    const oldest = failuresMap.keys().next().value;
    if (oldest === undefined) break;
    failuresMap.delete(oldest);
  }
};

const isRateLimited = (key: string): boolean => {
  const entry = failuresMap.get(key);
  if (!entry) return false;
  if (Date.now() >= entry.resetAt) {
    failuresMap.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
};

const recordFailure = (key: string) => {
  const now = Date.now();
  const entry = failuresMap.get(key);
  if (!entry || now >= entry.resetAt) {
    pruneExpiredFailures(now);
    failuresMap.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count++;
  }
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientKey = getClientKey(req);
  if (isRateLimited(clientKey)) {
    return res.status(429).json({ error: 'Too many login attempts. Please try again later.' });
  }

  const { password } = req.body ?? {};
  if (typeof password !== 'string') {
    return res.status(400).json({ error: 'Password must be a string.' });
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return res.status(400).json({ error: `Password must be at most ${MAX_PASSWORD_LENGTH} characters.` });
  }

  const storedHash = getRuntimeAuthPassword();

  if (!password || !storedHash || !(await verifyPassword(password, storedHash))) {
    recordFailure(clientKey);
    return res.status(401).json({ error: 'Invalid password.' });
  }

  failuresMap.delete(clientKey);

  const token = await signSessionToken();
  const secure = isSecureRequest(req);
  res.setHeader('Set-Cookie', buildCookieHeader(token, secure));
  return res.status(200).json({ ok: true });
};

export default handler;
