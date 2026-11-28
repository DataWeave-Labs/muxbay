import fs from 'fs/promises';
import { normalizeAgyToolCall } from '@/lib/session-parser-agy';
import type { IAgentSessionHistoryStats } from '@/lib/providers/types';

interface IAgyRecord {
  type?: string;
  created_at?: string | number;
  content?: unknown;
  tool_calls?: Array<{ name?: unknown; args?: unknown }>;
}

const emptyStats = (): IAgentSessionHistoryStats => ({
  toolUsage: {},
  touchedFiles: [],
  lastAssistantText: null,
  lastUserText: null,
  firstUserTs: null,
  lastAssistantTs: null,
  turnDurationMs: null,
});

const timestampMs = (raw: unknown): number | null => {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw !== 'string') return null;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

const extractUserText = (raw: unknown): string => {
  if (typeof raw !== 'string') return '';
  const match = raw.match(/<USER_REQUEST>([\s\S]*?)<\/USER_REQUEST>/);
  if (match) return match[1].trim();
  return raw
    .replace(/<ADDITIONAL_METADATA>[\s\S]*$/g, '')
    .replace(/<USER_SETTINGS_CHANGE>[\s\S]*$/g, '')
    .trim();
};

export const readAgySessionHistoryStats = async (
  jsonlPath: string,
): Promise<IAgentSessionHistoryStats> => {
  try {
    const lines = (await fs.readFile(jsonlPath, 'utf-8')).split('\n').filter((line) => line.trim());
    const toolUsage: Record<string, number> = {};
    const touchedFiles = new Set<string>();
    let lastUserText: string | null = null;
    let lastAssistantText: string | null = null;
    let firstUserTs: number | null = null;
    let latestUserTs: number | null = null;
    let lastAssistantTs: number | null = null;

    for (const line of lines) {
      let record: IAgyRecord;
      try {
        record = JSON.parse(line) as IAgyRecord;
      } catch {
        continue;
      }
      const ts = timestampMs(record.created_at);

      if (record.type === 'USER_INPUT') {
        const text = extractUserText(record.content);
        if (text) lastUserText = text;
        if (ts !== null) {
          firstUserTs ??= ts;
          latestUserTs = ts;
        }
        continue;
      }

      if (record.type !== 'PLANNER_RESPONSE') continue;

      if (typeof record.content === 'string' && record.content.trim()) {
        lastAssistantText = record.content;
      }
      if (ts !== null) lastAssistantTs = ts;

      const calls = Array.isArray(record.tool_calls) ? record.tool_calls : [];
      for (const call of calls) {
        if (!call || typeof call.name !== 'string') continue;
        toolUsage[call.name] = (toolUsage[call.name] ?? 0) + 1;
        if (!['read_file', 'view_file', 'edit_file', 'write_file'].includes(call.name)) continue;
        const { args } = normalizeAgyToolCall(call.name, call.args);
        const fp = typeof args.file_path === 'string' ? args.file_path : '';
        if (fp) touchedFiles.add(fp);
      }
    }

    return {
      toolUsage,
      touchedFiles: [...touchedFiles],
      lastAssistantText,
      lastUserText,
      firstUserTs,
      lastAssistantTs,
      turnDurationMs: latestUserTs !== null && lastAssistantTs !== null && lastAssistantTs >= latestUserTs
        ? lastAssistantTs - latestUserTs
        : null,
    };
  } catch {
    return emptyStats();
  }
};
