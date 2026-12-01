import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockHome = vi.hoisted(() => ({ value: '' }));

vi.mock('node:os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:os')>();
  return {
    ...actual,
    default: { ...actual, homedir: () => mockHome.value },
    homedir: () => mockHome.value,
  };
});

const tempDirs: string[] = [];

const makeTempDir = async (prefix: string): Promise<string> => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
};

beforeEach(async () => {
  vi.resetModules();
  const g = globalThis as Record<string, unknown>;
  delete g.__ptPendingCommandApprovals;
  delete g.__ptDismissedCommandApprovals;
  delete g.__ptTrustedCommandsSyncHookRegistered;
  delete g.__ptSyncReconnectHooks;
  mockHome.value = await makeTempDir('muxbay-projcfg-home-');
});

afterEach(async () => {
  const g = globalThis as Record<string, unknown>;
  delete g.__ptPendingCommandApprovals;
  delete g.__ptDismissedCommandApprovals;
  delete g.__ptTrustedCommandsSyncHookRegistered;
  delete g.__ptSyncReconnectHooks;
  await Promise.all(tempDirs.splice(0).map((d) => fs.rm(d, { recursive: true, force: true })));
  mockHome.value = '';
});

describe('project-config', () => {
  it('validates relative copyFiles paths strictly', async () => {
    const { isSafeRelativeCopyPath } = await import('@/lib/project-config');
    expect(isSafeRelativeCopyPath('.env.local')).toBe(true);
    expect(isSafeRelativeCopyPath('config/local.json')).toBe(true);

    expect(isSafeRelativeCopyPath('')).toBe(false);
    expect(isSafeRelativeCopyPath('/etc/passwd')).toBe(false);
    expect(isSafeRelativeCopyPath('../secrets.env')).toBe(false);
    expect(isSafeRelativeCopyPath('foo/../../bar')).toBe(false);
    expect(isSafeRelativeCopyPath('.git/config')).toBe(false);
    expect(isSafeRelativeCopyPath('C:\\secret.txt')).toBe(false);
  });

  it('prefers muxbay.json over .muxbay.json and ignores malformed json', async () => {
    const { loadProjectConfig } = await import('@/lib/project-config');
    const repo = await makeTempDir('muxbay-cfg-');
    await fs.writeFile(path.join(repo, '.muxbay.json'), JSON.stringify({ worktree: { copyFiles: ['.env'] } }));
    await fs.writeFile(path.join(repo, 'muxbay.json'), JSON.stringify({ worktree: { copyFiles: ['.env.local'] } }));

    const loaded = await loadProjectConfig(repo);
    expect(loaded?.config.worktree?.copyFiles).toEqual(['.env.local']);

    const badRepo = await makeTempDir('muxbay-bad-cfg-');
    await fs.writeFile(path.join(badRepo, 'muxbay.json'), '{not-json');
    expect(await loadProjectConfig(badRepo)).toBeNull();
  });

  it('copies safe files, blocks untrusted postCreate, and runs postCreate once approved', async () => {
    const { applyProjectWorktreeHooks } = await import('@/lib/project-config');
    const { approveProjectCommand, listPendingCommandApprovals } = await import('@/lib/trusted-commands-store');

    const repo = await makeTempDir('muxbay-repo-');
    const wt = await makeTempDir('muxbay-wt-');
    const outside = await makeTempDir('muxbay-outside-');
    await fs.writeFile(path.join(outside, 'secret.txt'), 'nope');
    await fs.writeFile(path.join(repo, '.env.local'), 'PORT=8022\n');
    await fs.mkdir(path.join(repo, 'nested'), { recursive: true });
    await fs.writeFile(path.join(repo, 'nested', 'dev.json'), '{"ok":true}');
    await fs.symlink(path.join(outside, 'secret.txt'), path.join(repo, 'leak.txt'));

    const postCreateCmd = 'echo hook-ran > .hook-marker';
    await fs.writeFile(
      path.join(repo, 'muxbay.json'),
      JSON.stringify({
        worktree: {
          copyFiles: ['.env.local', 'nested/dev.json', '../outside', 'missing.txt', 'leak.txt'],
          postCreate: postCreateCmd,
        },
      }),
    );

    const untrustedRes = await applyProjectWorktreeHooks(repo, wt);
    expect(untrustedRes.copiedFiles).toEqual(['.env.local', 'nested/dev.json']);
    expect(untrustedRes.skippedFiles).toEqual(['../outside', 'missing.txt', 'leak.txt']);
    expect(untrustedRes.postCreateRan).toBe(false);
    expect(untrustedRes.postCreatePendingApproval).toBe(true);
    expect(listPendingCommandApprovals()).toHaveLength(1);
    await expect(fs.access(path.join(wt, '.hook-marker'))).rejects.toThrow();

    expect(await fs.readFile(path.join(wt, '.env.local'), 'utf8')).toBe('PORT=8022\n');
    expect(await fs.readFile(path.join(wt, 'nested', 'dev.json'), 'utf8')).toBe('{"ok":true}');
    await expect(fs.access(path.join(wt, 'leak.txt'))).rejects.toThrow();

    await approveProjectCommand('worktree-post-create', repo, postCreateCmd);
    const trustedRes = await applyProjectWorktreeHooks(repo, wt);
    expect(trustedRes.postCreateRan).toBe(true);
    expect(trustedRes.postCreatePendingApproval).toBeUndefined();
    expect((await fs.readFile(path.join(wt, '.hook-marker'), 'utf8')).trim()).toBe('hook-ran');
  });

  it('keeps approved postCreate errors non-fatal', async () => {
    const { applyProjectWorktreeHooks } = await import('@/lib/project-config');
    const { approveProjectCommand } = await import('@/lib/trusted-commands-store');
    const repo = await makeTempDir('muxbay-repo-err-');
    const wt = await makeTempDir('muxbay-wt-err-');
    await fs.writeFile(
      path.join(repo, '.muxbay.json'),
      JSON.stringify({ worktree: { postCreate: 'exit 7' } }),
    );
    await approveProjectCommand('worktree-post-create', repo, 'exit 7');

    const res = await applyProjectWorktreeHooks(repo, wt);
    expect(res.postCreateRan).toBe(false);
    expect(res.postCreateError).toBeTruthy();
  });
});
