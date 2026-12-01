import fs from 'fs/promises';
import { summarizeToolCall, summarizeToolResult } from '@/lib/session-parser';
import type {
  IChunkReadResult,
  IParseResult,
  ITimelineAssistantMessage,
  ITimelineContextCompacted,
  ITimelineEntry,
  ITimelineErrorNotice,
  ITimelineThinking,
  ITimelineToolCall,
  ITimelineToolResult,
  ITimelineUserMessage,
  TToolName,
} from '@/types/timeline';

interface IAgyToolCall {
  name?: unknown;
  args?: unknown;
}

interface IAgyRecord {
  step_index?: number;
  source?: string;
  type?: string;
  status?: string;
  created_at?: string | number;
  content?: unknown;
  thinking?: unknown;
  model?: unknown;
  input_tokens?: unknown;
  output_tokens?: unknown;
  cache_read_tokens?: unknown;
  tool_calls?: IAgyToolCall[];
  error?: unknown;
}

interface IParsedLine {
  record: IAgyRecord;
  offset: number;
  lineIndex: number;
}

export interface IAgyParseResult extends IParseResult {
  sessionId: string | null;
  cwd: string | null;
}

const NON_TOOL_RESULT_TYPES = new Set([
  'PLANNER_RESPONSE',
  'USER_INPUT',
  'SYSTEM_MESSAGE',
  'CONVERSATION_HISTORY',
  'CHECKPOINT',
  'ERROR_MESSAGE',
]);

const timestampMs = (raw: unknown): number => {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string') {
    const parsed = Date.parse(raw);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
};

export const extractAgyUserText = (raw: unknown): string => {
  if (typeof raw !== 'string') return '';
  const match = raw.match(/<USER_REQUEST>([\s\S]*?)<\/USER_REQUEST>/);
  if (match) return match[1].trim();
  return raw
    .replace(/<ADDITIONAL_METADATA>[\s\S]*$/g, '')
    .replace(/<USER_SETTINGS_CHANGE>[\s\S]*$/g, '')
    .trim();
};

const unwrapArgValue = (value: unknown): unknown => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed.slice(1, -1).replace(/\\n/g, '\n').replace(/\\"/g, '"');
    }
  }
  return value;
};

export const normalizeAgyToolCall = (
  rawName: string,
  rawArgs: unknown,
): { toolName: TToolName; args: Record<string, unknown> } => {
  const input = typeof rawArgs === 'object' && rawArgs !== null
    ? rawArgs as Record<string, unknown>
    : {};
  const unwrapped: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    unwrapped[key] = unwrapArgValue(value);
  }

  switch (rawName) {
    case 'run_command':
      return {
        toolName: 'Bash',
        args: { command: unwrapped.CommandLine ?? unwrapped.command ?? '' },
      };
    case 'read_file':
    case 'view_file':
      return {
        toolName: 'Read',
        args: { file_path: unwrapped.Path ?? unwrapped.AbsolutePath ?? unwrapped.path ?? '' },
      };
    case 'edit_file':
      return {
        toolName: 'Edit',
        args: {
          file_path: unwrapped.Path ?? unwrapped.TargetFile ?? unwrapped.path ?? '',
          old_string: unwrapped.Target ?? unwrapped.TargetContent ?? '',
          new_string: unwrapped.Replacement ?? unwrapped.ReplacementContent ?? '',
        },
      };
    case 'write_file':
      return {
        toolName: 'Write',
        args: { file_path: unwrapped.Path ?? unwrapped.TargetFile ?? unwrapped.path ?? '' },
      };
    case 'grep_search':
      return {
        toolName: 'Grep',
        args: { pattern: unwrapped.Query ?? unwrapped.query ?? '' },
      };
    case 'find_by_name':
    case 'list_dir':
      return {
        toolName: 'Glob',
        args: { pattern: unwrapped.Pattern ?? unwrapped.DirectoryPath ?? unwrapped.path ?? '' },
      };
    default:
      return { toolName: rawName as TToolName, args: unwrapped };
  }
};

