import fs from 'fs/promises';
import { createReadStream, type Stats } from 'fs';
import path from 'path';
import readline from 'readline';
import { createLogger } from '@/lib/logger';
import { setBoundedMap } from '@/lib/session-meta-cache';
import { isWithinPeriod } from './period-filter';
import { shortenCwd } from './daily-report-builder';
import { extractAgyUserText } from '@/lib/session-parser-agy';
import { resolveAgyDir } from '@/lib/providers/agy/session-detection';
import type { IProjectStats, ISessionStats, TPeriod } from '@/types/stats';
import type { ISessionStats as ITimelineSessionStats } from '@/types/timeline';

const log = createLogger('agy-stats-parser');

export const AGY_CONTEXT_WINDOW_SIZE = 1_048_576;
const CACHE_TTL_MS = 30_000;
const CONCURRENCY_LIMIT = 10;

export interface IAgySessionStats {
  sessionId: string;
  jsonlPath: string;
  startedAt: number;
  lastActivityAt: number;
  cwd: string | null;
  model: string | null;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  totalTokens: number;
  currentContextTokens: number;
  contextWindowSize: number;
  usedPercentage: number | null;
  cost: number | null;
  messageCount: number;
  toolCallCount: number;
  userMessages: { timestamp: number; text: string }[];
}

interface ICacheEntry {
  stats: IAgySessionStats | null;
  mtimeMs: number;
  cachedAt: number;
}

const g = globalThis as unknown as { __ptAgyStatsCache?: Map<string, ICacheEntry> };
if (!g.__ptAgyStatsCache) g.__ptAgyStatsCache = new Map();
const cache = g.__ptAgyStatsCache;

const formatDate = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const runWithConcurrency = async <T>(tasks: (() => Promise<T>)[], limit: number): Promise<T[]> => {
  const results: T[] = [];
  let index = 0;

  const runNext = async (): Promise<void> => {
    while (index < tasks.length) {
      const current = index++;
      results[current] = await tasks[current]();
    }
  };

  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, () => runNext()));
  return results;
};

const extractSessionIdFromPath = (jsonlPath: string): string | null => {
  const match = jsonlPath.match(/brain[/\\]([^/\\]+)[/\\]\.system_generated[/\\]logs[/\\]transcript\.jsonl$/);
  if (match?.[1]) return match[1];
  const base = path.basename(jsonlPath, '.jsonl');
  return base && base !== 'transcript' ? base : null;
};

interface IAgyHistoryMeta {
  workspace: string | null;
  firstTs: number;
}

const readHistoryMetaMap = async (agyDir: string): Promise<Map<string, IAgyHistoryMeta>> => {
  const map = new Map<string, IAgyHistoryMeta>();
  const historyPath = path.join(agyDir, 'history.jsonl');
  let raw: string;
  try {
    raw = await fs.readFile(historyPath, 'utf-8');
  } catch {
    return map;
  }

  for (const line of raw.split('\n')) {
    if (!line.trim()) continue;
    try {
      const row = JSON.parse(line) as {
        conversationId?: unknown;
        workspace?: unknown;
        timestamp?: unknown;
      };
      if (typeof row.conversationId !== 'string' || !row.conversationId.trim()) continue;
      const id = row.conversationId.trim();
      const workspace = typeof row.workspace === 'string' && row.workspace.trim() ? row.workspace.trim() : null;
      const ts = typeof row.timestamp === 'number' && Number.isFinite(row.timestamp) ? row.timestamp : 0;

      const existing = map.get(id);
      if (!existing) {
        map.set(id, { workspace, firstTs: ts });
      } else {
        if (!existing.workspace && workspace) existing.workspace = workspace;
        if (ts > 0 && (existing.firstTs === 0 || ts < existing.firstTs)) existing.firstTs = ts;
      }
    } catch {
      // skip malformed lines
    }
  }
  return map;
};

