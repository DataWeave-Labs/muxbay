import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { agyHookEvents } from '@/lib/providers/agy/hook-events';
import type {
  IAgentSessionDetectionOptions,
  IAgentSessionWatchOptions,
  ISessionWatcher,
} from '@/lib/providers/types';
import { isLinux } from '@/lib/platform';
import {
  getChildPids,
  getProcessArgs,
  getProcessCwd,
  getProcessOpenFiles,
  isProcessRunning,
} from '@/lib/process-utils';
import type { ISessionInfo } from '@/types/timeline';

const PID_POLL_INTERVAL = 5_000;
const LSOF_TIMEOUT_MS = 2_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PRESENCE_LOCK_RE = /\/presence\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.lock$/i;

const NOT_RUNNING: ISessionInfo = {
  status: 'not-running',
  sessionId: null,
  jsonlPath: null,
  pid: null,
  startedAt: null,
  cwd: null,
};

export const resolveAgyDir = (): string =>
  path.join(os.homedir(), '.gemini', 'antigravity-cli');

export const getAgyTranscriptPath = (sessionId: string, agyDir = resolveAgyDir()): string =>
  path.join(agyDir, 'brain', sessionId, '.system_generated', 'logs', 'transcript.jsonl');

export const matchesAgyArgs = (args: string): boolean =>
  /(?:^|\s|\/)agy(?:\s|$)/i.test(args.trim());

