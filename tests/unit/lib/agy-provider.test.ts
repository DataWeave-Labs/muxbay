import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/providers/agy/hook-config', () => ({
  ensureAgyHooksConfig: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/lib/config-store', () => ({
  getDangerouslySkipPermissions: vi.fn().mockResolvedValue(true),
}));

import { agyProvider } from '@/lib/providers/agy';
import { getDangerouslySkipPermissions } from '@/lib/config-store';
import { readAgyRuntimeSnapshot } from '@/lib/providers/agy/runtime-snapshot';
import { readAgySessionHistoryStats } from '@/lib/providers/agy/session-history-stats';

const SESSION_ID = 'e728e113-7364-4974-a647-09b13d1b8e13';

describe('agyProvider', () => {
  it('matches agy process names and validates UUID session ids', () => {
    expect(agyProvider.matchesProcess('agy')).toBe(true);
    expect(agyProvider.matchesProcess('node', ['/Users/me/.local/bin/agy'])).toBe(true);
    expect(agyProvider.matchesProcess('node', ['/tmp/server.js'])).toBe(false);
    expect(agyProvider.isValidSessionId(SESSION_ID)).toBe(true);
    expect(agyProvider.isValidSessionId('invalid')).toBe(false);
  });

  it('builds launch and resume commands respecting skip permissions', async () => {
    const launch = await agyProvider.buildLaunchCommand({});
    const resume = await agyProvider.buildResumeCommand(SESSION_ID, {});

    expect(launch).toBe('agy --dangerously-skip-permissions');
    expect(resume).toBe(`agy --conversation '${SESSION_ID}' --dangerously-skip-permissions`);

    vi.mocked(getDangerouslySkipPermissions).mockResolvedValueOnce(false);
    expect(await agyProvider.buildLaunchCommand({})).toBe('agy');
    vi.mocked(getDangerouslySkipPermissions).mockResolvedValueOnce(false);
    expect(await agyProvider.buildResumeCommand(SESSION_ID, {})).toBe(`agy --conversation '${SESSION_ID}'`);

    await expect(agyProvider.buildResumeCommand("bad'; rm -rf /", {})).rejects.toThrow('Invalid agy session ID');
  });

  it('computes runtime snapshots for idle, active tool calls, and waiting states', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-agy-snap-'));
    const jsonlPath = path.join(dir, 'transcript.jsonl');
    try {
      await fs.writeFile(jsonlPath, [
        { type: 'USER_INPUT', created_at: '2026-11-28T05:00:00Z', content: '<USER_REQUEST>\nhello\n</USER_REQUEST>' },
        { type: 'PLANNER_RESPONSE', status: 'DONE', created_at: '2026-11-28T05:00:02Z', content: 'Ready to help.' },
      ].map((r) => JSON.stringify(r)).join('\n') + '\n');

      const idleSnap = await readAgyRuntimeSnapshot(jsonlPath);
      expect(idleSnap.idle).toBe(true);
      expect(idleSnap.lastAssistantSnippet).toBe('Ready to help.');
      expect(idleSnap.currentAction).toBeNull();

      await fs.writeFile(jsonlPath, [
        { type: 'USER_INPUT', created_at: '2026-11-28T05:00:00Z', content: '<USER_REQUEST>\nrun\n</USER_REQUEST>' },
        {
          type: 'PLANNER_RESPONSE',
          status: 'DONE',
          created_at: '2026-11-28T05:00:02Z',
          tool_calls: [{ name: 'run_command', args: { CommandLine: '"pnpm test"' } }],
        },
        { source: 'MODEL', type: 'RUN_COMMAND', status: 'RUNNING', created_at: '2026-11-28T05:00:03Z' },
      ].map((r) => JSON.stringify(r)).join('\n') + '\n');

      const busySnap = await readAgyRuntimeSnapshot(jsonlPath);
      expect(busySnap.idle).toBe(false);
      expect(busySnap.currentAction).toEqual({ toolName: 'Bash', summary: '$ pnpm test' });
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('reads session history stats including toolUsage, touchedFiles, and turnDurationMs', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-agy-stats-'));
    const jsonlPath = path.join(dir, 'transcript.jsonl');
    try {
      await fs.writeFile(jsonlPath, [
        { type: 'USER_INPUT', created_at: '2026-11-28T05:00:00Z', content: '<USER_REQUEST>\nedit file\n</USER_REQUEST>' },
        {
          type: 'PLANNER_RESPONSE',
          status: 'DONE',
          created_at: '2026-11-28T05:00:02Z',
          tool_calls: [
            { name: 'read_file', args: { Path: '"/tmp/a.ts"' } },
            { name: 'edit_file', args: { Path: '"/tmp/b.ts"' } },
            { name: 'run_command', args: { CommandLine: '"pnpm test"' } },
          ],
        },
        { type: 'PLANNER_RESPONSE', status: 'DONE', created_at: '2026-11-28T05:00:05Z', content: 'Updated b.ts' },
      ].map((r) => JSON.stringify(r)).join('\n') + '\n');

      const stats = await readAgySessionHistoryStats(jsonlPath);
      expect(stats.lastUserText).toBe('edit file');
      expect(stats.lastAssistantText).toBe('Updated b.ts');
      expect(stats.toolUsage).toEqual({ read_file: 1, edit_file: 1, run_command: 1 });
      expect(stats.touchedFiles).toEqual(['/tmp/a.ts', '/tmp/b.ts']);
      expect(stats.turnDurationMs).toBe(5000);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });
});
