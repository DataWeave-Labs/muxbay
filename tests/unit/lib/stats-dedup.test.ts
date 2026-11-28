import { describe, expect, it } from 'vitest';
import { isToolResultOnlyUserEntry, toLocalDateKey } from '@/lib/stats/entry-utils';

describe('stats entry-utils', () => {
  it('identifies tool_result-only user JSONL records vs genuine user prompts', () => {
    expect(isToolResultOnlyUserEntry({
      type: 'user',
      message: {
        role: 'user',
        content: [{ type: 'tool_result', tool_use_id: 'toolu_1', content: 'ok' }],
      },
    })).toBe(true);

    expect(isToolResultOnlyUserEntry({
      type: 'user',
      message: { role: 'user', content: 'Fix the failing test' },
    })).toBe(false);

    expect(isToolResultOnlyUserEntry({
      type: 'user',
      message: {
        role: 'user',
        content: [
          { type: 'tool_result', tool_use_id: 'toolu_1', content: 'ok' },
          { type: 'text', text: 'Continue with step 2' },
        ],
      },
    })).toBe(false);

    expect(isToolResultOnlyUserEntry({
      type: 'assistant',
      message: { role: 'assistant', content: [{ type: 'tool_result' }] },
    })).toBe(false);
  });

  it('formats timestamps into local YYYY-MM-DD keys cleanly', () => {
    expect(toLocalDateKey('2026-11-28T12:00:00.000Z')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(toLocalDateKey('')).toBe('');
  });
});
