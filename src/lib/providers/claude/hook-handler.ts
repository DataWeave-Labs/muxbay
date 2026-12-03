import {
  HOOK_EVENT_KINDS,
  type IAgentHookTranslation,
  type TAgentWorkStateEvent,
  type THookEventKind,
} from '@/lib/providers/types';

const HOOK_EVENT_KIND_SET: ReadonlySet<string> = new Set(HOOK_EVENT_KINDS);

const isHookEventKind = (event: string): event is THookEventKind =>
  HOOK_EVENT_KIND_SET.has(event);

export interface IClaudeHookPayload {
  session_id?: unknown;
  transcript_path?: unknown;
  cwd?: unknown;
  hook_event_name?: unknown;
  notification_type?: unknown;
  notificationType?: unknown;
  tool_name?: unknown;
  agent_id?: unknown;
  stop_hook_active?: unknown;
  event?: unknown;
  session?: unknown;
}

const QUESTION_TOOL_NAMES = new Set(['AskUserQuestion', 'ExitPlanMode']);

const stringValue = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;

const normalizeClaudeEventName = (
  queryEvent?: unknown,
  bodyEvent?: unknown,
  hookEventName?: unknown,
): string | null => {
  const fromQuery = stringValue(queryEvent);
  if (fromQuery) return fromQuery;
  const fromBody = stringValue(bodyEvent);
  if (fromBody) return fromBody;
  switch (stringValue(hookEventName)) {
    case 'SessionStart': return 'session-start';
    case 'UserPromptSubmit': return 'prompt-submit';
    case 'PreToolUse': return 'pre-tool-use';
    case 'PostToolUse':
    case 'PostToolUseFailure': return 'post-tool-use';
    case 'PermissionRequest': return 'permission-request';
    case 'Notification': return 'notification';
    case 'Stop':
    case 'StopFailure': return 'stop';
    case 'PreCompact': return 'pre-compact';
    case 'PostCompact': return 'post-compact';
    default: return null;
  }
};

export const translateClaudeHookEvent = (
  event: string,
  notificationType?: string,
): TAgentWorkStateEvent | null => {
  if (!isHookEventKind(event)) return null;
  if (event === 'notification') {
    return notificationType ? { kind: 'notification', notificationType } : { kind: 'notification' };
  }
  return { kind: event };
};

export const translateClaudeHookPayload = (
  payload: IClaudeHookPayload,
  queryEvent?: unknown,
): IAgentHookTranslation => {
  // Ignore hooks emitted by Claude subagents/teams so they never hijack the parent tab state.
  if (stringValue(payload.agent_id)) return {};

  const eventName = normalizeClaudeEventName(queryEvent, payload.event, payload.hook_event_name);
  if (!eventName) return {};

  const sessionId = stringValue(payload.session_id);
  const jsonlPath = stringValue(payload.transcript_path);
  const meta: NonNullable<IAgentHookTranslation['meta']> = {};
  if (sessionId) meta.sessionId = sessionId;
  if (jsonlPath) meta.jsonlPath = jsonlPath;
  const hasMeta = Object.keys(meta).length > 0;

  if (eventName === 'pre-tool-use') {
    const toolName = stringValue(payload.tool_name);
    const event: TAgentWorkStateEvent = toolName && QUESTION_TOOL_NAMES.has(toolName)
      ? { kind: 'notification', notificationType: 'question_prompt' }
      : { kind: 'activity' };
    return { ...(hasMeta ? { meta } : {}), event };
  }

  if (eventName === 'post-tool-use') {
    return { ...(hasMeta ? { meta } : {}), event: { kind: 'activity' } };
  }

  if (eventName === 'permission-request') {
    return {
      ...(hasMeta ? { meta } : {}),
      event: { kind: 'notification', notificationType: 'permission_prompt' },
    };
  }

  const notificationType = stringValue(payload.notification_type)
    ?? stringValue(payload.notificationType)
    ?? undefined;
  const workEvent = translateClaudeHookEvent(eventName, notificationType);
  if (!workEvent) return {};

  return {
    ...(hasMeta ? { meta } : {}),
    event: workEvent,
  };
};