export const collectAllAgyTranscriptPaths = async (agyDir = resolveAgyDir()): Promise<string[]> => {
  const brainDir = path.join(agyDir, 'brain');
  let dirs: string[];
  try {
    dirs = await fs.readdir(brainDir);
  } catch {
    return [];
  }

  const paths: string[] = [];
  for (const dir of dirs) {
    const candidate = path.join(brainDir, dir, '.system_generated', 'logs', 'transcript.jsonl');
    const st = await fs.stat(candidate).catch(() => null);
    if (st?.isFile()) {
      paths.push(candidate);
    }
  }
  return paths;
};

const timestampMs = (raw: unknown): number => {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = Date.parse(raw);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
};

const parseAgyTranscriptFile = async (
  jsonlPath: string,
  stat: Stats,
  sessionIdOverride?: string,
  cwdOverride?: string | null,
): Promise<IAgySessionStats | null> => {
  const sessionId = sessionIdOverride || extractSessionIdFromPath(jsonlPath);
  if (!sessionId) return null;

  const stream = createReadStream(jsonlPath, { encoding: 'utf-8' });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

  let startedAt = 0;
  let lastActivityAt = 0;
  let model: string | null = null;
  let inputTokens = 0;
  let cachedInputTokens = 0;
  let outputTokens = 0;
  let currentContextTokens = 0;
  let toolCallCount = 0;
  const userMessages: { timestamp: number; text: string }[] = [];

  try {
    for await (const line of rl) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      let record: {
        type?: unknown;
        created_at?: unknown;
        content?: unknown;
        model?: unknown;
        input_tokens?: unknown;
        cache_read_tokens?: unknown;
        output_tokens?: unknown;
        tool_calls?: Array<{ name?: unknown }>;
      };
      try {
        record = JSON.parse(trimmed) as typeof record;
      } catch {
        continue;
      }

      const ts = timestampMs(record.created_at);
      if (ts > 0) {
        if (startedAt === 0 || ts < startedAt) startedAt = ts;
        if (ts > lastActivityAt) lastActivityAt = ts;
      }

      if (record.type === 'USER_INPUT') {
        const text = extractAgyUserText(record.content);
        if (text) {
          userMessages.push({ timestamp: ts || startedAt || stat.birthtimeMs, text });
        }
        continue;
      }

      if (record.type === 'PLANNER_RESPONSE') {
        if (typeof record.model === 'string' && record.model.trim()) {
          model = record.model.trim();
        }
        const input = typeof record.input_tokens === 'number' && Number.isFinite(record.input_tokens)
          ? record.input_tokens
          : 0;
        const cacheRead = typeof record.cache_read_tokens === 'number' && Number.isFinite(record.cache_read_tokens)
          ? record.cache_read_tokens
          : 0;
        const output = typeof record.output_tokens === 'number' && Number.isFinite(record.output_tokens)
          ? record.output_tokens
          : 0;

        inputTokens += input;
        cachedInputTokens += cacheRead;
        outputTokens += output;

        const stepContext = input + cacheRead;
        if (stepContext > 0) {
          currentContextTokens = stepContext;
        }

        if (Array.isArray(record.tool_calls)) {
          toolCallCount += record.tool_calls.filter((c) => c && typeof c.name === 'string').length;
        }
      }
    }
  } finally {
    rl.close();
    stream.destroy();
  }

  if (startedAt === 0 && lastActivityAt === 0 && inputTokens === 0 && outputTokens === 0 && userMessages.length === 0) {
    return null;
  }

  const resolvedStartedAt = startedAt || Math.floor(stat.birthtimeMs || stat.mtimeMs);
  const resolvedLastActivity = Math.max(lastActivityAt, resolvedStartedAt);
  const totalTokens = inputTokens + outputTokens;
  const usedPercentage = AGY_CONTEXT_WINDOW_SIZE > 0 && currentContextTokens > 0
    ? Math.round((currentContextTokens / AGY_CONTEXT_WINDOW_SIZE) * 100)
    : null;

  return {
    sessionId,
    jsonlPath,
    startedAt: resolvedStartedAt,
    lastActivityAt: resolvedLastActivity,
    cwd: cwdOverride ?? null,
    model,
    inputTokens,
    cachedInputTokens,
    outputTokens,
    totalTokens,
    currentContextTokens,
    contextWindowSize: AGY_CONTEXT_WINDOW_SIZE,
    usedPercentage,
    cost: null,
    messageCount: userMessages.length,
    toolCallCount,
    userMessages,
  };
};

