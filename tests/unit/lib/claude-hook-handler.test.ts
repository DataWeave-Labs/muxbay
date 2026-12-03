import { describe, expect, it } from 'vitest';
import { translateClaudeHookPayload } from '@/lib/providers/claude/hook-handler';

const SESSION_ID = '11111111-2222-3333-4444-555555555555';

describe('translateClaudeHookPayload', () => {
  it('ignores subagent hooks carrying agent_id', () => {
    expect(translateClaudeHookPayload({
      session_id: SESSION_ID,
      agent_id: 'subagent-123',
      hook_event_name: 'Stop',
    }, 'stop')).toEqual({});
  });

  it('maps PreToolUse(AskUserQuestion and ExitPlanMode) to question_prompt notification', () => {
    expect(translateClaudeHookPayload({
      session_id: SESSION_ID,
      transcript_path: '/tmp/claude.jsonl',
      tool_name: 'AskUserQuestion',
    }, 'pre-tool-use')).toEqual({
      meta: { sessionId: SESSION_ID, jsonlPath: '/tmp/claude.jsonl' },
      event: { kind: 'notification', notificationType: 'question_prompt' },
    });

    expect(translateClaudeHookPayload({
      session_id: SESSION_ID,
      tool_name: 'ExitPlanMode',
    }, 'pre-tool-use')).toEqual({
      meta: { sessionId: SESSION_ID },
      event: { kind: 'notification', notificationType: 'question_prompt' },
    });
  });

  it('maps PermissionRequest, PostToolUse, and Notification(elicitation_dialog)', () => {
    expect(translateClaudeHookPayload({
      session_id: SESSION_ID,
      hook_event_name: 'PermissionRequest',
    }, 'permission-request').event).toEqual({
      kind: 'notification',
      notificationType: 'permission_prompt',
    });

    expect(translateClaudeHookPayload({
      session_id: SESSION_ID,
      hook_event_name: 'PostToolUse',
      tool_name: 'Bash',
    }, 'post-tool-use').event).toEqual({ kind: 'activity' });

    expect(translateClaudeHookPayload({
      session_id: SESSION_ID,
      hook_event_name: 'PostToolUseFailure',
      tool_name: 'Bash',
    }).event).toEqual({ kind: 'activity' });

    expect(translateClaudeHookPayload({
      session_id: SESSION_ID,
      notification_type: 'elicitation_dialog',
    }, 'notification').event).toEqual({
      kind: 'notification',
      notificationType: 'elicitation_dialog',
    });
  });

  it('preserves legacy { event, session, notificationType } payload shape', () => {
    expect(translateClaudeHookPayload({
      event: 'notification',
      session: 'pt-ws-1-pane-1-tab-1',
      notificationType: 'permission_prompt',
    })).toEqual({
      event: { kind: 'notification', notificationType: 'permission_prompt' },
    });
  });
});
