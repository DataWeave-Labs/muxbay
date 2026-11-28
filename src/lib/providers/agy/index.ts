import { getDangerouslySkipPermissions } from '@/lib/config-store';
import { ensureAgyHooksConfig } from '@/lib/providers/agy/hook-config';
import { runAgyPreflight } from '@/lib/providers/agy/preflight';
import { readAgyRuntimeSnapshot } from '@/lib/providers/agy/runtime-snapshot';
import {
  detectActiveSession,
  isAgyRunning,
  watchSessionsDir,
} from '@/lib/providers/agy/session-detection';
import { readAgySessionHistoryStats } from '@/lib/providers/agy/session-history-stats';
import type { IAgentProvider } from '@/lib/providers/types';
import type { IAgentState, ITab } from '@/types/terminal';

export const AGY_PROVIDER_ID = 'agy';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BRAIN_UUID_RE = /\/brain\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\//i;

const shellSingleQuote = (value: string): string => `'${value.replace(/'/g, `'\\''`)}'`;
const isValidAgySessionId = (id: unknown): id is string => typeof id === 'string' && UUID_RE.test(id);
type TAgentField = 'sessionId' | 'jsonlPath' | 'summary';

const ensureAgentState = (tab: ITab): IAgentState => {
  if (tab.agentState?.providerId === AGY_PROVIDER_ID) return tab.agentState;
  const state: IAgentState = {
    providerId: AGY_PROVIDER_ID,
    sessionId: null,
    jsonlPath: null,
    summary: null,
  };
  tab.agentState = state;
  return state;
};

const readField = (tab: ITab, field: TAgentField): string | null =>
  tab.agentState?.providerId === AGY_PROVIDER_ID ? tab.agentState[field] ?? null : null;

const writeField = (tab: ITab, field: TAgentField, value: string | null | undefined): void => {
  ensureAgentState(tab)[field] = value ?? null;
};

const sessionIdFromJsonlPath = (jsonlPath: string | null | undefined): string | null => {
  if (!jsonlPath) return null;
  const normalized = jsonlPath.replace(/\\/g, '/');
  return normalized.match(BRAIN_UUID_RE)?.[1] ?? null;
};

const composeCommand = async (sessionId?: string): Promise<string> => {
  await ensureAgyHooksConfig();
  const skipPerms = await getDangerouslySkipPermissions();
  const parts = ['agy'];
  if (sessionId) parts.push('--conversation', shellSingleQuote(sessionId));
  if (skipPerms) parts.push('--dangerously-skip-permissions');
  return parts.join(' ');
};

export const agyProvider: IAgentProvider = {
  id: AGY_PROVIDER_ID,
  displayName: 'Gemini',
  panelType: 'agy-cli',
  matchesProcess: (commandName, args) =>
    commandName === 'agy'
    || Boolean(args?.some((arg) => /(?:^|\/)agy$/.test(String(arg)))),
  isValidSessionId: isValidAgySessionId,
  detectActiveSession,
  isAgentRunning: isAgyRunning,
  watchSessions: watchSessionsDir,
  buildLaunchCommand: () => composeCommand(),
  buildResumeCommand: async (sessionId) => {
    if (!isValidAgySessionId(sessionId)) throw new Error(`Invalid agy session ID format: ${sessionId}`);
    return composeCommand(sessionId);
  },
  readSessionId: (tab) => readField(tab, 'sessionId'),
  writeSessionId: (tab, value) => writeField(tab, 'sessionId', value),
  readJsonlPath: (tab) => readField(tab, 'jsonlPath'),
  writeJsonlPath: (tab, value) => writeField(tab, 'jsonlPath', value),
  readSummary: (tab) => readField(tab, 'summary'),
  writeSummary: (tab, value) => writeField(tab, 'summary', value),
  parsePaneTitle: () => null,
  sessionIdFromJsonlPath,
  readRuntimeSnapshot: readAgyRuntimeSnapshot,
  readSessionHistoryStats: readAgySessionHistoryStats,
  preflight: runAgyPreflight,
};
