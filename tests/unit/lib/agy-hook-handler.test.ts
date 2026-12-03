import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { AGY_HOOK_SCRIPT_CONTENT, ensureAgyHooksConfig } from '@/lib/providers/agy/hook-config';
import { translateAgyHookEvent } from '@/lib/providers/agy/hook-handler';

const SESSION_ID = 'e728e113-7364-4974-a647-09b13d1b8e13';

describe('translateAgyHookEvent', () => {
  it('maps SessionStart to running session and session-start event', () => {
    const translation = translateAgyHookEvent({
      hookEventName: 'SessionStart',
      conversationId: SESSION_ID,
      transcriptPath: `/tmp/${SESSION_ID}/transcript.jsonl`,
      cwd: '/tmp/project',
    }, 'session-start');

    expect(translation.meta).toEqual({
      sessionId: SESSION_ID,
      jsonlPath: `/tmp/${SESSION_ID}/transcript.jsonl`,
    });
    expect(translation.event).toEqual({ kind: 'session-start' });
    expect(translation.sessionInfo).toMatchObject({
      status: 'running',
      sessionId: SESSION_ID,
      jsonlPath: `/tmp/${SESSION_ID}/transcript.jsonl`,
      cwd: '/tmp/project',
    });
  });

  it('captures lastUserInput on PreInvocation and emits prompt-submit', () => {
    const text = `  ${'check '.repeat(25)}\nprompt  `;
    const translation = translateAgyHookEvent({
      conversationId: SESSION_ID,
      lastUserInput: text,
      cwd: '/tmp/project',
    }, 'pre-invocation');

    expect(translation.meta?.lastUserMessage).toBe(text.trim());
    expect(translation.meta?.agentSummary?.length).toBeLessThanOrEqual(80);
    expect(translation.event).toEqual({ kind: 'prompt-submit' });
    expect(translation.sessionInfo?.sessionId).toBe(SESSION_ID);
  });

  it('summarizes PostToolUse tool calls without leaking extra args', () => {
    const translation = translateAgyHookEvent({
      conversationId: SESSION_ID,
      toolCall: {
        name: 'run_command',
        args: { CommandLine: '"pnpm test\necho ignored"', secret: 'do-not-leak' },
      },
    }, 'post-tool-use');

    expect(translation.event).toEqual({ kind: 'summary-update', summary: '$ pnpm test' });
    expect(JSON.stringify(translation)).not.toContain('do-not-leak');
  });

  it('maps Stop to stop, activity when fullyIdle=false, or interrupt on USER_CANCELED', () => {
    expect(translateAgyHookEvent({ terminationReason: 'NO_TOOL_CALL' }, 'stop').event).toEqual({ kind: 'stop' });
    expect(translateAgyHookEvent({ terminationReason: 'NO_TOOL_CALL', fullyIdle: true }, 'stop').event).toEqual({ kind: 'stop' });
    expect(translateAgyHookEvent({ terminationReason: 'NO_TOOL_CALL', fullyIdle: false }, 'stop').event).toEqual({ kind: 'activity' });
    expect(translateAgyHookEvent({ terminationReason: 'USER_CANCELED', fullyIdle: false }, 'stop').event).toEqual({ kind: 'interrupt' });
    expect(translateAgyHookEvent({ terminationReason: 'USER_CANCELED' }, 'stop').event).toEqual({ kind: 'interrupt' });
    expect(translateAgyHookEvent({ hookEventName: 'UnknownEvent' })).toEqual({});
  });

  it('maps PreToolUse(ask_question) to question_prompt notification and other tools to activity', () => {
    expect(
      translateAgyHookEvent({
        hookEventName: 'PreToolUse',
        conversationId: SESSION_ID,
        toolCall: { name: 'ask_question', args: {} },
      }, 'pre-tool-use').event,
    ).toEqual({ kind: 'notification', notificationType: 'question_prompt' });

    expect(
      translateAgyHookEvent({
        hookEventName: 'PreToolUse',
        conversationId: SESSION_ID,
        toolCall: { name: 'run_command', args: { CommandLine: 'ls' } },
      }, 'pre-tool-use').event,
    ).toEqual({ kind: 'activity' });
  });
});

describe('ensureAgyHooksConfig', () => {
  it('writes hook script and merges purplemux hooks with PreToolUse strictly scoped to ask_question', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-agy-hooks-'));
    const hooksJsonPath = path.join(dir, 'hooks.json');
    const scriptPath = path.join(dir, 'agy-hook.sh');

    try {
      await fs.writeFile(hooksJsonPath, JSON.stringify({
        'user-linter': {
          PostToolUse: [{ matcher: 'edit_file', hooks: [{ type: 'command', command: './lint.sh' }] }],
        },
      }, null, 2));

      await ensureAgyHooksConfig({ hooksJsonPath, scriptPath });

      const stat = await fs.stat(scriptPath);
      expect(stat.mode & 0o777).toBe(0o700);
      expect(AGY_HOOK_SCRIPT_CONTENT).toContain('"pre-tool-use"');
      expect(AGY_HOOK_SCRIPT_CONTENT).toContain('{"decision":"allow"}');

      const parsed = JSON.parse(await fs.readFile(hooksJsonPath, 'utf-8')) as Record<string, Record<string, unknown>>;
      expect(parsed['user-linter']).toBeDefined();
      expect(parsed.purplemux).toBeDefined();
      expect(parsed.purplemux.SessionStart).toBeDefined();
      expect(parsed.purplemux.PreInvocation).toBeDefined();
      expect(parsed.purplemux.PostToolUse).toBeDefined();
      expect(parsed.purplemux.Stop).toBeDefined();
      expect(parsed.purplemux.PreToolUse).toEqual([
        {
          matcher: 'ask_question',
          hooks: [
            {
              type: 'command',
              command: `sh "${scriptPath}" pre-tool-use`,
              timeout: 3,
            },
          ],
        },
      ]);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('does not overwrite malformed user hooks.json', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-agy-bad-hooks-'));
    const hooksJsonPath = path.join(dir, 'hooks.json');
    const scriptPath = path.join(dir, 'agy-hook.sh');
    try {
      await fs.writeFile(hooksJsonPath, '{ invalid json');
      await ensureAgyHooksConfig({ hooksJsonPath, scriptPath });
      expect(await fs.readFile(hooksJsonPath, 'utf-8')).toBe('{ invalid json');
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
});
