import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  applyProjectWorktreeHooks,
  isSafeRelativeCopyPath,
  loadProjectConfig,
} from '@/lib/project-config';

const tempDirs: string[] = [];

const makeTempDir = async (prefix: string): Promise<string> => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
};

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((d) => fs.rm(d, { recursive: true, force: true })));
});

describe('project-config', () => {
  it('validates relative copyFiles paths strictly', () => {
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
    const repo = await makeTempDir('muxbay-cfg-');
    await fs.writeFile(path.join(repo, '.muxbay.json'), JSON.stringify({ worktree: { copyFiles: ['.env'] } }));
    await fs.writeFile(path.join(repo, 'muxbay.json'), JSON.stringify({ worktree: { copyFiles: ['.env.local'] } }));

    const loaded = await loadProjectConfig(repo);
    expect(loaded?.config.worktree?.copyFiles).toEqual(['.env.local']);

    const badRepo = await makeTempDir('muxbay-bad-cfg-');
    await fs.writeFile(path.join(badRepo, 'muxbay.json'), '{not-json');
    expect(await loadProjectConfig(badRepo)).toBeNull();
  });

  it('copies safe files, skips unsafe entries or missing files, and runs postCreate', async () => {
    const repo = await makeTempDir('muxbay-repo-');
    const wt = await makeTempDir('muxbay-wt-');
    const outside = await makeTempDir('muxbay-outside-');
    await fs.writeFile(path.join(outside, 'secret.txt'), 'nope');
    await fs.writeFile(path.join(repo, '.env.local'), 'PORT=8022\n');
    await fs.mkdir(path.join(repo, 'nested'), { recursive: true });
    await fs.writeFile(path.join(repo, 'nested', 'dev.json'), '{"ok":true}');
    await fs.symlink(path.join(outside, 'secret.txt'), path.join(repo, 'leak.txt'));

    await fs.writeFile(
      path.join(repo, 'muxbay.json'),
      JSON.stringify({
        worktree: {
          copyFiles: ['.env.local', 'nested/dev.json', '../outside', 'missing.txt', 'leak.txt'],
          postCreate: 'echo hook-ran > .hook-marker',
        },
      }),
    );

    const res = await applyProjectWorktreeHooks(repo, wt);
    expect(res.copiedFiles).toEqual(['.env.local', 'nested/dev.json']);
    expect(res.skippedFiles).toEqual(['../outside', 'missing.txt', 'leak.txt']);
    expect(res.postCreateRan).toBe(true);

    expect(await fs.readFile(path.join(wt, '.env.local'), 'utf8')).toBe('PORT=8022\n');
    expect(await fs.readFile(path.join(wt, 'nested', 'dev.json'), 'utf8')).toBe('{"ok":true}');
    expect((await fs.readFile(path.join(wt, '.hook-marker'), 'utf8')).trim()).toBe('hook-ran');
    await expect(fs.access(path.join(wt, 'leak.txt'))).rejects.toThrow();
  });

  it('keeps postCreate errors non-fatal', async () => {
    const repo = await makeTempDir('muxbay-repo-err-');
    const wt = await makeTempDir('muxbay-wt-err-');
    await fs.writeFile(
      path.join(repo, '.muxbay.json'),
      JSON.stringify({ worktree: { postCreate: 'exit 7' } }),
    );

    const res = await applyProjectWorktreeHooks(repo, wt);
    expect(res.postCreateRan).toBe(false);
    expect(res.postCreateError).toBeTruthy();
  });
});
