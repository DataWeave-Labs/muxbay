import fs from 'fs/promises';
import path from 'path';
import { getAgyTranscriptPath, resolveAgyDir } from '@/lib/providers/agy/session-detection';

const MAX_FIRST_MESSAGE_LENGTH = 200;

export interface IAgySessionEntry {
  provider: 'agy';
  sessionId: string;
  jsonlPath: string;
  startedAt: number;
  lastActivityAt: number;
  cwd: string | null;
  model: string | null;
  firstUserMessage: string | null;
  turnCount: number;
  totalTokens: number | null;
}

interface IListAgySessionsOptions {
  cwd: string;
  agyDir?: string;
}

interface IListAgySessionsResult {
  sessions: IAgySessionEntry[];
  scannedDirs: number;
  scannedFiles: number;
}

interface IHistoryRow {
  display?: unknown;
  timestamp?: unknown;
  workspace?: unknown;
  conversationId?: unknown;
}

interface IAggregatedHistory {
  conversationId: string;
  workspace: string;
  firstUserMessage: string | null;
  turnCount: number;
  firstTs: number;
  lastTs: number;
}

const extractModelAndTokens = async (
  jsonlPath: string,
): Promise<{ model: string | null; totalTokens: number | null }> => {
  let content: string;
  try {
    content = await fs.readFile(jsonlPath, 'utf-8');
  } catch {
    return { model: null, totalTokens: null };
  }

  let model: string | null = null;
  let totalTokens = 0;
  let hasUsage = false;

  for (const line of content.split('\n')) {
    if (!line.trim()) continue;
    try {
      const record = JSON.parse(line) as {
        type?: unknown;
        model?: unknown;
        input_tokens?: unknown;
        output_tokens?: unknown;
        cache_read_tokens?: unknown;
      };
      if (record.type !== 'PLANNER_RESPONSE') continue;
      if (typeof record.model === 'string' && record.model) model = record.model;
      const input = typeof record.input_tokens === 'number' ? record.input_tokens : 0;
      const output = typeof record.output_tokens === 'number' ? record.output_tokens : 0;
      const cacheRead = typeof record.cache_read_tokens === 'number' ? record.cache_read_tokens : 0;
      const sum = input + output + cacheRead;
      if (sum > 0) {
        totalTokens += sum;
        hasUsage = true;
      }
    } catch {
      // skip malformed lines
    }
  }

  return { model, totalTokens: hasUsage ? totalTokens : null };
};

export const listAgySessions = async ({
  cwd,
  agyDir,
}: IListAgySessionsOptions): Promise<IListAgySessionsResult> => {
  const rootDir = agyDir ?? resolveAgyDir();
  const historyPath = path.join(rootDir, 'history.jsonl');

  let rawHistory: string;
  try {
    rawHistory = await fs.readFile(historyPath, 'utf-8');
  } catch {
    return { sessions: [], scannedDirs: 0, scannedFiles: 0 };
  }

  const normalizedCwd = path.resolve(cwd);
  const byId = new Map<string, IAggregatedHistory>();

  for (const line of rawHistory.split('\n')) {
    if (!line.trim()) continue;
    let row: IHistoryRow;
    try {
      row = JSON.parse(line) as IHistoryRow;
    } catch {
      continue;
    }
    if (typeof row.conversationId !== 'string' || !row.conversationId.trim()) continue;
    if (typeof row.workspace !== 'string' || !row.workspace.trim()) continue;
    if (path.resolve(row.workspace) !== normalizedCwd) continue;

    const ts = typeof row.timestamp === 'number' && Number.isFinite(row.timestamp) ? row.timestamp : 0;
    const display = typeof row.display === 'string' && row.display.trim()
      ? row.display.trim().slice(0, MAX_FIRST_MESSAGE_LENGTH)
      : null;

    const existing = byId.get(row.conversationId);
    if (!existing) {
      byId.set(row.conversationId, {
        conversationId: row.conversationId,
        workspace: path.resolve(row.workspace),
        firstUserMessage: display,
        turnCount: 1,
        firstTs: ts,
        lastTs: ts,
      });
    } else {
      existing.turnCount += 1;
      if (ts > 0 && (existing.firstTs === 0 || ts < existing.firstTs)) {
        existing.firstTs = ts;
        if (display) existing.firstUserMessage = display;
      } else if (!existing.firstUserMessage && display) {
        existing.firstUserMessage = display;
      }
      if (ts > existing.lastTs) existing.lastTs = ts;
    }
  }

  const items = await Promise.all(
    Array.from(byId.values()).map(async (item): Promise<IAgySessionEntry | null> => {
      const jsonlPath = getAgyTranscriptPath(item.conversationId, rootDir);
      try {
        const stat = await fs.stat(jsonlPath);
        const { model, totalTokens } = await extractModelAndTokens(jsonlPath);
        return {
          provider: 'agy',
          sessionId: item.conversationId,
          jsonlPath,
          startedAt: item.firstTs > 0 ? item.firstTs : stat.birthtimeMs,
          lastActivityAt: Math.max(stat.mtimeMs, item.lastTs),
          cwd: item.workspace,
          model,
          firstUserMessage: item.firstUserMessage,
          turnCount: item.turnCount,
          totalTokens,
        };
      } catch {
        return null;
      }
    }),
  );

  const sessions = items
    .filter((entry): entry is IAgySessionEntry => entry !== null)
    .sort((a, b) => b.lastActivityAt - a.lastActivityAt);

  return {
    sessions,
    scannedDirs: byId.size,
    scannedFiles: sessions.length,
  };
};
