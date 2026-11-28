import dayjs from 'dayjs';

export const isToolResultOnlyUserEntry = (entry: Record<string, unknown>): boolean => {
  if (entry.type !== 'user') return false;
  const message = entry.message as Record<string, unknown> | undefined;
  const content = message?.content;
  if (!Array.isArray(content) || content.length === 0) return false;
  return content.every(
    (block) =>
      typeof block === 'object'
      && block !== null
      && (block as Record<string, unknown>).type === 'tool_result',
  );
};

export const toLocalDateKey = (timestamp: string): string => {
  if (!timestamp) return '';
  const parsed = dayjs(timestamp);
  if (!parsed.isValid()) return timestamp.slice(0, 10);
  return parsed.format('YYYY-MM-DD');
};
