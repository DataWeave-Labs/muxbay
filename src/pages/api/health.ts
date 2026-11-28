import type { NextApiRequest, NextApiResponse } from 'next';
import pkg from '../../../package.json';

const handler = (_req: NextApiRequest, res: NextApiResponse) => {
  res.json({ app: 'muxbay', version: pkg.version });
};

export default handler;