const getCachedTranscriptStats = async (
  jsonlPath: string,
  sessionIdOverride?: string,
  cwdOverride?: string | null,
): Promise<IAgySessionStats | null> => {
  let stat: Stats;
  try {
    stat = await fs.stat(jsonlPath);
  } catch {
    return null;
  }

  const cached = cache.get(jsonlPath);
  if (cached && cached.mtimeMs === stat.mtimeMs && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    if (cached.stats && cwdOverride && !cached.stats.cwd) {
      return { ...cached.stats, cwd: cwdOverride };
    }
    return cached.stats;
  }

  try {
    const stats = await parseAgyTranscriptFile(jsonlPath, stat, sessionIdOverride, cwdOverride);
    setBoundedMap(cache, jsonlPath, { stats, mtimeMs: stat.mtimeMs, cachedAt: Date.now() }, 500);
    return stats;
  } catch (err) {
    log.warn({ err: err instanceof Error ? err.message : err, jsonlPath }, 'agy transcript parse failed');
    setBoundedMap(cache, jsonlPath, { stats: null, mtimeMs: stat.mtimeMs, cachedAt: Date.now() }, 500);
    return null;
  }
};

export const readAgySessionStats = (
  jsonlPath: string,
  sessionId?: string,
): Promise<IAgySessionStats | null> =>
  getCachedTranscriptStats(jsonlPath, sessionId);

export const readAgyTimelineSessionStats = async (
  jsonlPath: string,
  sessionId?: string,
): Promise<ITimelineSessionStats | null> => {
  const stats = await getCachedTranscriptStats(jsonlPath, sessionId);
  if (!stats) return null;

  return {
    sessionId: stats.sessionId,
    transcriptPath: stats.jsonlPath,
    inputTokens: stats.inputTokens,
    cachedInputTokens: stats.cachedInputTokens,
    outputTokens: stats.outputTokens,
    cost: stats.cost,
    currentContextTokens: stats.currentContextTokens,
    contextWindowSize: stats.contextWindowSize,
    usedPercentage: stats.usedPercentage,
    model: stats.model,
    exceeds200k: stats.currentContextTokens > 200_000,
    receivedAt: Date.now(),
  };
};

export interface IAgyProviderStats {
  daily: { date: string; tokens: number; sessions: number }[];
  totals: { tokens: number; tokensWithCached: number; sessions: number; cachedInputTokens: number };
  sessions: IAgySessionStats[];
}

export interface IAgyHistoryEntry {
  text: string;
  timestamp: number;
}

const loadAllTranscriptStats = async (agyDir = resolveAgyDir()): Promise<IAgySessionStats[]> => {
  const [paths, historyMeta] = await Promise.all([
    collectAllAgyTranscriptPaths(agyDir),
    readHistoryMetaMap(agyDir),
  ]);
  if (paths.length === 0) return [];

  const tasks = paths.map((jsonlPath) => async () => {
    const id = extractSessionIdFromPath(jsonlPath);
    const meta = id ? historyMeta.get(id) : undefined;
    return getCachedTranscriptStats(jsonlPath, id ?? undefined, meta?.workspace ?? null);
  });
  const results = await runWithConcurrency(tasks, CONCURRENCY_LIMIT);
  return results.filter((r): r is IAgySessionStats => r !== null);
};

