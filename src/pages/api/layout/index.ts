import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { getLayout, isSafeWorkspaceId, patchLayout } from '@/lib/layout-store';
import { getActiveWorkspaceId, getWorkspaceById } from '@/lib/workspace-store';
import { createLogger } from '@/lib/logger';

const log = createLogger('layout');

const PatchLayoutSchema = z.object({
  activePaneId: z.string().min(1).optional(),
  ratioUpdate: z.object({
    path: z.array(z.number().int().nonnegative()),
    ratio: z.number().finite().min(0.05).max(0.95),
  }).optional(),
  equalize: z.boolean().optional(),
  diffSettings: z.object({
    viewMode: z.enum(['unified', 'split']).optional(),
    baseRef: z.string().optional(),
    showUntracked: z.boolean().optional(),
    wrap: z.boolean().optional(),
  }).passthrough().optional(),
});

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const wsId = (req.query.workspace as string) || await getActiveWorkspaceId();
  if (!isSafeWorkspaceId(wsId)) {
    return res.status(400).json({ error: 'Valid workspace required' });
  }

  if (req.method === 'GET') {
    try {
      const ws = await getWorkspaceById(wsId);
      const layout = await getLayout(wsId, ws?.directories[0]);
      return res.status(200).json(layout);
    } catch (err) {
      log.error(`GET failed: ${err instanceof Error ? err.message : err}`);
      return res.status(500).json({ error: 'Failed to load layout' });
    }
  }

  if (req.method === 'PATCH') {
    const parsed = PatchLayoutSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid layout patch payload' });
    }
    try {
      const result = await patchLayout(wsId, parsed.data);
      if (!result) {
        return res.status(404).json({ error: 'Target not found' });
      }
      return res.status(200).json(result);
    } catch (err) {
      log.warn(`PATCH failed: ${err instanceof Error ? err.message : err}`);
      return res.status(400).json({ error: 'Invalid layout update target' });
    }
  }

  res.setHeader('Allow', 'GET, PATCH');
  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;
