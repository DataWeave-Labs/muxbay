import type { NextApiRequest, NextApiResponse } from 'next';
import { needsSetup, updateConfig, generateSecret, hashPassword, MIN_PASSWORD_LENGTH } from '@/lib/config-store';
import { isInitMode } from '@/lib/auth-credentials';
import { updateAccessFromConfig } from '@/lib/access-filter';
import { verifyRequestSession, MAX_PASSWORD_LENGTH } from '@/lib/auth';
import { clearRuntimeInitMode, setRuntimeAuthCredentials } from '@/lib/auth-runtime';

const g = globalThis as unknown as { __ptSetupLock?: Promise<void> };
if (!g.__ptSetupLock) g.__ptSetupLock = Promise.resolve();

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'GET') {
    const setup = await needsSetup();
    const requiresAuth =
      setup && isInitMode() && !(await verifyRequestSession(req.headers.cookie));
    const hostEnvLocked = typeof process.env.HOST === 'string' && process.env.HOST.trim().length > 0;
    return res.status(200).json({ needsSetup: setup, requiresAuth, hostEnvLocked });
  }

  if (req.method === 'POST') {
    const { authPassword, locale, appTheme, terminalTheme, dangerouslySkipPermissions, networkAccess } = req.body ?? {};
    if (!authPassword || typeof authPassword !== 'string') {
      return res.status(400).json({ error: 'Password is required.' });
    }
    if (authPassword.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` });
    }
    if (authPassword.length > MAX_PASSWORD_LENGTH) {
      return res.status(400).json({ error: `Password must be at most ${MAX_PASSWORD_LENGTH} characters.` });
    }

    const VALID_NETWORK_ACCESS = ['localhost', 'tailscale', 'all'] as const;
    const resolvedNetworkAccess = (VALID_NETWORK_ACCESS as readonly string[]).includes(networkAccess)
      ? (networkAccess as typeof VALID_NETWORK_ACCESS[number])
      : undefined;

    let release: () => void;
    const next = new Promise<void>((r) => { release = r; });
    const prev = g.__ptSetupLock!;
    g.__ptSetupLock = next;
    await prev;

    try {
      const setup = await needsSetup();
      if (!setup) {
        return res.status(400).json({ error: 'Setup already completed.' });
      }

      if (isInitMode() && !(await verifyRequestSession(req.headers.cookie))) {
        return res.status(401).json({ error: 'Authentication required.' });
      }

      const hashedPassword = await hashPassword(authPassword);
      const authSecret = generateSecret();

      await updateConfig(
        {
          authPassword: hashedPassword,
          authSecret,
          locale: locale || 'en',
          appTheme: appTheme || 'dark',
          terminalTheme,
          dangerouslySkipPermissions: dangerouslySkipPermissions ?? false,
          ...(resolvedNetworkAccess ? { networkAccess: resolvedNetworkAccess } : {}),
        },
        () => {
          setRuntimeAuthCredentials({
            password: hashedPassword,
            secret: authSecret,
            initMode: false,
          });
          clearRuntimeInitMode();
        },
      );

      if (resolvedNetworkAccess) {
        updateAccessFromConfig(resolvedNetworkAccess);
      }

      return res.status(200).json({ ok: true });
    } finally {
      release!();
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;
