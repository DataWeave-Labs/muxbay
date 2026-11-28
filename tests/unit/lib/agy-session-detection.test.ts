import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { describe, expect, it, vi } from 'vitest';
import { agyProvider } from '@/lib/providers/agy';
import { agyHookEvents } from '@/lib/providers/agy/hook-events';
import {
  extractConversationArgument,
  findAgySessionById,
  matchesAgyArgs,
  watchSessionsDir,
} from '@/lib/providers/agy/session-detection';

const SESSION_ID = 'e728e113-7364-4974-a647-09b13d1b8e13';

describe('Agy session detection', () => {
  it('matches agy process arguments and extracts conversation resume flags', () => {
    expect(matchesAgyArgs('agy')).toBe(true);
    expect(matchesAgyArgs('/Users/me/.local/bin/agy --dangerously-skip-permissions')).toBe(true);
    expect(matchesAgyArgs('node /tmp/server.js')).toBe(false);

    expect(extractConversationArgument(`agy --conversation '${SESSION_ID}'`)).toBe(SESSION_ID);
    expect(extractConversationArgument(`agy -r ${SESSION_ID}`)).toBe(SESSION_ID);
    expect(extractConversationArgument(`agy --resume=${SESSION_ID}`)).toBe(SESSION_ID);
    expect(extractConversationArgument('agy')).toBeNull();
  });

  it('extracts sessionId from transcript path', () => {
    expect(agyProvider.sessionIdFromJsonlPath(
      `/Users/me/.gemini/antigravity-cli/brain/${SESSION_ID}/.system_generated/logs/transcript.jsonl`,
    )).toBe(SESSION_ID);
    expect(agyProvider.sessionIdFromJsonlPath('/tmp/other.jsonl')).toBeNull();
  });

  it('finds an agy transcript by conversation id', async () => {
    const agyDir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-agy-find-'));
    const jsonlPath = path.join(agyDir, 'brain', SESSION_ID, '.system_generated', 'logs', 'transcript.jsonl');
    try {
      await fs.mkdir(path.dirname(jsonlPath), { recursive: true });
      await fs.writeFile(jsonlPath, '{"type":"USER_INPUT"}\n');

      const found = await findAgySessionById(SESSION_ID, { agyDir });
      expect(found?.sessionId).toBe(SESSION_ID);
      expect(found?.jsonlPath).toBe(jsonlPath);
      expect(await findAgySessionById('not-a-uuid', { agyDir })).toBeNull();
    } finally {
      await fs.rm(agyDir, { recursive: true, force: true });
    }
  });

  it('forwards matching hook session info immediately and unsubscribes on stop', () => {
    const onChange = vi.fn();
    const watcher = watchSessionsDir(12345, onChange, { skipInitial: true, tmuxSession: 'agy-tab' });
    const info = {
      status: 'running' as const,
      sessionId: SESSION_ID,
      jsonlPath: `/tmp/${SESSION_ID}/transcript.jsonl`,
      pid: null,
      startedAt: null,
      cwd: '/tmp/project',
    };
    agyHookEvents.emit('session-info', 'other-tab', info);
    agyHookEvents.emit('session-info', 'agy-tab', info);
    expect(onChange).toHaveBeenCalledTimes(1);
    watcher.stop();
    agyHookEvents.emit('session-info', 'agy-tab', info);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
