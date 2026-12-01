import os from 'node:os';
import path from 'node:path';
import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { loadProjectConfig, runProjectWorktreePostCreate } from '@/lib/project-config';
import {
  approveProjectCommand,
  clearTrustedCommands,
  getPendingCommandApproval,
  listPendingCommandApprovals,
  listTrustedCommands,
  normalizeScopePath,
  resolvePendingCommandApproval,
  revokeProjectCommand,
} from '@/lib/trusted-commands-store';

const postBodySchema = z.object({
  action: z.enum(['approve', 'dismiss']),
  key: z.string().min(1),
});

const deleteBodySchema = z.object({
  key: z.string().min(1).optional(),
  clearAll: z.boolean().optional(),
});

const isStrictlyInsideDir = (targetPath: string, rootDir: string): boolean => {
  const normalizedRoot = normalizeScopePath(rootDir);
  const normalizedTarget = normalizeScopePath(targetPath);
  const prefix = normalizedRoot.endsWith(path.sep) ? normalizedRoot : `${normalizedRoot}${path.sep}`;
  return normalizedTarget.startsWith(prefix);
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'GET') {
    const entries = await listTrustedCommands();
    const pending = listPendingCommandApprovals();
    return res.status(200).json({ entries, pending });
  }

  if (req.method === 'POST') {
    const parsed = postBodySchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request payload' });
    }

    const { action, key } = parsed.data;
    const pending = getPendingCommandApproval(key);
    if (!pending) {
      return res.status(404).json({ error: 'Pending command approval not found' });
    }

    if (action === 'dismiss') {
      resolvePendingCommandApproval(key, { markDismissed: true });
      return res.status(200).json({ ok: true, dismissed: true, key });
    }

    const entry = await approveProjectCommand(pending.kind, pending.scopePath, pending.command);
    resolvePendingCommandApproval(key, { markDismissed: false });

    if (pending.kind === 'worktree-post-create' && pending.worktreeDir) {
      const worktreesRoot = path.join(os.homedir(), '.purplemux', 'worktrees');
      if (!isStrictlyInsideDir(pending.worktreeDir, worktreesRoot)) {
        return res.status(200).json({
          ok: true,
          entry,
          postCreateRan: false,
          postCreateError: 'Worktree path is outside managed worktrees root',
        });
      }

      const loaded = await loadProjectConfig(pending.scopePath);
      if (loaded?.config.worktree?.postCreate !== pending.command) {
        return res.status(200).json({
          ok: true,
          entry,
          postCreateRan: false,
          postCreateError: 'Project worktree.postCreate command changed since detection',
        });
      }

      const execResult = await runProjectWorktreePostCreate(
        normalizeScopePath(pending.worktreeDir),
        pending.command,
      );
      return res.status(200).json({
        ok: true,
        entry,
        postCreateRan: execResult.ran,
        ...(execResult.error ? { postCreateError: execResult.error } : {}),
      });
    }

    return res.status(200).json({ ok: true, entry });
  }

  if (req.method === 'DELETE') {
    const rawInput =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body) && Object.keys(req.body).length > 0
        ? req.body
        : { key: typeof req.query.key === 'string' ? req.query.key : undefined };

    const parsed = deleteBodySchema.safeParse(rawInput);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request payload' });
    }

    if (parsed.data.clearAll) {
      await clearTrustedCommands();
      return res.status(200).json({ ok: true, cleared: true });
    }

    if (parsed.data.key) {
      const revoked = await revokeProjectCommand(parsed.data.key);
      if (!revoked) {
        return res.status(404).json({ error: 'Trusted command not found' });
      }
      return res.status(200).json({ ok: true, revoked: true, key: parsed.data.key });
    }

    return res.status(400).json({ error: 'Specify key or clearAll: true' });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;
