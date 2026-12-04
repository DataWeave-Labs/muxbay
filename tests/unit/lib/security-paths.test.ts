import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { isSafeHttpUrl, sanitizeRelativeRedirectPath } from '@/lib/url-safety';
import { isSafeWorkspaceId, assertSafeWorkspaceId } from '@/lib/layout-store';
import { isSafeRelativeCopyPath, applyProjectWorktreeHooks } from '@/lib/project-config';
import {
  isAllowedJsonlPath,
  isCodexJsonlPath,
  isOmpJsonlPath,
  sanitizeAllowedJsonlPath,
} from '@/lib/path-validation';
import { readHookSessionMeta } from '@/lib/providers/pi/hook-handler';

describe('security path & URL guards', () => {
  const tempDirs: string[] = [];

  afterEach(async () => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop()!;
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('validates HTTP/HTTPS URLs and safe relative redirect paths', () => {
    expect(isSafeHttpUrl('https://example.com/a?b=1')).toBe(true);
    expect(isSafeHttpUrl('http://localhost:8022')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>')).toBe(false);
    expect(isSafeHttpUrl('file:///etc/passwd')).toBe(false);
    expect(isSafeHttpUrl('')).toBe(false);
    expect(isSafeHttpUrl(123)).toBe(false);

    expect(sanitizeRelativeRedirectPath('/stats?period=7d')).toBe('/stats?period=7d');
    expect(sanitizeRelativeRedirectPath('//evil.com')).toBe('/');
    expect(sanitizeRelativeRedirectPath('https://evil.com')).toBe('/');
    expect(sanitizeRelativeRedirectPath('/a\\b')).toBe('/');
    expect(sanitizeRelativeRedirectPath('/a\0b')).toBe('/');
    expect(sanitizeRelativeRedirectPath(undefined)).toBe('/');
  });

  it('enforces safe workspace IDs and rejects traversal', () => {
    expect(isSafeWorkspaceId('ws-123_abc')).toBe(true);
    expect(isSafeWorkspaceId('../escape')).toBe(false);
    expect(isSafeWorkspaceId('ws/sub')).toBe(false);
    expect(isSafeWorkspaceId('')).toBe(false);
    expect(isSafeWorkspaceId(null)).toBe(false);

    expect(() => assertSafeWorkspaceId('../escape')).toThrow();
    expect(() => assertSafeWorkspaceId('ws/sub')).toThrow();
    expect(assertSafeWorkspaceId('ws-valid_1')).toContain(`${path.sep}workspaces${path.sep}ws-valid_1`);
  });

  it('validates copyFiles paths and blocks symlinks escaping repository root', async () => {
    expect(isSafeRelativeCopyPath('.env.local')).toBe(true);
    expect(isSafeRelativeCopyPath('../secret')).toBe(false);
    expect(isSafeRelativeCopyPath('/etc/passwd')).toBe(false);
    expect(isSafeRelativeCopyPath('.git/config')).toBe(false);
    expect(isSafeRelativeCopyPath('C:\\Windows\\win.ini')).toBe(false);

    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-sec-paths-'));
    tempDirs.push(root);
    const repo = path.join(root, 'repo');
    const worktree = path.join(root, 'worktree');
    const outsideFile = path.join(root, 'outside-secret.txt');

    await fs.mkdir(repo, { recursive: true });
    await fs.mkdir(worktree, { recursive: true });
    await fs.writeFile(outsideFile, 'top-secret');
    await fs.writeFile(path.join(repo, '.env.local'), 'SAFE=1\n');
    await fs.symlink(outsideFile, path.join(repo, 'escape-link.txt'));
    await fs.writeFile(
      path.join(repo, 'muxbay.json'),
      JSON.stringify({
        worktree: {
          copyFiles: ['.env.local', 'escape-link.txt', '../outside-secret.txt'],
        },
      }),
    );

    const result = await applyProjectWorktreeHooks(repo, worktree);
    expect(result.copiedFiles).toEqual(['.env.local']);
    expect(result.skippedFiles).toContain('escape-link.txt');
    expect(result.skippedFiles).toContain('../outside-secret.txt');
    expect(await fs.readFile(path.join(worktree, '.env.local'), 'utf8')).toBe('SAFE=1\n');
    await expect(fs.stat(path.join(worktree, 'escape-link.txt'))).rejects.toThrow();
  });

  it('rejects non-jsonl and traversal paths in path-validation and readHookSessionMeta', async () => {
    const codexRoot = path.join(os.homedir(), '.codex', 'sessions');
    const ompRoot = path.join(os.homedir(), '.omp', 'agent', 'sessions');
    const ompSession = path.join(ompRoot, '2026', 'session.jsonl');
    expect(isCodexJsonlPath(path.join(codexRoot, '2026', '01', '01', 'rollout.jsonl'))).toBe(true);
    expect(isCodexJsonlPath(path.join(codexRoot, '..', '..', 'etc', 'passwd'))).toBe(false);
    expect(isCodexJsonlPath(path.join(codexRoot, 'rollout.txt'))).toBe(false);
    expect(isOmpJsonlPath(ompSession)).toBe(true);
    expect(isAllowedJsonlPath(ompSession)).toBe(true);
    expect(sanitizeAllowedJsonlPath(ompSession)).toBe(ompSession);
    expect(sanitizeAllowedJsonlPath('/etc/passwd')).toBeNull();
    expect(sanitizeAllowedJsonlPath('/tmp/random.jsonl')).toBeNull();
    expect(isAllowedJsonlPath('/etc/passwd')).toBe(false);
    expect(isAllowedJsonlPath('/tmp/random.jsonl')).toBe(false);
    await expect(readHookSessionMeta('/etc/passwd')).resolves.toBeNull();
    await expect(readHookSessionMeta('/tmp/random.jsonl')).resolves.toBeNull();
  });
});