const stripTimestampHeader = (content: string): string => {
  let text = content;
  while (/^(?:Created|Completed) At:[^\n]*(?:\n|$)/.test(text)) {
    text = text.replace(/^(?:Created|Completed) At:[^\n]*(?:\n|$)/, '');
  }
  return text.trim();
};

const usageFromRecord = (record: IAgyRecord): ITimelineAssistantMessage['usage'] | undefined => {
  const input = typeof record.input_tokens === 'number' ? record.input_tokens : 0;
  const output = typeof record.output_tokens === 'number' ? record.output_tokens : 0;
  const cacheRead = typeof record.cache_read_tokens === 'number' ? record.cache_read_tokens : undefined;
  if (input === 0 && output === 0 && cacheRead === undefined) return undefined;
  return {
    input_tokens: input,
    output_tokens: output,
    ...(cacheRead !== undefined ? { cache_read_input_tokens: cacheRead } : {}),
  };
};

export const parseAgyContent = (content: string): IAgyParseResult => {
  const rawLines = content.split('\n');
  const parsedLines: IParsedLine[] = [];
  let byteOffset = 0;
  let errorCount = 0;

  for (let index = 0; index < rawLines.length; index += 1) {
    const raw = rawLines[index];
    const lineOffset = byteOffset;
    byteOffset += Buffer.byteLength(raw, 'utf-8') + (index < rawLines.length - 1 ? 1 : 0);
    if (!raw.trim()) continue;
    try {
      const record = JSON.parse(raw) as IAgyRecord;
      parsedLines.push({ record, offset: lineOffset, lineIndex: index });
    } catch {
      errorCount += 1;
    }
  }

  const entries: ITimelineEntry[] = [];
  const entryLineOffsets: number[] = [];
  const pendingCalls: Array<{ toolUseId: string; entryIndex: number }> = [];

  const pushEntry = (entry: ITimelineEntry, offset: number): number => {
    entries.push(entry);
    entryLineOffsets.push(offset);
    return entries.length - 1;
  };

  for (const line of parsedLines) {
    const { record, offset, lineIndex } = line;
    const type = record.type ?? '';
    const timestamp = timestampMs(record.created_at);
    const stepKey = record.step_index !== undefined ? String(record.step_index) : `line-${lineIndex}`;

    if (type === 'SYSTEM_MESSAGE' || type === 'CONVERSATION_HISTORY') {
      continue;
    }

    if (type === 'USER_INPUT') {
      const text = extractAgyUserText(record.content);
      if (!text) continue;
      pushEntry({
        id: `step-${stepKey}-user`,
        type: 'user-message',
        timestamp,
        text,
      } satisfies ITimelineUserMessage, offset);
      continue;
    }

    if (type === 'CHECKPOINT') {
      pushEntry({
        id: `step-${stepKey}-compaction`,
        type: 'context-compacted',
        timestamp,
      } satisfies ITimelineContextCompacted, offset);
      continue;
    }

    if (type === 'ERROR_MESSAGE') {
      const message = typeof record.error === 'string' && record.error.trim()
        ? record.error.trim()
        : typeof record.content === 'string' && record.content.trim()
          ? stripTimestampHeader(record.content)
          : 'Error';
      pushEntry({
        id: `step-${stepKey}-error`,
        type: 'error-notice',
        timestamp,
        severity: 'error',
        message,
      } satisfies ITimelineErrorNotice, offset);
      continue;
    }

    if (type === 'PLANNER_RESPONSE') {
      if (typeof record.thinking === 'string' && record.thinking.trim()) {
        pushEntry({
          id: `step-${stepKey}-thinking`,
          type: 'thinking',
          timestamp,
          thinking: record.thinking,
        } satisfies ITimelineThinking, offset);
      }

      const toolCalls = Array.isArray(record.tool_calls) ? record.tool_calls : [];
      for (let idx = 0; idx < toolCalls.length; idx += 1) {
        const call = toolCalls[idx];
        if (!call || typeof call.name !== 'string') continue;
        const { toolName, args } = normalizeAgyToolCall(call.name, call.args);
        const toolUseId = `step-${stepKey}-tool-${idx}`;
        const entryIndex = pushEntry({
          id: `${toolUseId}-call`,
          type: 'tool-call',
          timestamp,
          toolUseId,
          toolName,
          summary: summarizeToolCall(toolName, args),
          status: 'pending',
        } satisfies ITimelineToolCall, offset);
        pendingCalls.push({ toolUseId, entryIndex });
      }

      if (typeof record.content === 'string' && record.content.trim()) {
        pushEntry({
          id: `step-${stepKey}-assistant`,
          type: 'assistant-message',
          timestamp,
          markdown: record.content,
          stopReason: toolCalls.length > 0 ? 'tool_use' : 'end_turn',
          model: typeof record.model === 'string' ? record.model : undefined,
          usage: usageFromRecord(record),
        } satisfies ITimelineAssistantMessage, offset);
      }
      continue;
    }

    if (record.source === 'MODEL' && !NON_TOOL_RESULT_TYPES.has(type)) {
      const paired = pendingCalls.shift();
      const toolUseId = paired?.toolUseId ?? `step-${stepKey}-orphan`;
      const isError = record.status === 'ERROR' || Boolean(record.error);
      const isRunning = record.status === 'RUNNING';
      if (paired) {
        const existing = entries[paired.entryIndex] as ITimelineToolCall;
        entries[paired.entryIndex] = {
          ...existing,
          status: isError ? 'error' : isRunning ? 'pending' : 'success',
        };
      }
      if (!isRunning) {
        const rawText = typeof record.error === 'string' && record.error.trim()
          ? record.error
          : typeof record.content === 'string'
            ? stripTimestampHeader(record.content)
            : '';
        pushEntry({
          id: `step-${stepKey}-result`,
          type: 'tool-result',
          timestamp,
          toolUseId,
          isError,
          summary: summarizeToolResult(rawText, isError),
        } satisfies ITimelineToolResult, offset);
      }
    }
  }

  return {
    entries,
    entryLineOffsets,
    lastOffset: Buffer.byteLength(content, 'utf-8'),
    totalLines: rawLines.filter((line) => line.trim()).length,
    errorCount,
    sessionId: null,
    cwd: null,
  };
};

