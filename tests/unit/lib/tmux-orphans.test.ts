import { describe, expect, it } from 'vitest';
import { findOrphanTmuxSessions } from '@/lib/tmux-orphans';
import type { ITmuxSessionSummary } from '@/lib/tmux';

const makeSession = (overrides: Partial<ITmuxSessionSummary> & { name: string }): ITmuxSessionSummary => ({
  command: 'zsh',
  cwd: '/Users/test/repo',
  pid: 123,
  createdAt: 1_000,
  lastActivityAt: 2_000,
  attachedClients: 0,
  ...overrides,
});

describe('findOrphanTmuxSessions', () => {
  it('filters out attached layout sessions and marks managed pt- sessions', () => {
    const sessions: ITmuxSessionSummary[] = [
      makeSession({ name: 'pt-ws-1-pane-1-tab-1', lastActivityAt: 5_000 }),
      makeSession({ name: 'pt-ws-old-pane-2-tab-9', lastActivityAt: 3_000, command: 'claude' }),
      makeSession({ name: 'manual-debug', lastActivityAt: 9_000, command: 'node' }),
    ];

    const attached = new Set(['pt-ws-1-pane-1-tab-1']);
    const orphans = findOrphanTmuxSessions(sessions, attached);

    expect(orphans.map((o) => o.name)).toEqual(['manual-debug', 'pt-ws-old-pane-2-tab-9']);
    expect(orphans[0].isManaged).toBe(false);
    expect(orphans[0].socket).toBe('purple');
    expect(orphans[0].source).toBe('tmux');
    expect(orphans[1].isManaged).toBe(true);
    expect(orphans[1].socket).toBe('purple');
    expect(orphans[1].source).toBe('tmux');
  });

  it('returns empty array when every tmux session is attached to a tab', () => {
    const sessions = [makeSession({ name: 'pt-ws-a-pane-b-tab-c' })];
    expect(findOrphanTmuxSessions(sessions, new Set(['pt-ws-a-pane-b-tab-c']))).toEqual([]);
  });
});
