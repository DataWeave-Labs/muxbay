import { describe, expect, it } from 'vitest';
import { filterAgentSessions } from '@/components/features/workspace/agent-session-list-view';
import type { IAgentSessionEntry } from '@/hooks/use-agent-sessions';

const SAMPLE_SESSIONS: IAgentSessionEntry[] = [
  {
    provider: 'claude',
    sessionId: 'c111-auth-fix',
    key: 'claude:c111',
    startedAt: '2026-11-28T07:00:00Z',
    lastActivityAt: '2026-11-28T08:00:00Z',
    firstMessage: 'Refactor OAuth token refresh middleware',
    turnCount: 6,
  },
  {
    provider: 'agy',
    sessionId: 'g222-gemini-ui',
    key: 'agy:g222',
    startedAt: '2026-11-28T06:00:00Z',
    lastActivityAt: '2026-11-28T07:30:00Z',
    firstMessage: 'Build worktree close confirmation modal',
    turnCount: 4,
  },
  {
    provider: 'codex',
    sessionId: 'x333-tests',
    key: 'codex:x333',
    startedAt: '2026-11-28T05:00:00Z',
    lastActivityAt: '2026-11-28T06:45:00Z',
    firstMessage: null,
    turnCount: 2,
  },
];

describe('filterAgentSessions', () => {
  it('filters by provider and search query across message, id, and provider aliases', () => {
    expect(filterAgentSessions(SAMPLE_SESSIONS, 'all', '')).toHaveLength(3);
    expect(filterAgentSessions(SAMPLE_SESSIONS, 'claude', '')).toHaveLength(1);
    expect(filterAgentSessions(SAMPLE_SESSIONS, 'all', 'oauth').map((s) => s.key)).toEqual(['claude:c111']);
    expect(filterAgentSessions(SAMPLE_SESSIONS, 'all', 'x333').map((s) => s.key)).toEqual(['codex:x333']);
    expect(filterAgentSessions(SAMPLE_SESSIONS, 'all', 'gemini').map((s) => s.key)).toEqual(['agy:g222']);
    expect(filterAgentSessions(SAMPLE_SESSIONS, 'claude', 'worktree')).toEqual([]);
  });
});
