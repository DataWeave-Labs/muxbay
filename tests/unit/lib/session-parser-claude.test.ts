import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  parseJsonlContent,
  parseSessionFile,
  readTailEntries,
  readEntriesBefore,
  parseIncremental,
} from '@/lib/session-parser';

describe('Claude session parser', () => {
  it('parses user, assistant, thinking, tool_use, tool_result and task-progress while skipping malformed JSON', () => {
    const lines = [
      JSON.stringify({
        type: 'user',
        uuid: 'u1',
        timestamp: '2026-05-01T10:00:00.000Z',
        message: { role: 'user', content: [{ type: 'text', text: 'Run tests' }] },
      }),
      '{corrupt json line',
      JSON.stringify({
        type: 'assistant',
        uuid: 'a1',
        timestamp: '2026-05-01T10:00:01.000Z',
        message: {
          role: 'assistant',
          content: [
            { type: 'thinking', thinking: 'Checking suite' },
            { type: 'tool_use', id: 'tc-1', name: 'Bash', input: { command: 'pnpm test' } },
            { type: 'tool_use', id: 'tc-2', name: 'TaskCreate', input: { subject: 'Fix auth' } },
            { type: 'text', text: 'Done!' },
          ],
        },
      }),
      JSON.stringify({
        type: 'user',
        uuid: 'u2',
        timestamp: '2026-05-01T10:00:02.000Z',
        message: {
          role: 'user',
          content: [
            { type: 'tool_result', tool_use_id: 'tc-1', content: 'all passed', is_error: false },
          ],
        },
      }),
      JSON.stringify({
        type: 'assistant',
        uuid: 'a2',
        timestamp: '2026-05-01T10:00:03.000Z',
        message: {
          role: 'assistant',
          content: [
            { type: 'tool_use', id: 'tc-3', name: 'TaskUpdate', input: { taskId: '1', status: 'completed' } },
          ],
        },
      }),
    ];

    const entries = parseJsonlContent(lines.join('\n') + '\n');
    const types = entries.map((e) => e.type);

    expect(types).toContain('user-message');
    expect(types).toContain('thinking');
    expect(types).toContain('tool-call');
    expect(types).toContain('tool-result');
    expect(types).toContain('assistant-message');
    expect(types).toContain('task-progress');

    const taskCreates = entries.filter((e) => e.type === 'task-progress' && e.action === 'create');
    const taskUpdates = entries.filter((e) => e.type === 'task-progress' && e.action === 'update');
    expect(taskCreates).toHaveLength(1);
    expect(taskUpdates).toHaveLength(1);
  });

  it('paginates tail and earlier entries using byte offsets and tracks incremental appends', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-claude-parser-'));
    try {
      const jsonlPath = path.join(dir, 'session.jsonl');
      const makeUserLine = (i: number) =>
        JSON.stringify({
          type: 'user',
          uuid: `u-${i}`,
          timestamp: `2026-05-01T10:00:${String(i).padStart(2, '0')}.000Z`,
          message: { role: 'user', content: `message number ${i}` },
        });

      const initialLines = Array.from({ length: 6 }, (_, i) => makeUserLine(i));
      await fs.writeFile(jsonlPath, initialLines.join('\n') + '\n');

      const full = await parseSessionFile(jsonlPath);
      expect(full.entries).toHaveLength(6);

      const tail = await readTailEntries(jsonlPath, 2);
      expect(tail.entries).toHaveLength(2);
      expect(tail.hasMore).toBe(true);
      expect(tail.startByteOffset).toBeGreaterThan(0);

      const older = await readEntriesBefore(jsonlPath, tail.startByteOffset, 2);
      expect(older.entries).toHaveLength(2);
      expect(older.hasMore).toBe(true);

      // Append a partial JSON line, then complete it
      const halfLine = makeUserLine(6);
      const splitAt = Math.floor(halfLine.length / 2);
      await fs.appendFile(jsonlPath, halfLine.slice(0, splitAt));
      const inc1 = await parseIncremental(jsonlPath, tail.fileSize, '');
      expect(inc1.newEntries).toHaveLength(0);
      expect(inc1.pendingBuffer).toBe(halfLine.slice(0, splitAt));

      await fs.appendFile(jsonlPath, halfLine.slice(splitAt) + '\n');
      const inc2 = await parseIncremental(jsonlPath, inc1.newOffset, inc1.pendingBuffer);
      expect(inc2.newEntries).toHaveLength(1);
      expect(inc2.pendingBuffer).toBe('');

      // Truncated file resets from start
      await fs.writeFile(jsonlPath, makeUserLine(99) + '\n');
      const reset = await parseIncremental(jsonlPath, inc2.newOffset, '');
      expect(reset.newEntries).toHaveLength(1);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
});
