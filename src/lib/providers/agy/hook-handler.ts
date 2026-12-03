import { summarizeToolCall } from '@/lib/session-parser';
import { normalizeAgyToolCall } from '@/lib/session-parser-agy';
import { getAgyTranscriptPath } from '@/lib/providers/agy/session-detection';
import type { IAgentHookTranslation } from '@/lib/providers/types';

const SUMMARY_LIMIT = 80;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface IAgyHookPayload {
  conversationId?: unknown;
  transcriptPath?: unknown;
  cwd?: unknown;
  lastUserInput?: unknown;
  hookEventName?: unknown;
  terminationReason?: unknown;
  fullyIdle?: unknown;
  continuationActive?: unknown;
  executionNum?: unknown;
  toolCall?: {
    name?: unknown;
    args?: unknown;
  };
}

const stringValue = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;

const compact = (value: string, limit = SUMMARY_LIMIT): string => {
  const normalized = value.replace(/\s+/g, ' ').trim();
  return normalized.length > limit ? normalized.slice(0, limit) : normalized;
};

const normalizeEventName = (queryEvent?: unknown, hookEventName?: unknown): string | null => {
  const fromQuery = stringValue(queryEvent);
  if (fromQuery) return fromQuery;
  switch (stringValue(hookEventName)) {
    case 'SessionStart': return 'session-start';
    case 'PreInvocation': return 'pre-invocation';
    case 'PreToolUse': return 'pre-tool-use';
    case 'PostToolUse': return 'post-tool-use';
    case 'Stop': return 'stop';
    default: return null;
  }
};

export const translateAgyHookEvent = (
  payload: IAgyHookPayload,
  queryEvent?: unknown,
): IAgentHookTranslation => {
  const eventName = normalizeEventName(queryEvent, payload.hookEventName);
  if (!eventName) return {};

  const sessionId = stringValue(payload.conversationId);
  const rawTranscriptPath = stringValue(payload.transcriptPath);
  const jsonlPath = rawTranscriptPath ?? (sessionId && UUID_RE.test(sessionId) ? getAgyTranscriptPath(sessionId) : null);
  const cwd = stringValue(payload.cwd);

  const meta: NonNullable<IAgentHookTranslation['meta']> = {};
  if (sessionId) meta.sessionId = sessionId;
  if (jsonlPath) meta.jsonlPath = jsonlPath;
  const hasMeta = Object.keys(meta).length > 0;

  if (eventName === 'session-start') {
    return {
      ...(hasMeta ? { meta } : {}),
      event: { kind: 'session-start' },
      sessionInfo: {
        status: 'running',
        sessionId,
        jsonlPath,
        pid: null,
        startedAt: null,
        cwd,
      },
    };
  }

  if (eventName === 'pre-invocation') {
    const userInput = stringValue(payload.lastUserInput);
    if (userInput) {
      meta.lastUserMessage = userInput;
      meta.agentSummary = compact(userInput);
    }
    return {
      ...(Object.keys(meta).length > 0 ? { meta } : {}),
      event: { kind: 'prompt-submit' },
      sessionInfo: {
        status: 'running',
        sessionId,
        jsonlPath,
        pid: null,
        startedAt: null,
        cwd,
      },
    };
  }

  if (eventName === 'pre-tool-use') {
    const rawName = stringValue(payload.toolCall?.name);
    if (rawName === 'ask_question') {
      return {
        ...(hasMeta ? { meta } : {}),
        event: { kind: 'notification', notificationType: 'question_prompt' },
      };
    }
    return {
      ...(hasMeta ? { meta } : {}),
      event: { kind: 'activity' },
    };
  }

  if (eventName === 'post-tool-use') {
    const rawName = stringValue(payload.toolCall?.name);
    const summary = rawName
      ? (() => {
          const { toolName, args } = normalizeAgyToolCall(rawName, payload.toolCall?.args);
          return compact(summarizeToolCall(toolName, args), 200);
        })()
      : null;
    return {
      ...(hasMeta ? { meta } : {}),
      event: { kind: 'summary-update', summary },
    };
  }

  if (eventName === 'stop') {
    const reason = stringValue(payload.terminationReason);
    if (reason === 'USER_CANCELED') {
      return {
        ...(hasMeta ? { meta } : {}),
        event: { kind: 'interrupt' },
      };
    }
    if (payload.fullyIdle === false) {
      return {
        ...(hasMeta ? { meta } : {}),
        event: { kind: 'activity' },
      };
    }
    return {
      ...(hasMeta ? { meta } : {}),
      event: { kind: 'stop' },
    };
  }

  return {};
};