export const readTailAgyEntries = async (
  filePath: string,
  maxEntries: number,
): Promise<IChunkReadResult> => {
  let content: string;
  try {
    content = await fs.readFile(filePath, 'utf-8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return { entries: [], startByteOffset: 0, fileSize: 0, hasMore: false, errorCount: 0 };
    }
    throw err;
  }
  const parsed = parseAgyContent(content);
  const startIndex = Math.max(0, parsed.entries.length - maxEntries);
  const startByteOffset = parsed.entryLineOffsets[startIndex] ?? 0;
  return {
    entries: parsed.entries.slice(startIndex),
    startByteOffset,
    fileSize: parsed.lastOffset,
    hasMore: startIndex > 0,
    errorCount: parsed.errorCount,
  };
};

export const readAgyEntriesBefore = async (
  filePath: string,
  beforeOffset: number,
  maxEntries: number,
): Promise<IChunkReadResult> => {
  const content = await fs.readFile(filePath, 'utf-8');
  const parsed = parseAgyContent(content);
  const boundary = parsed.entryLineOffsets.findIndex((offset) => offset >= beforeOffset);
  const boundaryIndex = boundary === -1 ? parsed.entries.length : boundary;
  const startIndex = Math.max(0, boundaryIndex - maxEntries);
  return {
    entries: parsed.entries.slice(startIndex),
    startByteOffset: parsed.entryLineOffsets[startIndex] ?? 0,
    fileSize: parsed.lastOffset,
    hasMore: startIndex > 0,
    errorCount: parsed.errorCount,
  };
};
