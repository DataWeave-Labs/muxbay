import type { NextApiRequest, NextApiResponse } from 'next';
import { readCliProfiles, writeCliProfiles } from '@/lib/cli-profiles-store';
import { validateCliProfileInput, type ICliProfile } from '@/lib/cli-profiles-utils';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'GET') {
    const profiles = await readCliProfiles();
    return res.status(200).json({ profiles });
  }

  if (req.method === 'PUT') {
    const body = req.body as { profiles?: unknown } | undefined;
    if (!body || !Array.isArray(body.profiles)) {
      return res.status(400).json({ error: 'Invalid format: profiles array required' });
    }

    for (const item of body.profiles) {
      if (!item || typeof item !== 'object') {
        return res.status(400).json({ error: 'Invalid profile entry' });
      }
      const p = item as Record<string, unknown>;
      if (typeof p.id !== 'string' || !p.id.trim()) {
        return res.status(400).json({ error: 'Profile id is required' });
      }
      const errors = validateCliProfileInput({
        name: p.name,
        baseProvider: p.baseProvider,
        command: p.command ?? '',
      });
      if (errors.name || errors.baseProvider || errors.command) {
        return res.status(400).json({ error: 'Invalid profile data', details: errors });
      }
    }

    const saved = await writeCliProfiles(body.profiles as ICliProfile[]);
    return res.status(200).json({ profiles: saved });
  }

  res.setHeader('Allow', 'GET, PUT');
  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;
