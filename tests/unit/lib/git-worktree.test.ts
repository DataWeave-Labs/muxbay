import { afterEach, describe, expect, it } from 'vitest';
import { execFile as execFileCb } from 'child_process';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { promisify } from 'util';
import {
  buildFanOutBranchName,
  createGitWorktree,
  getGitRepoInfo,
  getWorktreePrSummary,
  getWorktreeStatus,
  isManagedWorktreePath,
  isValidGitBranchName,
  parseWorktreeListPorcelain,
  removeGitWorktree,
  sanitizeBranchSlug,
  stripRemotePrefix,
  suggestBranchNameFromPrompt,
} from '@/lib/git-worktree';

const execFile = promisify(execFileCb);

describe('git-worktree helpers', () => {
  it('validates git branch names strictly', () => {
    expect(isValidGitBranchName('feat/auth')).toBe(true);
    expect(isValidGitBranchName('fix-123_ok')).toBe(true);
    expect(isValidGitBranchName('')).toBe(false);
    expect(isValidGitBranchName('-bad-flag')).toBe(false);
    expect(isValidGitBranchName('bad..name')).toBe(false);
    expect(isValidGitBranchName('bad name')).toBe(false);
    expect(isValidGitBranchName('feat/foo.lock')).toBe(false);
    expect(isValidGitBranchName('bad@{1}')).toBe(false);
  });

  it('sanitizes slugs and suggests branch names from prompts', () => {
    expect(sanitizeBranchSlug('Fix Login Bug!! #42')).toBe('fix-login-bug-42');
    expect(sanitizeBranchSlug('---')).toBe('worktree');
    expect(suggestBranchNameFromPrompt('Add isolated git worktrees per tab')).toBe('task/add-isolated-git-worktrees-per');
  });

  it('enforces managed worktree path boundary against traversal', () => {
    const root = '/tmp/agentmux-managed-root';
    expect(isManagedWorktreePath('/tmp/agentmux-managed-root/repo/feat-1', root)).toBe(true);
    expect(isManagedWorktreePath('/tmp/agentmux-managed-root', root)).toBe(false);
    expect(isManagedWorktreePath('/tmp/agentmux-managed-root/../escape', root)).toBe(false);
    expect(isManagedWorktreePath('/Users/someone/project', root)).toBe(false);
  });

  it('parses git worktree list --porcelain output', () => {
    const sample = [
      'worktree /repo/main',
      'HEAD 1111111111111111111111111111111111111111',
      'branch refs/heads/main',
      '',
      'worktree /tmp/wt/feat',
      'HEAD 2222222222222222222222222222222222222222',
      'branch refs/heads/feat/test',
    ].join('\n');

    expect(parseWorktreeListPorcelain(sample)).toEqual([
      { path: '/repo/main', head: '1111111111111111111111111111111111111111', branch: 'main' },
      { path: '/tmp/wt/feat', head: '2222222222222222222222222222222222222222', branch: 'feat/test' },
    ]);
  });

  it('strips remote prefix and builds deterministic fan-out branch names', () => {
    expect(stripRemotePrefix('origin/main')).toBe('main');
    expect(stripRemotePrefix('main')).toBe('main');
    expect(buildFanOutBranchName('feat/auth', 'claude')).toBe('feat/auth-claude');
    expect(buildFanOutBranchName('feat/auth', 'agy')).toBe('feat/auth-agy');
    expect(buildFanOutBranchName('invalid branch!', 'codex')).toBe('compare/codex');
  });
});

describe('git-worktree integration with temporary git repo', () => {
  const tempDirs: string[] = [];

  afterEach(async () => {
    for (const dir of tempDirs.splice(0)) {
      await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
    }
  });

  it('creates, detects dirty state, and removes a managed git worktree', async () => {
    const sandbox = await fs.mkdtemp(path.join(os.tmpdir(), 'agentmux-wt-test-'));
    tempDirs.push(sandbox);

    const repoDir = path.join(sandbox, 'repo');
    const managedRoot = path.join(sandbox, 'managed-worktrees');
    await fs.mkdir(repoDir, { recursive: true });

    await execFile('git', ['init', '-b', 'main'], { cwd: repoDir });
    await execFile('git', ['config', 'user.email', 'test@example.com'], { cwd: repoDir });
    await execFile('git', ['config', 'user.name', 'Test'], { cwd: repoDir });
    await fs.writeFile(path.join(repoDir, 'README.md'), '# Test\n');
    await execFile('git', ['add', 'README.md'], { cwd: repoDir });
    await execFile('git', ['commit', '-m', 'init'], { cwd: repoDir });

    const info = await getGitRepoInfo(repoDir);
    expect(info.isGitRepo).toBe(true);
    expect(info.defaultBaseBranch).toBe('main');
    expect(info.localBranches).toContain('main');

    const wt = await createGitWorktree({
      repoDir,
      branchName: 'feat/isolated',
      baseBranch: 'main',
      managedRoot,
    });

    expect(wt.branch).toBe('feat/isolated');
    expect(isManagedWorktreePath(wt.path, managedRoot)).toBe(true);

    const cleanStatus = await getWorktreeStatus(wt.path);
    expect(cleanStatus).toEqual({ exists: true, dirty: false, changedCount: 0 });

    await fs.writeFile(path.join(wt.path, 'dirty.txt'), 'uncommitted');
    const dirtyStatus = await getWorktreeStatus(wt.path);
    expect(dirtyStatus).toEqual({ exists: true, dirty: true, changedCount: 1 });

    const prSummary = await getWorktreePrSummary(wt, { managedRoot });
    expect(prSummary.exists).toBe(true);
    expect(prSummary.dirty).toBe(true);
    expect(prSummary.changedCount).toBe(1);
    expect(prSummary.aheadCount).toBe(0);

    await expect(
      getWorktreePrSummary({ ...wt, path: repoDir }, { managedRoot }),
    ).rejects.toThrow('Refusing to inspect unmanaged worktree path');

    await expect(
      removeGitWorktree(wt, { force: false, managedRoot }),
    ).rejects.toMatchObject({ code: 'worktree-dirty' });

    await removeGitWorktree(wt, { force: true, deleteBranch: true, managedRoot });
    const afterRemove = await getWorktreeStatus(wt.path);
    expect(afterRemove.exists).toBe(false);
  });
});
