import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { listAgySessions } from '@/lib/agy-session-list';
import { isAgyJsonlPath, isAllowedJsonlPath } from '@/lib/path-validation';

const ID_OLD = '11111111-1111-4111-8111-111111111111';
const ID_LATEST = '22222222-2222-4222-8222-222222222222';
const ID_OTHER = '33333333-3333-4333-8333-333333333333';
const ID_SUBAGENT = '44444444-4444-4444-8444-444444444444';

const writeTranscript = async (agyDir: string, sessionId: string, lines: unknown[]): Promise<string> => {
  const jsonlPath = path.join(agyDir, 'brain', sessionId, '.system_generated', 'logs', 'transcript.jsonl');
  await fs.mkdir(path.dirname(jsonlPath), { recursive: true });
  await fs.writeFile(jsonlPath, lines.map((line) => JSON.stringify(line)).join('\n') + '\n');
  return jsonlPath;
};

describe('listAgySessions', () => {
  it('filters by cwd, skips subagents without history entries, aggregates turns and tokens, and sorts newest first', async () => {
    const agyDir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-agy-list-'));
    const cwd = '/tmp/project-a';
    try {
      const oldPath = await writeTranscript(agyDir, ID_OLD, [
        { type: 'PLANNER_RESPONSE', model: 'gemini-4-flash', input_tokens: 10, output_tokens: 5 },
      ]);
      const latestPath = await writeTranscript(agyDir, ID_LATEST, [
        { type: 'PLANNER_RESPONSE', model: 'gemini-4-neon-high', input_tokens: 100, cache_read_tokens: 40, output_tokens: 20 },
      ]);
      await writeTranscript(agyDir, ID_OTHER, [
        { type: 'PLANNER_RESPONSE', model: 'gemini-4-neon-high', input_tokens: 50, output_tokens: 10 },
      ]);
      await writeTranscript(agyDir, ID_SUBAGENT, [
        { type: 'PLANNER_RESPONSE', model: 'gemini-4-flash', input_tokens: 5, output_tokens: 5 },
      ]);

      await fs.utimes(oldPath, new Date('2026-11-28T01:00:00Z'), new Date('2026-11-28T01:00:00Z'));
      await fs.utimes(latestPath, new Date('2026-11-28T02:00:00Z'), new Date('2026-11-28T02:00:00Z'));

      const historyRows = [
        { display: 'Older prompt', timestamp: 1795800000000, workspace: cwd, conversationId: ID_OLD },
        { display: 'First prompt', timestamp: 1795800100000, workspace: cwd, conversationId: ID_LATEST },
        { display: 'Second prompt', timestamp: 1795800200000, workspace: cwd, conversationId: ID_LATEST },
        { display: 'Other project', timestamp: 1795800300000, workspace: '/tmp/project-b', conversationId: ID_OTHER },
      ];
      await fs.writeFile(
        path.join(agyDir, 'history.jsonl'),
        historyRows.map((row) => JSON.stringify(row)).join('\n') + '\n',
      );

      const result = await listAgySessions({ cwd, agyDir });

      expect(result.sessions).toHaveLength(2);
      expect(result.sessions[0]).toMatchObject({
        provider: 'agy',
        sessionId: ID_LATEST,
        jsonlPath: latestPath,
        cwd,
        model: 'gemini-4-neon-high',
        firstUserMessage: 'First prompt',
        turnCount: 2,
        totalTokens: 160,
      });
      expect(result.sessions[1].sessionId).toBe(ID_OLD);
    } finally {
      await fs.rm(agyDir, { recursive: true, force: true });
    }
  });

  it('validates agy transcript paths', () => {
    const valid = path.join(os.homedir(), '.gemini', 'antigravity-cli', 'brain', ID_OLD, '.system_generated', 'logs', 'transcript.jsonl');
    const invalid = path.join(os.homedir(), '.gemini', 'antigravity-cli', 'brain', '..', 'secret.jsonl');
    expect(isAgyJsonlPath(valid)).toBe(true);
    expect(isAllowedJsonlPath(valid)).toBe(true);
    expect(isAllowedJsonlPath(invalid)).toBe(false);
  });
});
