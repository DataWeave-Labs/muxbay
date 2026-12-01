import { execFile as execFileCb } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { promisify } from 'util';
import { nanoid } from 'nanoid';
import { createLogger } from '@/lib/logger';
import { applyProjectWorktreeHooks } from '@/lib/project-config';
import type { ITabWorktree } from '@/types/terminal';
import {
  buildFanOutBranchName,
  isValidGitBranchName,
  parseWorktreeListPorcelain,
  sanitizeBranchSlug,
  stripRemotePrefix,
  suggestBranchNameFromPrompt,
  type IGitRepoInfo,
  type IParsedWorktreeEntry,
  type IWorktreeExistingPr,
} from '@/lib/git-worktree-utils';

export {
  buildFanOutBranchName,
  isValidGitBranchName,
  parseWorktreeListPorcelain,
  sanitizeBranchSlug,
  stripRemotePrefix,
  suggestBranchNameFromPrompt,
  type IGitRepoInfo,
  type IParsedWorktreeEntry,
  type IWorktreeExistingPr,
};

const execFile = promisify(execFileCb);
const log = createLogger('worktree');

export const MANAGED_WORKTREES_ROOT = path.join(os.homedir(), '.purplemux', 'worktrees');
const CMD_TIMEOUT = 15_000;

export const isManagedWorktreePath = (
  targetPath: string,
  rootDir = MANAGED_WORKTREES_ROOT,
): boolean => {
  if (!targetPath) return false;
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(targetPath);
  return resolvedTarget.startsWith(`${resolvedRoot}${path.sep}`);
};

const resolveRepoRoot = async (dir: string): Promise<string | null> => {
  try {
    const { stdout } = await execFile(
      'git',
      ['-C', dir, 'rev-parse', '--path-format=absolute', '--git-common-dir'],
      { timeout: CMD_TIMEOUT },
    );
    const commonDir = stdout.trim();
    if (commonDir.endsWith(`${path.sep}.git`) || commonDir.endsWith('/.git')) {
      return path.dirname(commonDir);
    }
  } catch {
    // fallback for older git without --path-format=absolute
  }

  try {
    const { stdout } = await execFile(
      'git',
      ['-C', dir, 'rev-parse', '--show-toplevel'],
      { timeout: CMD_TIMEOUT },
    );
    return stdout.trim() || null;
  } catch {
    return null;
  }
};

export const getGitRepoInfo = async (dir: string): Promise<IGitRepoInfo> => {
  if (!dir) return { isGitRepo: false };
  const repoRoot = await resolveRepoRoot(dir);
  if (!repoRoot) return { isGitRepo: false };

  const [headRes, localRes, remoteRes, listRes] = await Promise.allSettled([
    execFile('git', ['-C', dir, 'rev-parse', '--abbrev-ref', 'HEAD'], { timeout: CMD_TIMEOUT }),
    execFile(
      'git',
      ['-C', repoRoot, 'for-each-ref', '--sort=-committerdate', '--format=%(refname:short)', 'refs/heads'],
      { timeout: CMD_TIMEOUT },
    ),
    execFile(
      'git',
      ['-C', repoRoot, 'for-each-ref', '--sort=-committerdate', '--format=%(refname:short)', 'refs/remotes'],
      { timeout: CMD_TIMEOUT },
    ),
    execFile('git', ['-C', repoRoot, 'worktree', 'list', '--porcelain'], { timeout: CMD_TIMEOUT }),
  ]);

  const currentBranch = headRes.status === 'fulfilled' ? headRes.value.stdout.trim() : undefined;
  const localBranches = localRes.status === 'fulfilled'
    ? localRes.value.stdout.split('\n').map((s) => s.trim()).filter(Boolean)
    : [];
  const remoteBranches = remoteRes.status === 'fulfilled'
    ? remoteRes.value.stdout
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s.includes('/') && !s.endsWith('/HEAD'))
    : [];
  const worktrees = listRes.status === 'fulfilled'
    ? parseWorktreeListPorcelain(listRes.value.stdout)
    : [];

  const allSet = new Set([...localBranches, ...remoteBranches]);
  const candidates = ['origin/main', 'main', 'origin/master', 'master', currentBranch].filter(
    (c): c is string => Boolean(c && c !== 'HEAD'),
  );
  const defaultBaseBranch = candidates.find((c) => allSet.has(c)) ?? localBranches[0] ?? 'HEAD';

  return {
    isGitRepo: true,
    repoRoot,
    currentBranch,
    defaultBaseBranch,
    localBranches,
    remoteBranches,
    worktrees,
  };
};