export const parseAgyJsonl = async (
  period: TPeriod,
  agyDir = resolveAgyDir(),
): Promise<IAgyProviderStats> => {
  const all = await loadAllTranscriptStats(agyDir);
  const sessions = all.filter((r) => isWithinPeriod(r.startedAt, period));

  const dailyMap = new Map<string, { tokens: number; sessions: number }>();
  let totalTokens = 0;
  let cachedInputTokens = 0;
  let tokensWithCached = 0;

  for (const s of sessions) {
    const dateKey = formatDate(s.startedAt);
    const day = dailyMap.get(dateKey) ?? { tokens: 0, sessions: 0 };
    day.tokens += s.totalTokens;
    day.sessions += 1;
    dailyMap.set(dateKey, day);
    totalTokens += s.totalTokens;
    cachedInputTokens += s.cachedInputTokens;
    tokensWithCached += s.totalTokens + s.cachedInputTokens;
  }

  const daily = Array.from(dailyMap.entries())
    .map(([date, v]) => ({ date, tokens: v.tokens, sessions: v.sessions }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    daily,
    totals: { tokens: totalTokens, tokensWithCached, sessions: sessions.length, cachedInputTokens },
    sessions,
  };
};

export const countAgyJsonlFiles = async (agyDir = resolveAgyDir()): Promise<number> => {
  const paths = await collectAllAgyTranscriptPaths(agyDir);
  return paths.length;
};

export const parseAgySessions = async (
  period: TPeriod,
  agyDir = resolveAgyDir(),
): Promise<ISessionStats[]> => {
  const all = await loadAllTranscriptStats(agyDir);
  return all
    .filter((s) => isWithinPeriod(s.startedAt, period))
    .map((s): ISessionStats => ({
      sessionId: s.sessionId,
      project: s.cwd ? shortenCwd(s.cwd) : '',
      startedAt: new Date(s.startedAt).toISOString(),
      lastActivityAt: new Date(s.lastActivityAt).toISOString(),
      messageCount: s.messageCount,
      totalTokens: s.totalTokens,
      totalTokensWithCached: s.totalTokens + s.cachedInputTokens,
      model: s.model ?? '',
    }))
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
};

export const parseAgyProjects = async (
  period: TPeriod,
  agyDir = resolveAgyDir(),
): Promise<IProjectStats[]> => {
  const sessions = await parseAgySessions(period, agyDir);
  const projectMap = new Map<string, IProjectStats>();

  for (const s of sessions) {
    const project = s.project || '(unknown)';
    const existing = projectMap.get(project);
    if (existing) {
      existing.sessionCount++;
      existing.messageCount += s.messageCount;
      existing.totalTokens += s.totalTokens;
    } else {
      projectMap.set(project, {
        project,
        sessionCount: 1,
        messageCount: s.messageCount,
        totalTokens: s.totalTokens,
      });
    }
  }

  return Array.from(projectMap.values()).sort((a, b) => b.totalTokens - a.totalTokens);
};

export const parseAgyTimestampsByDay = async (
  targetDates: Set<string>,
  agyDir = resolveAgyDir(),
): Promise<Map<string, Map<string, number[]>>> => {
  const all = await loadAllTranscriptStats(agyDir);
  const days = new Map<string, Map<string, number[]>>();

  for (const session of all) {
    const sessionKey = `agy:${session.sessionId}`;
    for (const message of session.userMessages) {
      const date = formatDate(message.timestamp);
      if (!targetDates.has(date)) continue;
      let daySessions = days.get(date);
      if (!daySessions) {
        daySessions = new Map();
        days.set(date, daySessions);
      }
      const timestamps = daySessions.get(sessionKey);
      if (timestamps) {
        timestamps.push(message.timestamp);
      } else {
        daySessions.set(sessionKey, [message.timestamp]);
      }
    }
  }

  return days;
};

export const parseAgyHistory = async (
  period: TPeriod,
  agyDir = resolveAgyDir(),
): Promise<IAgyHistoryEntry[]> => {
  const all = await loadAllTranscriptStats(agyDir);
  return all
    .flatMap((s) => s.userMessages)
    .filter((entry) => isWithinPeriod(entry.timestamp, period))
    .sort((a, b) => b.timestamp - a.timestamp);
};

export const clearAgyStatsCache = (): void => cache.clear();
