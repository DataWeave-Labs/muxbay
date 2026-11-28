import fs from 'fs/promises';
import { summarizeToolCall } from '@/lib/session-parser';
import { normalizeAgyToolCall } from '@/lib/session-parser-agy';
import type { IAgentRuntimeSnapshot } from '@/lib/providers/types';
import type { ICurrentAction } from '@/types/status';

const MAX_SNIPPET_LENGTH = 200;
const STALE_MS_AWAITING_API = 90_000;

const NON_TOOL_RESULT_TYPES = new Set([
  'PLANNER_RESPONSE',
  'USER_INPUT',
  'SYSTEM_MESSAGE',
  'CONVERSATION_HISTORY',
  'CHECKPOINT',
  'ERROR_MESSAGE',
]);

interface IAgyRecord {
  source?: string;
  type?: string;
  status?: string;
  created_at?: string | number;
  content?: unknown;
  tool_calls?: Array<{ name?: unknown; args?: unknown }>;
  error?: unknown;
}

const emptySnapshot = (): IAgentRuntimeSnapshot => ({
  idle: false,
  stale: false,
  lastAssistantSnippet: null,
  currentAction: null,
  reset: false,
  lastEntryTs: null,
  staleMs: 0,
  interrupted: false,
});

const compact = (text: string): string => {
  const value = text.replace(/\s+/g, ' ').trim();
  return value.length > MAX_SNIPPET_LENGTH ? `${value.slice(0, MAX_SNIPPET_LENGTH)}…` : value;
};

const timestampMs = (record: IAgyRecord): number | null => {
  const raw = record.created_at;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw !== 'string') return null;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

export const readAgyRuntimeSnapshot = async (
  jsonlPath: string,
  _options: { force?: boolean } = {},
): Promise<IAgentRuntimeSnapshot> => {
  try {
    const stat = await fs.stat(jsonlPath);
    if (stat.size === 0) return { ...emptySnapshot(), idle: true };

    const records = (await fs.readFile(jsonlPath, 'utf-8'))
      .split('\n')
      .filter((line) => line.trim())
      .flatMap((line) => {
        try {
          return [JSON.parse(line) as IAgyRecord];
        } catch {
          return [];
        }
      });

    let lastUserIndex = -1;
    let lastPlannerIndex = -1;
    let lastPlannerCalls: Array<{ name: string; args: unknown }> = [];
    let lastPlannerDone = false;
    let lastAssistantSnippet: string | null = null;
    let lastEntryTs: number | null = null;
    let interrupted = false;

    for (let index = 0; index < records.length; index += 1) {
      const record = records[index];
      const ts = timestampMs(record);
      if (ts !== null) lastEntryTs = ts;

      if (record.type === 'USER_INPUT') {
        lastUserIndex = index;
        continue;
      }

      if (record.type === 'PLANNER_RESPONSE') {
        lastPlannerIndex = index;
        lastPlannerCalls = Array.isArray(record.tool_calls)
          ? record.tool_calls
              .filter((c): c is { name: string; args?: unknown } => Boolean(c && typeof c.name === 'string'))
              .map((c) => ({ name: c.name, args: c.args }))
          : [];
        lastPlannerDone = record.status === 'DONE';
        interrupted = record.status === 'ERROR' || Boolean(record.error);
        if (typeof record.content === 'string' && record.content.trim()) {
          lastAssistantSnippet = compact(record.content);
        }
      }
    }

    let completedAfterPlanner = 0;
    let runningResultCount = 0;
    if (lastPlannerIndex >= 0) {
      for (let index = lastPlannerIndex + 1; index < records.length; index += 1) {
        const record = records[index];
        if (record.source === 'MODEL' && record.type && !NON_TOOL_RESULT_TYPES.has(record.type)) {
          if (record.status === 'RUNNING') {
            runningResultCount += 1;
          } else {
            completedAfterPlanner += 1;
          }
        }
      }
    }

    let currentAction: ICurrentAction | null = null;
    const hasPendingCalls =
      lastPlannerIndex > lastUserIndex
      && lastPlannerCalls.length > 0
      && (runningResultCount > 0 || completedAfterPlanner < lastPlannerCalls.length);

    if (hasPendingCalls) {
      const activeCall = lastPlannerCalls[Math.min(completedAfterPlanner, lastPlannerCalls.length - 1)];
      if (activeCall) {
        const { toolName, args } = normalizeAgyToolCall(activeCall.name, activeCall.args);
        currentAction = {
          toolName,
          summary: summarizeToolCall(toolName, args),
        };
      }
    }

    const terminalIdle =
      lastPlannerIndex > lastUserIndex
      && lastPlannerCalls.length === 0
      && lastPlannerDone;
    const reset = lastUserIndex > lastPlannerIndex;
    const waitingForAgent = (reset || (lastPlannerIndex > lastUserIndex && !terminalIdle)) && !currentAction;
    const elapsed = Date.now() - stat.mtimeMs;
    const stale = waitingForAgent && elapsed <= STALE_MS_AWAITING_API;
    const idle = terminalIdle || (waitingForAgent && elapsed > STALE_MS_AWAITING_API);

    return {
      idle,
      stale,
      lastAssistantSnippet,
      currentAction,
      reset,
      lastEntryTs,
      staleMs: waitingForAgent ? STALE_MS_AWAITING_API : 0,
      interrupted,
    };
  } catch {
    return emptySnapshot();
  }
};