export const extractConversationArgument = (args: string): string | null => {
  const match = args.match(
    /(?:^|\s)(?:--conversation|--resume|-r)(?:=|\s+)["']?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i,
  );
  return match?.[1] ?? null;
};

export const findAgySessionById = async (
  sessionId: string,
  options: { agyDir?: string } = {},
): Promise<{ sessionId: string; jsonlPath: string; mtimeMs: number } | null> => {
  if (!UUID_RE.test(sessionId)) return null;
  const jsonlPath = getAgyTranscriptPath(sessionId, options.agyDir ?? resolveAgyDir());
  try {
    const stat = await fs.stat(jsonlPath);
    return { sessionId, jsonlPath, mtimeMs: stat.mtimeMs };
  } catch {
    return null;
  }
};

const collectDescendants = async (panePid: number, preloaded?: number[]): Promise<number[]> => {
  const direct = preloaded ?? await getChildPids(panePid);
  if (direct.length === 0) return [];
  const grandchildren = (await Promise.all(direct.map(getChildPids))).flat();
  return [...direct, ...grandchildren];
};

const findAgyProcess = async (
  pids: number[],
): Promise<{ pid: number; cwd: string | null; args: string } | null> => {
  for (const pid of pids) {
    const args = await getProcessArgs(pid);
    if (!args || !matchesAgyArgs(args)) continue;
    return { pid, cwd: await getProcessCwd(pid), args };
  }
  return null;
};

const findPresenceLockSessionId = async (pid: number, agyDir: string): Promise<string | null> => {
  const presencePrefix = path.resolve(agyDir, 'presence');

  if (isLinux) {
    try {
      const entries = await fs.readdir(`/proc/${pid}/fd`);
      for (const fd of entries) {
        try {
          const target = await fs.readlink(`/proc/${pid}/fd/${fd}`);
          if (!target.startsWith(presencePrefix)) continue;
          const match = target.match(PRESENCE_LOCK_RE);
          if (match) return match[1];
        } catch {
          // fd closed or unreadable
        }
      }
    } catch {
      return null;
    }
    return null;
  }

  const openFiles = await getProcessOpenFiles(pid, { timeoutMs: LSOF_TIMEOUT_MS });
  for (const target of openFiles) {
    if (!target.startsWith(presencePrefix)) continue;
    const match = target.match(PRESENCE_LOCK_RE);
    if (match) return match[1];
  }
  return null;
};

const findLatestHistorySessionForCwd = async (
  cwd: string,
  agyDir: string,
): Promise<{ sessionId: string; jsonlPath: string; mtimeMs: number } | null> => {
  let rawHistory: string;
  try {
    rawHistory = await fs.readFile(path.join(agyDir, 'history.jsonl'), 'utf-8');
  } catch {
    return null;
  }

  const normalizedCwd = path.resolve(cwd);
  const candidates = new Map<string, number>();

  for (const line of rawHistory.split('\n')) {
    if (!line.trim()) continue;
    try {
      const row = JSON.parse(line) as {
        conversationId?: unknown;
        workspace?: unknown;
        timestamp?: unknown;
      };
      if (typeof row.conversationId !== 'string' || !UUID_RE.test(row.conversationId)) continue;
      if (typeof row.workspace !== 'string' || path.resolve(row.workspace) !== normalizedCwd) continue;
      const ts = typeof row.timestamp === 'number' && Number.isFinite(row.timestamp) ? row.timestamp : 0;
      const prev = candidates.get(row.conversationId) ?? -1;
      if (ts > prev) candidates.set(row.conversationId, ts);
    } catch {
      // skip malformed lines
    }
  }

  const sorted = Array.from(candidates.entries()).sort((a, b) => b[1] - a[1]);
  for (const [conversationId] of sorted) {
    const found = await findAgySessionById(conversationId, { agyDir });
    if (found) return found;
  }
  return null;
};

const checkTranscriptExists = async (jsonlPath: string): Promise<boolean> => {
  try {
    await fs.access(jsonlPath);
    return true;
  } catch {
    return false;
  }
};

export const isAgySubagentConversation = async (
  parentSessionId: string,
  candidateSessionId: string,
  agyDir = resolveAgyDir(),
): Promise<boolean> => {
  if (!UUID_RE.test(parentSessionId) || !UUID_RE.test(candidateSessionId)) return false;
  const subagentMetaPath = path.join(
    agyDir,
    'brain',
    parentSessionId,
    '.system_generated',
    'subagents',
    `${candidateSessionId}.json`,
  );
  try {
    await fs.access(subagentMetaPath);
    return true;
  } catch {
    return false;
  }
};

export const resolvePrimaryAgySessionId = async (
  panePid: number,
  agyDir = resolveAgyDir(),
): Promise<string | null> => {
  const direct = await getChildPids(panePid);
  let found = await findAgyProcess(direct);
  if (!found && direct.length > 0) {
    const grandchildren = (await Promise.all(direct.map(getChildPids))).flat();
    found = await findAgyProcess(grandchildren);
  }
  if (!found) return null;
  return (await findPresenceLockSessionId(found.pid, agyDir)) ?? extractConversationArgument(found.args);
};

export const isAgyRunning = async (
  panePid: number,
  preloadedChildPids?: number[],
): Promise<boolean> => {
  const descendants = await collectDescendants(panePid, preloadedChildPids);
  return (await findAgyProcess(descendants)) !== null;
};

export const detectActiveSession = async (
  panePid: number,
  preloadedChildPids?: number[],
  options: IAgentSessionDetectionOptions = {},
): Promise<ISessionInfo> => {
  const agyDir = options.agentDir ?? resolveAgyDir();
  try {
    await fs.access(agyDir);
  } catch {
    return { ...NOT_RUNNING, status: 'not-initialized' };
  }

  const found = await findAgyProcess(await collectDescendants(panePid, preloadedChildPids));
  if (!found) return NOT_RUNNING;

  const lockSessionId = await findPresenceLockSessionId(found.pid, agyDir);
  if (lockSessionId) {
    const candidatePath = getAgyTranscriptPath(lockSessionId, agyDir);
    const exists = await checkTranscriptExists(candidatePath);
    return {
      status: 'running',
      sessionId: lockSessionId,
      jsonlPath: exists ? candidatePath : null,
      pid: found.pid,
      startedAt: null,
      cwd: found.cwd,
      explicit: true,
    };
  }

  const argSessionId = extractConversationArgument(found.args);
  if (argSessionId) {
    const candidatePath = getAgyTranscriptPath(argSessionId, agyDir);
    const exists = await checkTranscriptExists(candidatePath);
    return {
      status: 'running',
      sessionId: argSessionId,
      jsonlPath: exists ? candidatePath : null,
      pid: found.pid,
      startedAt: null,
      cwd: found.cwd,
      explicit: true,
    };
  }

  if (found.cwd && options.allowCwdFallback !== false) {
    const latest = await findLatestHistorySessionForCwd(found.cwd, agyDir);
    if (latest) {
      return {
        status: 'running',
        sessionId: latest.sessionId,
        jsonlPath: latest.jsonlPath,
        pid: found.pid,
        startedAt: null,
        cwd: found.cwd,
        explicit: false,
      };
    }
  }

  return {
    status: 'running',
    sessionId: null,
    jsonlPath: null,
    pid: found.pid,
    startedAt: null,
    cwd: found.cwd,
  };
};

export const watchSessionsDir = (
  panePid: number,
  onChange: (info: ISessionInfo) => void,
  options: IAgentSessionWatchOptions = {},
): ISessionWatcher => {
  let stopped = false;
  let currentPid: number | null = null;
  let previousKey = '';
  const watchedSession = options.tmuxSession;

  const handleSessionInfo = (tmuxSession: string, info: ISessionInfo) => {
    if (stopped || !watchedSession || tmuxSession !== watchedSession) return;
    currentPid = info.pid;
    previousKey = `${info.status}:${info.pid ?? ''}:${info.sessionId ?? ''}:${info.jsonlPath ?? ''}`;
    onChange(info);
  };
  if (watchedSession) agyHookEvents.on('session-info', handleSessionInfo);

  const poll = async () => {
    if (stopped) return;
    if (currentPid && !await isProcessRunning(currentPid)) currentPid = null;
    const info = await detectActiveSession(panePid, undefined, {
      allowCwdFallback: true,
      agentDir: options.agentDir,
    });
    currentPid = info.pid;
    const key = `${info.status}:${info.pid ?? ''}:${info.sessionId ?? ''}:${info.jsonlPath ?? ''}`;
    if (key !== previousKey) {
      previousKey = key;
      onChange(info);
    }
  };

  const timer = setInterval(poll, PID_POLL_INTERVAL);
  if (!options.skipInitial) void poll();
  return {
    stop: () => {
      stopped = true;
      clearInterval(timer);
      if (watchedSession) agyHookEvents.off('session-info', handleSessionInfo);
    },
  };
};
