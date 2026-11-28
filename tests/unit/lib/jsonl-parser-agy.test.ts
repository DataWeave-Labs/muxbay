import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearAgyStatsCache,
  parseAgyHistory,
  parseAgyJsonl,
  parseAgyProjects,
  parseAgySessions,
  readAgyTimelineSessionStats,
} from '@/lib/stats/jsonl-parser-agy';

describe('agy transcript stats parser', () => {
  beforeEach(() => {
    clearAgyStatsCache();
  });

  it('computes timeline session stats and aggregates sessions/projects/history', async () => {
    const agyDir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-agy-stats-'));
    const sessionId = '11111111-2222-4333-8444-555555555555';
    const logsDir = path.join(agyDir, 'brain', sessionId, '.system_generated', 'logs');
    await fs.mkdir(logsDir, { recursive: true });

    const now = new Date();
    const t1 = new Date(now.getTime() - 60_000).toISOString();
    const t2 = new Date(now.getTime() - 30_000).toISOString();
    const transcriptPath = path.join(logsDir, 'transcript.jsonl');

    const lines = [
      {
        type: 'USER_INPUT',
        created_at: t1,
        content: '<USER_REQUEST>\nHello Gemini\n</USER_REQUEST>',
      },
      {
        type: 'PLANNER_RESPONSE',
        created_at: t2,
        model: 'gemini-4-neon-high',
        input_tokens: 1000,
        cache_read_tokens: 4000,
        output_tokens: 250,
        content: 'Hi there!',
        tool_calls: [{ name: 'run_command', args: { CommandLine: 'ls' } }],
      },
    ];
    await fs.writeFile(transcriptPath, lines.map((l) => JSON.stringify(l)).join('\n') + '\n');

    await fs.writeFile(
      path.join(agyDir, 'history.jsonl'),
      JSON.stringify({
        conversationId: sessionId,
        workspace: '/tmp/sample-project',
        timestamp: now.getTime() - 60_000,
        display: 'Hello Gemini',
      }) + '\n',
    );

    const timelineStats = await readAgyTimelineSessionStats(transcriptPath, sessionId);
    expect(timelineStats).toMatchObject({
      sessionId,
      model: 'gemini-4-neon-high',
      inputTokens: 1000,
      cachedInputTokens: 4000,
      outputTokens: 250,
      currentContextTokens: 5000,
      contextWindowSize: 1_048_576,
      usedPercentage: 0,
      cost: null,
    });

    const agg = await parseAgyJsonl('today', agyDir);
    expect(agg.totals).toEqual({
      tokens: 1250,
      tokensWithCached: 5250,
      sessions: 1,
      cachedInputTokens: 4000,
    });

    const sessions = await parseAgySessions('today', agyDir);
    expect(sessions).toHaveLength(1);
    expect(sessions[0]).toMatchObject({
      sessionId,
      project: '/tmp/sample-project',
      messageCount: 1,
      totalTokens: 1250,
      model: 'gemini-4-neon-high',
    });

    const projects = await parseAgyProjects('today', agyDir);
    expect(projects).toEqual([
      {
        project: '/tmp/sample-project',
        sessionCount: 1,
        messageCount: 1,
        totalTokens: 1250,
      },
    ]);

    const history = await parseAgyHistory('today', agyDir);
    expect(history).toHaveLength(1);
    expect(history[0].text).toBe('Hello Gemini');
  });
});