export const createGitWorktree = async (options: {
  repoDir: string;
  branchName: string;
  baseBranch: string;
  useExistingBranch?: boolean;
  managedRoot?: string;
}): Promise<ITabWorktree> => {
  const branchName = options.branchName.trim();
  const baseBranch = options.baseBranch.trim();

  if (!isValidGitBranchName(branchName)) {
    const err = new Error('Invalid branch name') as Error & { code?: string };
    err.code = 'invalid-branch-name';
    throw err;
  }
  if (!baseBranch || baseBranch.startsWith('-')) {
    const err = new Error('Invalid base branch') as Error & { code?: string };
    err.code = 'invalid-base-branch';
    throw err;
  }

  const info = await getGitRepoInfo(options.repoDir);
  if (!info.isGitRepo || !info.repoRoot) {
    const err = new Error('Workspace directory is not a Git repository') as Error & { code?: string };
    err.code = 'not-git-repo';
    throw err;
  }

  const repoRoot = info.repoRoot;
  try {
    await execFile(
      'git',
      ['-C', repoRoot, 'rev-parse', '--verify', '--quiet', `${baseBranch}^{commit}`],
      { timeout: CMD_TIMEOUT },
    );
  } catch {
    const err = new Error(`Base branch not found: ${baseBranch}`) as Error & { code?: string };
    err.code = 'base-branch-not-found';
    throw err;
  }

  let branchExists = false;
  try {
    await execFile(
      'git',
      ['-C', repoRoot, 'show-ref', '--verify', '--quiet', `refs/heads/${branchName}`],
      { timeout: CMD_TIMEOUT },
    );
    branchExists = true;
  } catch {
    branchExists = false;
  }

  if (branchExists && !options.useExistingBranch) {
    const err = new Error(`Branch already exists: ${branchName}`) as Error & { code?: string };
    err.code = 'branch-exists';
    throw err;
  }

  const root = options.managedRoot ?? MANAGED_WORKTREES_ROOT;
  const repoHash = createHash('sha1').update(repoRoot).digest('hex').slice(0, 8);
  const repoSlug = sanitizeBranchSlug(path.basename(repoRoot));
  const wtDir = path.join(root, `${repoSlug}-${repoHash}`, `${sanitizeBranchSlug(branchName)}-${nanoid(4)}`);
  await fs.mkdir(path.dirname(wtDir), { recursive: true });

  const gitArgs = branchExists && options.useExistingBranch
    ? ['-C', repoRoot, 'worktree', 'add', wtDir, branchName]
    : ['-C', repoRoot, 'worktree', 'add', '-b', branchName, wtDir, baseBranch];

  try {
    await execFile('git', gitArgs, { timeout: CMD_TIMEOUT });
  } catch (err) {
    await fs.rm(wtDir, { recursive: true, force: true }).catch(() => {});
    throw err;
  }

  log.info(`Created git worktree ${wtDir} on branch ${branchName} (base ${baseBranch})`);
  await applyProjectWorktreeHooks(repoRoot, wtDir);
  return {
    repoRoot,
    path: wtDir,
    branch: branchName,
    baseBranch,
  };
};

export const getWorktreeStatus = async (
  worktreePath: string,
): Promise<{ exists: boolean; dirty: boolean; changedCount: number }> => {
  try {
    await fs.access(worktreePath);
  } catch {
    return { exists: false, dirty: false, changedCount: 0 };
  }

  try {
    const { stdout } = await execFile(
      'git',
      ['-C', worktreePath, 'status', '--porcelain'],
      { timeout: CMD_TIMEOUT },
    );
    const lines = stdout.split('\n').map((l) => l.trimEnd()).filter(Boolean);
    return {
      exists: true,
      dirty: lines.length > 0,
      changedCount: lines.length,
    };
  } catch {
    return { exists: true, dirty: false, changedCount: 0 };
  }
};

export const removeGitWorktree = async (
  worktree: ITabWorktree,
  options?: { force?: boolean; deleteBranch?: boolean; managedRoot?: string },
): Promise<void> => {
  if (!isManagedWorktreePath(worktree.path, options?.managedRoot ?? MANAGED_WORKTREES_ROOT)) {
    throw new Error(`Refusing to remove unmanaged worktree path: ${worktree.path}`);
  }

  const status = await getWorktreeStatus(worktree.path);
  if (status.exists && status.dirty && !options?.force) {
    const err = new Error('Worktree has uncommitted changes') as Error & { code?: string };
    err.code = 'worktree-dirty';
    throw err;
  }

  if (status.exists) {
    const args = ['-C', worktree.repoRoot, 'worktree', 'remove'];
    if (options?.force) args.push('--force');
    args.push(worktree.path);
    await execFile('git', args, { timeout: CMD_TIMEOUT });
  }

  await execFile('git', ['-C', worktree.repoRoot, 'worktree', 'prune'], { timeout: CMD_TIMEOUT }).catch(() => {});

  if (options?.deleteBranch && isValidGitBranchName(worktree.branch)) {
    try {
      await execFile(
        'git',
        ['-C', worktree.repoRoot, 'branch', options.force ? '-D' : '-d', worktree.branch],
        { timeout: CMD_TIMEOUT },
      );
    } catch (err) {
      log.warn(`Could not delete branch ${worktree.branch}: ${err instanceof Error ? err.message : err}`);
    }
  }

  log.info(`Removed git worktree ${worktree.path}`);
};

