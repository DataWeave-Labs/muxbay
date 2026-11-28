import type { NextApiRequest, NextApiResponse } from 'next';
import {
  getWorktreePrSummary,
  isManagedWorktreePath,
  isValidGitBranchName,
  pushAndCreateWorktreePr,
} from '@/lib/git-worktree';
import { createLogger } from '@/lib/logger';
import type { ITabWorktree } from '@/types/terminal';

const log = createLogger('api:git:worktree-pr');

const parseWorktreeInput = (raw: unknown): ITabWorktree | null => {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const wtPath = typeof obj.path === 'string' ? obj.path.trim() : '';
  const repoRoot = typeof obj.repoRoot === 'string' ? obj.repoRoot.trim() : '';
  const branch = typeof obj.branch === 'string' ? obj.branch.trim() : '';
  const baseBranch = typeof obj.baseBranch === 'string' ? obj.baseBranch.trim() : 'main';

  if (!wtPath || !repoRoot || !isValidGitBranchName(branch)) return null;
  if (!isManagedWorktreePath(wtPath)) return null;
  return { path: wtPath, repoRoot, branch, baseBranch };
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'GET') {
    const wt = parseWorktreeInput({
      path: req.query.path,
      repoRoot: req.query.repoRoot,
      branch: req.query.branch,
      baseBranch: req.query.baseBranch,
    });
    if (!wt) {
      return res.status(400).json({ error: 'Invalid or unmanaged worktree parameters' });
    }
    try {
      const summary = await getWorktreePrSummary(wt);
      return res.status(200).json(summary);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to inspect worktree';
      log.error(`GET /api/git/worktree-pr failed: ${msg}`);
      return res.status(500).json({ error: msg });
    }
  }

  if (req.method === 'POST') {
    const body = (req.body ?? {}) as {
      worktree?: unknown;
      createPr?: unknown;
      title?: unknown;
      body?: unknown;
      draft?: unknown;
    };
    const wt = parseWorktreeInput(body.worktree);
    if (!wt) {
      return res.status(400).json({ error: 'Invalid or unmanaged worktree payload' });
    }
    try {
      const result = await pushAndCreateWorktreePr(wt, {
        createPr: body.createPr === true,
        title: typeof body.title === 'string' ? body.title : undefined,
        body: typeof body.body === 'string' ? body.body : undefined,
        draft: body.draft === true,
      });
      return res.status(200).json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to push or create PR';
      log.error(`POST /api/git/worktree-pr failed: ${msg}`);
      return res.status(500).json({ error: msg });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;
