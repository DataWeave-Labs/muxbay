import type { NextApiRequest, NextApiResponse } from 'next';
import { killSession, killSessionOnSocket } from '@/lib/tmux';
import { getTmuxSessionsInventory } from '@/lib/tmux-orphans';
import { attachOrphanSessionToWorkspace } from '@/lib/layout-store';
import { getActiveWorkspaceId } from '@/lib/workspace-store';
import { getStatusManager } from '@/lib/status-manager';
import { getProcessArgs } from '@/lib/process-utils';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'GET') {
    const inventory = await getTmuxSessionsInventory();
    return res.status(200).json({
      count: inventory.total,
      attachedCount: inventory.attachedCount,
      orphans: inventory.orphans,
    });
  }

  if (req.method === 'DELETE') {
    const inventory = await getTmuxSessionsInventory();
    const allOrphans = req.query.allOrphans === 'true';

    if (allOrphans) {
      let killed = 0;
      for (const orphan of inventory.orphans) {
        if (orphan.source === 'process' || (orphan.socket ?? 'purple') !== 'purple') continue;
        await killSession(orphan.name).catch(() => {});
        killed++;
      }
      return res.status(200).json({ killed });
    }

    const session = typeof req.query.session === 'string' ? req.query.session.trim() : '';
    if (!session) {
      return res.status(400).json({ error: 'session or allOrphans=true required' });
    }

    const target = inventory.orphans.find((o) => o.name === session);
    if (!target) {
      const exists = inventory.allSessions.some((s) => s.name === session);
      if (exists) {
        return res.status(409).json({ error: 'session-attached' });
      }
      return res.status(404).json({ error: 'Session not found' });
    }

    if (target.source === 'process' && target.pid > 0) {
      const args = await getProcessArgs(target.pid);
      if (!args || !args.includes('claude')) {
        return res.status(404).json({ error: 'Process no longer running' });
      }
      try {
        process.kill(target.pid, 'SIGTERM');
      } catch {
        return res.status(404).json({ error: 'Process no longer running' });
      }
      return res.status(200).json({ ok: true });
    }

    if (target.socket === 'default') {
      await killSessionOnSocket('default', target.name);
      return res.status(200).json({ ok: true });
    }

    await killSession(target.name);
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'POST') {
    const body = req.body as { action?: unknown; sessionName?: unknown; workspaceId?: unknown } | undefined;
    if (body?.action !== 'attach' || typeof body.sessionName !== 'string' || !body.sessionName.trim()) {
      return res.status(400).json({ error: 'action="attach" and sessionName are required' });
    }

    const sessionName = body.sessionName.trim();
    const inventory = await getTmuxSessionsInventory();
    const target = inventory.orphans.find((o) => o.name === sessionName);
    if (!target) {
      const exists = inventory.allSessions.some((s) => s.name === sessionName);
      if (exists) {
        return res.status(409).json({ error: 'session-attached' });
      }
      return res.status(404).json({ error: 'Session not found' });
    }

    if (target.source === 'process' || (target.socket ?? 'purple') !== 'purple') {
      return res.status(400).json({ error: 'External session cannot be attached into a workspace tab' });
    }

    const targetWsId =
      (typeof body.workspaceId === 'string' && body.workspaceId.trim())
      || await getActiveWorkspaceId();
    if (!targetWsId) {
      return res.status(400).json({ error: 'No target workspace available' });
    }

    const tab = await attachOrphanSessionToWorkspace(sessionName, targetWsId);
    if (!tab) {
      return res.status(404).json({ error: 'Failed to attach orphan session' });
    }

    getStatusManager().registerTab(tab.id, {
      cliState: 'inactive',
      workspaceId: targetWsId,
      tabName: tab.name,
      tmuxSession: tab.sessionName,
      panelType: tab.panelType,
      agentSessionId: null,
      lastEvent: null,
      eventSeq: 0,
    });

    return res.status(200).json({ workspaceId: targetWsId, tab });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;
