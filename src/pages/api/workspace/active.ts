import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { updateActive } from '@/lib/workspace-store';

const ActivePatchSchema = z.object({
  activeWorkspaceId: z.string().nullable().optional(),
  sidebarCollapsed: z.boolean().optional(),
  sidebarWidth: z.number().finite().min(120).max(800).optional(),
});

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'PATCH') {
    res.setHeader('Allow', 'PATCH');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const parsed = ActivePatchSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload' });
  }
  await updateActive({
    activeWorkspaceId: parsed.data.activeWorkspaceId ?? undefined,
    sidebarCollapsed: parsed.data.sidebarCollapsed,
    sidebarWidth: parsed.data.sidebarWidth,
  });
  return res.status(200).json({ ok: true });
};

export default handler;
