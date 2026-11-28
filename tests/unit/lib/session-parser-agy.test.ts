import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { describe, expect, it } from 'vitest';
import {
  parseAgyContent,
  readAgyEntriesBefore,
  readTailAgyEntries,
} from '@/lib/session-parser-agy';

const sampleLines = [
  {
    step_index: 0,
    source: 'USER_EXPLICIT',
    type: 'USER_INPUT',
    status: 'DONE',
    created_at: '2026-11-28T05:00:00Z',
    content: '<USER_REQUEST>\nFix the login bug\n</USER_REQUEST>\n<ADDITIONAL_METADATA>\nlocal time\n</ADDITIONAL_METADATA>',
  },
  {
    step_index: 1,
    source: 'SYSTEM',
    type: 'SYSTEM_MESSAGE',
    status: 'DONE',
    created_at: '2026-11-28T05:00:00Z',
    content: 'Reminder: work efficiently',
  },
  {
    step_index: 2,
    source: 'MODEL',
    type: 'PLANNER_RESPONSE',
    status: 'DONE',
    created_at: '2026-11-28T05:00:01Z',
    model: 'gemini-4-neon-high',
    input_tokens: 100,
    cache_read_tokens: 50,
    output_tokens: 25,
    thinking: 'Checking auth handler first.',
    tool_calls: [
      {
        name: 'read_file',
        args: { Path: '"/tmp/app/auth.ts"' },
      },
      {
        name: 'run_command',
        args: { CommandLine: '"pnpm test\necho done"' },
      },
    ],
  },
  {
    step_index: 3,
    source: 'MODEL',
    type: 'VIEW_FILE',
    status: 'DONE',
    created_at: '2026-11-28T05:00:02Z',
    content: 'Created At: 2026-11-28T06:00:02+01:00\nCompleted At: 2026-11-28T06:00:02+01:00\nCreated At: 2026-11-28T06:00:02+01:00\nCompleted At: 2026-11-28T06:00:02+01:00\nexport const auth = true;',
  },
  {
    step_index: 4,
    source: 'MODEL',
    type: 'RUN_COMMAND',
    status: 'ERROR',
    created_at: '2026-11-28T05:00:03Z',
    error: 'exit status 1',
    content: 'Created At: 2026-11-28T06:00:03+01:00\nCompleted At: 2026-11-28T06:00:03+01:00\nfailed',
  },
  {
    step_index: 5,
    source: 'SYSTEM',
    type: 'CHECKPOINT',
    status: 'DONE',
    created_at: '2026-11-28T05:00:04Z',
    content: 'summary',
  },
  {
    step_index: 6,
    source: 'SYSTEM',
    type: 'ERROR_MESSAGE',
    status: 'DONE',
    created_at: '2026-11-28T05:00:05Z',
    error: 'invalid tool call',
    content: 'Created At: 2026-11-28T06:00:05+01:00\ninvalid tool call',
  },
  {
    step_index: 7,
    source: 'MODEL',
    type: 'PLANNER_RESPONSE',
    status: 'DONE',
    created_at: '2026-11-28T05:00:06Z',
    model: 'gemini-4-neon-high',
    input_tokens: 120,
    output_tokens: 40,
    content: 'Done fixing auth.',
  },
];

describe('parseAgyContent', () => {
  it('parses user requests, planner thinking/tool calls, tool results, checkpoints, errors, and final text', () => {
    const content = sampleLines.map((line) => JSON.stringify(line)).join('\n') + '\n';
    const parsed = parseAgyContent(content);

    expect(parsed.errorCount).toBe(0);
    expect(parsed.entries.map((entry) => entry.type)).toEqual([
      'user-message',
      'thinking',
      'tool-call',
      'tool-call',
      'tool-result',
      'tool-result',
      'context-compacted',
      'error-notice',
      'assistant-message',
    ]);

    expect(parsed.entries[0]).toMatchObject({
      type: 'user-message',
      text: 'Fix the login bug',
    });

    const readCall = parsed.entries[2];
    expect(readCall).toMatchObject({
      type: 'tool-call',
      toolName: 'Read',
      summary: 'Read /tmp/app/auth.ts',
      status: 'success',
    });

    const bashCall = parsed.entries[3];
    expect(bashCall).toMatchObject({
      type: 'tool-call',
      toolName: 'Bash',
      summary: '$ pnpm test',
      status: 'error',
    });

    expect(parsed.entries[4]).toMatchObject({
      type: 'tool-result',
      isError: false,
      summary: 'export const auth = true;',
    });

    expect(parsed.entries[5]).toMatchObject({
      type: 'tool-result',
      isError: true,
      summary: 'error',
    });

    expect(parsed.entries[7]).toMatchObject({
      type: 'error-notice',
      severity: 'error',
      message: 'invalid tool call',
    });

    expect(parsed.entries[8]).toMatchObject({
      type: 'assistant-message',
      markdown: 'Done fixing auth.',
      model: 'gemini-4-neon-high',
      stopReason: 'end_turn',
      usage: { input_tokens: 120, output_tokens: 40 },
    });
  });

  it('ignores incomplete trailing JSONL records', () => {
    const content = sampleLines.map((line) => JSON.stringify(line)).join('\n') + '\n{"type":"PLANNER_RESPONSE"';
    const parsed = parseAgyContent(content);

    expect(parsed.errorCount).toBe(1);
    expect(parsed.entries.at(-1)?.type).toBe('assistant-message');
  });

  it('supports tail and older-entry pagination', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-agy-tail-'));
    const jsonlPath = path.join(dir, 'transcript.jsonl');
    try {
      await fs.writeFile(jsonlPath, sampleLines.map((line) => JSON.stringify(line)).join('\n') + '\n');
      const initial = await readTailAgyEntries(jsonlPath, 3);
      expect(initial.entries).toHaveLength(3);
      expect(initial.hasMore).toBe(true);

      const expanded = await readAgyEntriesBefore(jsonlPath, initial.startByteOffset, 3);
      expect(expanded.entries.length).toBeGreaterThan(initial.entries.length);
      expect(expanded.entries.at(-1)?.type).toBe('assistant-message');
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
});
