import type { NextApiRequest, NextApiResponse } from 'next';
import { getGitRepoInfo, getWorktreeStatus, isManagedWorktreePath } from '@/lib/git-worktree';
import { getActiveWorkspaceId, getWorkspaceById } from '@/lib/workspace-store';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const statusPath = typeof req.query.statusPath === 'string' ? req.query.statusPath : '';
  if (statusPath) {
    if (!isManagedWorktreePath(statusPath)) {
      return res.status(400).json({ error: 'Unmanaged worktree path' });
    }
    const status = await getWorktreeStatus(statusPath);
    return res.status(200).json(status);
  }

  const wsId = (req.query.workspace as string) || await getActiveWorkspaceId();
  if (!wsId) {
    return res.status(200).json({ isGitRepo: false });
  }

  const ws = await getWorkspaceById(wsId);
  const rootDir = ws?.directories?.[0];
  if (!rootDir) {
    return res.status(200).json({ isGitRepo: false });
  }

  const info = await getGitRepoInfo(rootDir);
  return res.status(200).json(info);
};

export default handler;
