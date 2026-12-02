import { describe, expect, it } from 'vitest';
import '@/lib/providers';
import { resolveTabProvider } from '@/lib/status-manager';

describe('resolveTabProvider', () => {
  it('resolves dedicated agent panelType first', () => {
    expect(resolveTabProvider('claude-code')?.id).toBe('claude');
    expect(resolveTabProvider('codex-cli')?.id).toBe('codex');
    expect(resolveTabProvider('agy-cli')?.id).toBe('agy');
    expect(resolveTabProvider('pi-cli')?.id).toBe('pi');
  });

  it('resolves agent providers attached to terminal tabs via persisted or live metadata', () => {
    expect(
      resolveTabProvider('terminal', null, {
        agentState: { providerId: 'claude', sessionId: 's-1', jsonlPath: null, summary: null },
      })?.id,
    ).toBe('claude');

    expect(
      resolveTabProvider('terminal', null, {
        agentState: { providerId: 'codex', sessionId: 'c-1', jsonlPath: null, summary: null },
      })?.id,
    ).toBe('codex');

    expect(resolveTabProvider('terminal', null, { claudeSessionId: 'legacy-claude-id' })?.id).toBe('claude');
    expect(resolveTabProvider('terminal', 'agy')?.id).toBe('agy');
  });

  it('falls back to non-shell pane command and returns null for plain shells', () => {
    expect(resolveTabProvider('terminal', null, undefined, 'claude')?.id).toBe('claude');
    expect(resolveTabProvider('terminal', null, undefined, 'codex')?.id).toBe('codex');
    expect(resolveTabProvider('terminal', null, undefined, 'zsh')).toBeNull();
    expect(resolveTabProvider('terminal', null, undefined, 'bash')).toBeNull();
  });
});
