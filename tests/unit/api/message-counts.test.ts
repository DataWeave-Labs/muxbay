import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { countMessages } from '@/pages/api/timeline/message-counts';

describe('countMessages', () => {
  it('counts Codex user and assistant event messages', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-message-counts-'));
    try {
      const jsonlPath = path.join(dir, 'codex.jsonl');
      const lines = [
        {
          type: 'session_meta',
          payload: { id: 'session-1' },
        },
        {
          type: 'event_msg',
          payload: {
            type: 'user_message',
            message: 'hello codex',
          },
        },
        {
          type: 'event_msg',
          payload: {
            type: 'agent_message',
            message: 'hello user',
          },
        },
        {
          type: 'response_item',
          payload: {
            type: 'function_call',
            name: 'exec_command',
          },
        },
        {
          type: 'response_item',
          payload: {
            type: 'function_call',
            name: 'write_stdin',
          },
        },
      ];

      await fs.writeFile(jsonlPath, lines.map((line) => JSON.stringify(line)).join('\n') + '\n');

      await expect(countMessages(jsonlPath)).resolves.toMatchObject({
        userCount: 1,
        assistantCount: 1,
        toolCount: 1,
        toolBreakdown: { exec_command: 1 },
      });
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('counts Gemini (agy) user messages, planner responses, and tool calls', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-message-counts-agy-'));
    try {
      const jsonlPath = path.join(dir, 'transcript.jsonl');
      const lines = [
        {
          type: 'USER_INPUT',
          content: '<USER_REQUEST>\nFix bug\n</USER_REQUEST>',
        },
        {
          type: 'PLANNER_RESPONSE',
          thinking: 'Checking files',
          content: '',
          tool_calls: [{ name: 'read_file' }, { name: 'edit_file' }],
        },
        {
          type: 'PLANNER_RESPONSE',
          content: 'Done!',
          tool_calls: [],
        },
      ];

      await fs.writeFile(jsonlPath, lines.map((line) => JSON.stringify(line)).join('\n') + '\n');

      await expect(countMessages(jsonlPath)).resolves.toMatchObject({
        userCount: 1,
        assistantCount: 2,
        toolCount: 2,
        toolBreakdown: { read_file: 1, edit_file: 1 },
      });
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
});
