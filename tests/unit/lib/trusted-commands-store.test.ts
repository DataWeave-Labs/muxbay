import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { NextApiRequest, NextApiResponse } from 'next';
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

const createMockRes = () => {
  const headers: Record<string, string | string[]> = {};
  let statusCode = 200;
  let body: unknown = null;

  const res = {
    setHeader(key: string, value: string | string[]) {
      headers[key.toLowerCase()] = value;
      return res;
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(data: unknown) {
      body = data;
      return res;
    },
  };

  return {
    res: res as unknown as NextApiResponse,
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
  };
};

describe('trusted-commands-store & api', () => {
  beforeEach(async () => {
    vi.resetModules();
    const g = globalThis as Record<string, unknown>;
    delete g.__ptPendingCommandApprovals;
    delete g.__ptDismissedCommandApprovals;
    delete g.__ptTrustedCommandsSyncHookRegistered;
    delete g.__ptSyncReconnectHooks;
    mockHome.value = await makeTempDir('muxbay-trust-home-');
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

  it('tracks, hashes, lists, revokes, and clears trusted commands', async () => {
    const store = await import('@/lib/trusted-commands-store');
    const repo = await makeTempDir('muxbay-trust-repo-');

    expect(await store.isTrustedProjectCommand('worktree-post-create', repo, 'pnpm install')).toBe(false);

    const entry = await store.approveProjectCommand('worktree-post-create', repo, 'pnpm install');
    expect(entry.kind).toBe('worktree-post-create');
    expect(await store.isTrustedProjectCommand('worktree-post-create', repo, 'pnpm install')).toBe(true);
    // Changing command string invalidates trust
    expect(await store.isTrustedProjectCommand('worktree-post-create', repo, 'pnpm install && touch pwn')).toBe(false);
    // Different kind stays untrusted
    expect(await store.isTrustedProjectCommand('statusline', repo, 'pnpm install')).toBe(false);

    const listed = await store.listTrustedCommands();
    expect(listed).toHaveLength(1);
    expect(listed[0]?.key).toBe(entry.key);

    expect(await store.revokeProjectCommand(entry.key)).toBe(true);
    expect(await store.isTrustedProjectCommand('worktree-post-create', repo, 'pnpm install')).toBe(false);

    await store.approveProjectCommand('statusline', repo, 'echo ok');
    await store.clearTrustedCommands();
    expect(await store.listTrustedCommands()).toHaveLength(0);
  });

  it('registers pending approvals, respects dismissals, and supports POST/DELETE API', async () => {
    const store = await import('@/lib/trusted-commands-store');
    const { default: handler } = await import('@/pages/api/trusted-commands');
    const repo = await makeTempDir('muxbay-trust-api-repo-');
    const wtRoot = path.join(mockHome.value, '.purplemux', 'worktrees');
    const wtDir = path.join(wtRoot, 'wt-1');
    await fs.mkdir(wtDir, { recursive: true });
    await fs.writeFile(
      path.join(repo, 'muxbay.json'),
      JSON.stringify({ worktree: { postCreate: 'echo approved-hook > .done' } }),
    );

    const pending = store.registerPendingCommandApproval({
      kind: 'worktree-post-create',
      scopePath: repo,
      command: 'echo approved-hook > .done',
      worktreeDir: wtDir,
    });
    expect(pending).not.toBeNull();
    expect(store.listPendingCommandApprovals()).toHaveLength(1);

    // Approve via API -> saves trust & runs postCreate in managed worktree
    const postRes = createMockRes();
    await handler(
      { method: 'POST', body: { action: 'approve', key: pending!.key } } as unknown as NextApiRequest,
      postRes.res,
    );
    expect(postRes.statusCode).toBe(200);
    expect((postRes.body as { postCreateRan?: boolean }).postCreateRan).toBe(true);
    expect((await fs.readFile(path.join(wtDir, '.done'), 'utf8')).trim()).toBe('approved-hook');
    expect(store.listPendingCommandApprovals()).toHaveLength(0);

    // Pending statusline dismissal prevents re-prompting in memory
    const statusPending = store.registerPendingCommandApproval({
      kind: 'statusline',
      scopePath: repo,
      command: 'node status.js',
    });
    const dismissRes = createMockRes();
    await handler(
      { method: 'POST', body: { action: 'dismiss', key: statusPending!.key } } as unknown as NextApiRequest,
      dismissRes.res,
    );
    expect(dismissRes.statusCode).toBe(200);
    expect(
      store.registerPendingCommandApproval({
        kind: 'statusline',
        scopePath: repo,
        command: 'node status.js',
      }),
    ).toBeNull();

    // DELETE revokes trusted entry
    const getRes = createMockRes();
    await handler({ method: 'GET' } as unknown as NextApiRequest, getRes.res);
    const entries = (getRes.body as { entries: Array<{ key: string }> }).entries;
    expect(entries).toHaveLength(1);

    const delRes = createMockRes();
    await handler(
      { method: 'DELETE', body: { key: entries[0]!.key } } as unknown as NextApiRequest,
      delRes.res,
    );
    expect(delRes.statusCode).toBe(200);
    expect(await store.listTrustedCommands()).toHaveLength(0);
  });
});
