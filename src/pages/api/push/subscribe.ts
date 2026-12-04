import type { NextApiRequest, NextApiResponse } from 'next';
import { addSubscription, removeSubscription, listDeviceEndpoints } from '@/lib/push-subscriptions';
import { validatePushSubscription } from '@/lib/push-url-validation';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'GET') {
    return res.status(200).json({ devices: await listDeviceEndpoints() });
  }

  if (req.method === 'POST') {
    const validated = await validatePushSubscription(req.body);
    if (!validated.ok) {
      return res.status(400).json({ error: validated.error });
    }
    await addSubscription(validated.subscription);
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'DELETE') {
    const { endpoint } = req.body ?? {};
    if (typeof endpoint !== 'string' || !endpoint.trim() || endpoint.length > 2048) {
      return res.status(400).json({ error: 'Missing endpoint' });
    }
    await removeSubscription(endpoint);
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;
