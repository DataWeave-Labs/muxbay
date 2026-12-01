import type { NextApiRequest, NextApiResponse } from 'next';
import { isSafeWorkspaceId, moveTabBetweenWorkspaces } from '@/lib/layout-store';
import { getActiveWorkspaceId } from '@/lib/workspace-store';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const wsId = (req.query.workspace as string) || await getActiveWorkspaceId();
  if (!isSafeWorkspaceId(wsId)) {
    return res.status(400).json({ error: 'Valid workspace required' });
  }

  const paneId = req.query.paneId as string;
  const tabId = req.query.tabId as string;
  const body = req.body as { targetWorkspaceId?: unknown; targetPaneId?: unknown } | undefined;
  const targetWorkspaceId = typeof body?.targetWorkspaceId === 'string' ? body.targetWorkspaceId.trim() : '';
  const targetPaneId = typeof body?.targetPaneId === 'string' && body.targetPaneId.trim()
    ? body.targetPaneId.trim()
    : undefined;

  if (!isSafeWorkspaceId(targetWorkspaceId) || targetWorkspaceId === wsId) {
    return res.status(400).json({ error: 'Valid targetWorkspaceId required' });
  }

  const result = await moveTabBetweenWorkspaces(wsId, paneId, tabId, targetWorkspaceId, targetPaneId);
  if (!result) {
    return res.status(404).json({ error: 'Source tab or target workspace not found' });
  }

  return res.status(200).json(result);
};

export default handler;
