import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyRequestSession } from '@/lib/auth';
import { verifyCliToken } from '@/lib/cli-token';
import { resolveRequestedLocalPath } from '@/lib/local-file';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!(await verifyRequestSession(req.headers.cookie)) && !verifyCliToken(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const target = typeof req.body?.target === 'string' ? req.body.target : '';
  if (!target.trim()) {
    return res.status(400).json({ error: 'target is required', code: 'invalid-target' });
  }

  const resolved = await resolveRequestedLocalPath(target);
  if (!resolved.ok) {
    return res.status(resolved.status).json({ error: resolved.error, code: resolved.code });
  }

  return res.status(200).json({
    proxyUrl: resolved.proxyUrl,
    displayUrl: resolved.displayUrl,
    realPath: resolved.realPath,
    isDirectory: resolved.isDirectory,
    basename: resolved.basename,
    markdownNonce: resolved.markdownNonce,
  });
};

export default handler;