export interface IWorktreePrSummary {
  exists: boolean;
  dirty: boolean;
  changedCount: number;
  aheadCount: number;
  diffStat: string;
  ghAvailable: boolean;
  existingPr: IWorktreeExistingPr | null;
}

const REMOTE_CMD_TIMEOUT = 30_000;

export const getWorktreePrSummary = async (
  worktree: ITabWorktree,
  options?: { managedRoot?: string },
): Promise<IWorktreePrSummary> => {
  if (!isManagedWorktreePath(worktree.path, options?.managedRoot ?? MANAGED_WORKTREES_ROOT)) {
    throw new Error(`Refusing to inspect unmanaged worktree path: ${worktree.path}`);
  }

  const status = await getWorktreeStatus(worktree.path);
  if (!status.exists) {
    return {
      exists: false,
      dirty: false,
      changedCount: 0,
      aheadCount: 0,
      diffStat: '',
      ghAvailable: false,
      existingPr: null,
    };
  }

  const baseRef = worktree.baseBranch && !worktree.baseBranch.startsWith('-')
    ? worktree.baseBranch
    : 'HEAD';

  const [aheadRes, diffRes, ghRes] = await Promise.allSettled([
    execFile('git', ['-C', worktree.path, 'rev-list', '--count', `${baseRef}..HEAD`], { timeout: CMD_TIMEOUT }),
    execFile('git', ['-C', worktree.path, 'diff', '--stat', `${baseRef}...HEAD`], { timeout: CMD_TIMEOUT }),
    execFile('gh', ['--version'], { timeout: 5_000 }),
  ]);

  const aheadCount = aheadRes.status === 'fulfilled'
    ? Math.max(0, Number.parseInt(aheadRes.value.stdout.trim(), 10) || 0)
    : 0;
  const diffStat = diffRes.status === 'fulfilled' ? diffRes.value.stdout.trim() : '';
  const ghAvailable = ghRes.status === 'fulfilled';

  let existingPr: IWorktreeExistingPr | null = null;
  if (ghAvailable && isValidGitBranchName(worktree.branch)) {
    try {
      const { stdout } = await execFile(
        'gh',
        ['pr', 'view', worktree.branch, '--json', 'url,state,title'],
        { cwd: worktree.path, timeout: 10_000 },
      );
      const parsed = JSON.parse(stdout) as Partial<IWorktreeExistingPr>;
      if (typeof parsed.url === 'string' && parsed.url) {
        existingPr = {
          url: parsed.url,
          state: typeof parsed.state === 'string' ? parsed.state : 'OPEN',
          title: typeof parsed.title === 'string' ? parsed.title : worktree.branch,
        };
      }
    } catch {
      // No open/closed PR exists for this branch yet
    }
  }

  return {
    exists: true,
    dirty: status.dirty,
    changedCount: status.changedCount,
    aheadCount,
    diffStat,
    ghAvailable,
    existingPr,
  };
};

export const pushAndCreateWorktreePr = async (
  worktree: ITabWorktree,
  options: {
    createPr: boolean;
    title?: string;
    body?: string;
    draft?: boolean;
    managedRoot?: string;
  },
): Promise<{ pushed: boolean; prUrl: string | null }> => {
  if (!isManagedWorktreePath(worktree.path, options.managedRoot ?? MANAGED_WORKTREES_ROOT)) {
    throw new Error(`Refusing to push unmanaged worktree path: ${worktree.path}`);
  }
  if (!isValidGitBranchName(worktree.branch)) {
    throw new Error(`Invalid worktree branch name: ${worktree.branch}`);
  }

  await execFile(
    'git',
    ['-C', worktree.path, 'push', '-u', 'origin', worktree.branch],
    { timeout: REMOTE_CMD_TIMEOUT },
  );

  if (!options.createPr) {
    return { pushed: true, prUrl: null };
  }

  const baseName = stripRemotePrefix(worktree.baseBranch || 'main');
  if (!isValidGitBranchName(baseName)) {
    throw new Error(`Invalid PR base branch name: ${worktree.baseBranch}`);
  }

  const prTitle = (options.title ?? '').trim() || worktree.branch;
  const args = [
    'pr',
    'create',
    '--base',
    baseName,
    '--head',
    worktree.branch,
    '--title',
    prTitle,
    '--body',
    (options.body ?? '').trim(),
  ];
  if (options.draft) args.push('--draft');

  const { stdout } = await execFile('gh', args, {
    cwd: worktree.path,
    timeout: REMOTE_CMD_TIMEOUT,
  });
  const match = stdout.match(/https?:\/\/\S+/);
  return {
    pushed: true,
    prUrl: match ? match[0] : (stdout.trim() || null),
  };
};
