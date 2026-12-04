import type { NextApiRequest, NextApiResponse } from 'next';
import { clearCookieHeader, isSecureRequest } from '@/lib/auth';

const handler = (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  res.setHeader('Set-Cookie', clearCookieHeader(isSecureRequest(req)));
  return res.status(200).json({ ok: true });
};

export default handler;
