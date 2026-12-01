import crypto from 'node:crypto';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { atomicWriteJson, createGlobalLock } from '@/lib/atomic-fs';
import { broadcastSync, registerSyncReconnectHook } from '@/lib/sync-server';

export type TTrustedCommandKind = 'worktree-post-create' | 'statusline';

export interface ITrustedCommandEntry {
  key: string;
  kind: TTrustedCommandKind;
  scopePath: string;
  commandHash: string;
  command: string;
  approvedAt: string;
}

export interface IPendingCommandApproval {
  key: string;
  kind: TTrustedCommandKind;
  scopePath: string;
  commandHash: string;
  command: string;
  worktreeDir?: string;
  detectedAt: number;
}

interface ITrustedCommandsFile {
  entries: Record<string, ITrustedCommandEntry>;
}

const MAX_PENDING_APPROVALS = 50;
const MAX_DISMISSED_APPROVALS = 200;

const withLock = createGlobalLock('__ptTrustedCommandsLock');

const g = globalThis as unknown as {
  __ptPendingCommandApprovals?: Map<string, IPendingCommandApproval>;
  __ptDismissedCommandApprovals?: Set<string>;
  __ptTrustedCommandsSyncHookRegistered?: boolean;
};
if (!g.__ptPendingCommandApprovals) g.__ptPendingCommandApprovals = new Map();
if (!g.__ptDismissedCommandApprovals) g.__ptDismissedCommandApprovals = new Set();

const pendingMap = g.__ptPendingCommandApprovals;
const dismissedSet = g.__ptDismissedCommandApprovals;

if (!g.__ptTrustedCommandsSyncHookRegistered) {
  g.__ptTrustedCommandsSyncHookRegistered = true;
  registerSyncReconnectHook((send) => {
    for (const approval of pendingMap.values()) {
      send({ type: 'command-approval-required', approval });
    }
  });
}

const resolveStoreFilePath = (): string =>
  path.join(os.homedir(), '.purplemux', 'trusted-commands.json');

export const hashProjectCommand = (command: string): string =>
  crypto.createHash('sha256').update(command).digest('hex');

export const normalizeScopePath = (scopePath: string): string => {
  const resolved = path.resolve(scopePath);
  try {
    return fsSync.realpathSync(resolved);
  } catch {
    const parent = path.dirname(resolved);
    if (parent === resolved) return resolved;
    return path.join(normalizeScopePath(parent), path.basename(resolved));
  }
};

export const makeTrustKey = (
  kind: TTrustedCommandKind,
  scopePath: string,
  commandHash: string,
): string => `${kind}:${normalizeScopePath(scopePath)}:${commandHash}`;

const readStore = async (): Promise<ITrustedCommandsFile> => {
  try {
    const raw = await fs.readFile(resolveStoreFilePath(), 'utf-8');
    const parsed = JSON.parse(raw) as Partial<ITrustedCommandsFile>;
    if (parsed && typeof parsed.entries === 'object' && parsed.entries !== null && !Array.isArray(parsed.entries)) {
      return { entries: parsed.entries as Record<string, ITrustedCommandEntry> };
    }
  } catch {
    // missing or malformed
  }
  return { entries: {} };
};

const writeStore = async (store: ITrustedCommandsFile): Promise<void> => {
  await atomicWriteJson(resolveStoreFilePath(), store, { mode: 0o600, pretty: true });
};

export const listTrustedCommands = async (): Promise<ITrustedCommandEntry[]> => {
  const store = await readStore();
  return Object.values(store.entries).sort((a, b) => b.approvedAt.localeCompare(a.approvedAt));
};

export const isTrustedProjectCommand = async (
  kind: TTrustedCommandKind,
  scopePath: string,
  command: string,
): Promise<boolean> => {
  const trimmed = command.trim();
  if (!trimmed) return false;
  const hash = hashProjectCommand(trimmed);
  const key = makeTrustKey(kind, scopePath, hash);
  const store = await readStore();
  const entry = store.entries[key];
  return Boolean(entry && entry.commandHash === hash && entry.kind === kind);
};

export const approveProjectCommand = async (
  kind: TTrustedCommandKind,
  scopePath: string,
  command: string,
): Promise<ITrustedCommandEntry> =>
  withLock(async () => {
    const normalizedScope = normalizeScopePath(scopePath);
    const trimmed = command.trim();
    const commandHash = hashProjectCommand(trimmed);
    const key = `${kind}:${normalizedScope}:${commandHash}`;
    const entry: ITrustedCommandEntry = {
      key,
      kind,
      scopePath: normalizedScope,
      commandHash,
      command: trimmed,
      approvedAt: new Date().toISOString(),
    };
    const store = await readStore();
    store.entries[key] = entry;
    await writeStore(store);
    dismissedSet.delete(key);
    return entry;
  });

export const revokeProjectCommand = async (key: string): Promise<boolean> =>
  withLock(async () => {
    const store = await readStore();
    if (!(key in store.entries)) return false;
    delete store.entries[key];
    await writeStore(store);
    return true;
  });

export const clearTrustedCommands = async (): Promise<void> =>
  withLock(async () => {
    await writeStore({ entries: {} });
  });

export const registerPendingCommandApproval = ({
  kind,
  scopePath,
  command,
  worktreeDir,
}: {
  kind: TTrustedCommandKind;
  scopePath: string;
  command: string;
  worktreeDir?: string;
}): IPendingCommandApproval | null => {
  const normalizedScope = normalizeScopePath(scopePath);
  const trimmed = command.trim();
  if (!trimmed) return null;
  const commandHash = hashProjectCommand(trimmed);
  const key = `${kind}:${normalizedScope}:${commandHash}`;

  if (dismissedSet.has(key)) {
    return null;
  }

  const existing = pendingMap.get(key);
  if (existing && (!worktreeDir || existing.worktreeDir === worktreeDir)) {
    return existing;
  }

  while (pendingMap.size >= MAX_PENDING_APPROVALS) {
    const oldest = pendingMap.keys().next().value;
    if (oldest === undefined) break;
    pendingMap.delete(oldest);
  }

  const approval: IPendingCommandApproval = {
    key,
    kind,
    scopePath: normalizedScope,
    commandHash,
    command: trimmed,
    ...(worktreeDir ? { worktreeDir } : {}),
    detectedAt: Date.now(),
  };
  pendingMap.set(key, approval);
  broadcastSync({ type: 'command-approval-required', approval });
  return approval;
};

export const listPendingCommandApprovals = (): IPendingCommandApproval[] =>
  [...pendingMap.values()];

export const getPendingCommandApproval = (key: string): IPendingCommandApproval | undefined =>
  pendingMap.get(key);

export const resolvePendingCommandApproval = (
  key: string,
  { markDismissed = false }: { markDismissed?: boolean } = {},
): boolean => {
  const existed = pendingMap.delete(key);
  if (markDismissed) {
    while (dismissedSet.size >= MAX_DISMISSED_APPROVALS) {
      const oldest = dismissedSet.values().next().value;
      if (oldest === undefined) break;
      dismissedSet.delete(oldest);
    }
    dismissedSet.add(key);
  } else {
    dismissedSet.delete(key);
  }
  if (existed) {
    broadcastSync({ type: 'command-approval-resolved', key });
  }
  return existed;
};
