import { createHmac } from 'crypto';
import type { NextApiRequest, NextApiResponse } from 'next';
import { getCliToken } from '@/lib/cli-token';
import pkg from '../../../package.json';

const CHALLENGE_RE = /^[A-Za-z0-9_-]{16,128}$/;

const handler = (req: NextApiRequest, res: NextApiResponse) => {
  const challenge = req.headers['x-pmux-health-challenge'];
  if (typeof challenge === 'string' && CHALLENGE_RE.test(challenge)) {
    const proof = createHmac('sha256', getCliToken())
      .update(`muxbay-health-v1:${challenge}`)
      .digest('hex');
    return res.json({ app: 'muxbay', version: pkg.version, proof });
  }
  return res.json({ app: 'muxbay', version: pkg.version });
};

export default handler;
