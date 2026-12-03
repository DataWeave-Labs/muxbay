import type { NextApiRequest, NextApiResponse } from 'next';
import { removeTabFromPane, restartTabSession, patchTab } from '@/lib/layout-store';
import { getActiveWorkspaceId } from '@/lib/workspace-store';
import { getStatusManager } from '@/lib/status-manager';
import { createLogger } from '@/lib/logger';
import { isSafeBrowserUrl } from '@/lib/url-safety';
import type { ITab } from '@/types/terminal';

const log = createLogger('layout');

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const wsId = (req.query.workspace as string) || await getActiveWorkspaceId();
  if (!wsId) {
    return res.status(400).json({ error: 'No workspace found' });
  }

  const paneId = req.query.paneId as string;
  const tabId = req.query.tabId as string;

  if (req.method === 'DELETE') {
    const removeWorktree = req.query.removeWorktree === 'true';
    const forceRemoveWorktree = req.query.force === 'true';
    const deleteWorktreeBranch = req.query.deleteBranch === 'true';
    const keepSession = req.query.keepSession === 'true';
    try {
      const found = await removeTabFromPane(wsId, paneId, tabId, {
        removeWorktree,
        forceRemoveWorktree,
        deleteWorktreeBranch,
        keepSession,
      });
      if (!found) {
        return res.status(404).json({ error: 'Tab not found' });
      }
      getStatusManager().removeTab(tabId);
      return res.status(204).end();
    } catch (err) {
      if ((err as { code?: string })?.code === 'worktree-dirty') {
        return res.status(409).json({ error: 'worktree-dirty', message: 'Worktree has uncommitted changes' });
      }
      log.error(`tab deletion failed: ${err instanceof Error ? err.message : err}`);
      return res.status(500).json({ error: 'Failed to delete tab' });
    }
  }

  if (req.method === 'POST') {
    try {
      const { command } = req.body ?? {};
      const ok = await restartTabSession(wsId, paneId, tabId, command);
      if (!ok) {
        return res.status(404).json({ error: 'Tab not found' });
      }
      return res.status(200).json({ ok: true });
    } catch (err) {
      log.error(`tab restart failed: ${err instanceof Error ? err.message : err}`);
      return res.status(500).json({ error: 'Failed to restart session' });
    }
  }

  if (req.method === 'PATCH') {
    const { name, panelType, title, cwd, lastCommand, webUrl, terminalRatio, terminalCollapsed } = req.body ?? {};

    if (
      name !== undefined ||
      panelType !== undefined ||
      title !== undefined ||
      cwd !== undefined ||
      lastCommand !== undefined ||
      webUrl !== undefined ||
      terminalRatio !== undefined ||
      terminalCollapsed !== undefined
    ) {
      const patch: Partial<Pick<ITab, 'name' | 'panelType' | 'title' | 'cwd' | 'lastCommand' | 'webUrl' | 'terminalRatio' | 'terminalCollapsed'>> = {};
      if (name !== undefined) {
        if (typeof name !== 'string') {
          return res.status(400).json({ error: 'name must be a string' });
        }
        patch.name = name.trim();
      }
      if (panelType !== undefined) patch.panelType = panelType;
      if (title !== undefined) patch.title = title;
      if (cwd !== undefined) patch.cwd = cwd;
      if (lastCommand !== undefined) patch.lastCommand = lastCommand;
      if (webUrl !== undefined) {
        if (webUrl !== '' && !isSafeBrowserUrl(webUrl)) {
          return res.status(400).json({ error: 'webUrl must be a valid http(s) or file URL' });
        }
        patch.webUrl = webUrl;
      }
      if (terminalRatio !== undefined) {
        if (typeof terminalRatio !== 'number' || !Number.isFinite(terminalRatio)) {
          return res.status(400).json({ error: 'terminalRatio must be a number' });
        }
        patch.terminalRatio = Math.max(0, Math.min(100, terminalRatio));
      }
      if (terminalCollapsed !== undefined) {
        if (typeof terminalCollapsed !== 'boolean') {
          return res.status(400).json({ error: 'terminalCollapsed must be a boolean' });
        }
        patch.terminalCollapsed = terminalCollapsed;
      }

      const result = await patchTab(wsId, paneId, tabId, patch);
      if (!result) {
        return res.status(404).json({ error: 'Tab not found' });
      }
      return res.status(200).json(result);
    }

    return res.status(400).json({ error: 'No fields to update' });
  }

  res.setHeader('Allow', 'POST, DELETE, PATCH');
  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;
