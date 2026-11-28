import { describe, expect, it } from 'vitest';
import {
  CLI_PROFILE_PRESETS,
  panelTypeForBaseProvider,
  resolveProfileLaunchCommand,
  sanitizeCliProfiles,
  validateCliProfileInput,
} from '@/lib/cli-profiles-utils';

describe('cli-profiles-utils', () => {
  it('maps base providers to expected panel types', () => {
    expect(panelTypeForBaseProvider('claude')).toBe('claude-code');
    expect(panelTypeForBaseProvider('codex')).toBe('codex-cli');
    expect(panelTypeForBaseProvider('agy')).toBe('agy-cli');
    expect(panelTypeForBaseProvider('pi')).toBe('pi-cli');
    expect(panelTypeForBaseProvider('omp')).toBe('omp-cli');
    expect(panelTypeForBaseProvider('custom')).toBe('terminal');
  });

  it('validates custom and built-in profiles cleanly', () => {
    expect(validateCliProfileInput({ name: 'Opencode', baseProvider: 'custom', command: 'opencode .' })).toEqual({});
    expect(validateCliProfileInput({ name: 'Missing cmd', baseProvider: 'custom', command: '   ' }).command).toBe('command-required');
    expect(validateCliProfileInput({ name: 'Newline', baseProvider: 'claude', command: '--foo\nrm -rf' }).command).toBe('command-newline');
    expect(validateCliProfileInput({ name: 'x'.repeat(61), baseProvider: 'claude', command: '' }).name).toBe('name-too-long');
    expect(validateCliProfileInput({ name: 'Claude Opus', baseProvider: 'claude', command: '' })).toEqual({});
  });

  it('resolves launch commands for custom and built-in profiles', () => {
    expect(
      resolveProfileLaunchCommand({ baseProvider: 'custom', command: 'aider --watch' }),
    ).toBe('aider --watch');
    expect(
      resolveProfileLaunchCommand(
        { baseProvider: 'claude', command: '--model opus' },
        'claude --settings ~/.purplemux/hooks.json',
      ),
    ).toBe('claude --settings ~/.purplemux/hooks.json --model opus');
    expect(
      resolveProfileLaunchCommand(
        { baseProvider: 'agy', command: '' },
        'agy --dangerously-skip-permissions',
      ),
    ).toBe('agy --dangerously-skip-permissions');
  });

  it('sanitizes persisted profiles and filters invalid or duplicate IDs', () => {
    const cleaned = sanitizeCliProfiles([
      { id: 'p1', name: 'Valid', baseProvider: 'claude', command: '--model sonnet', enabled: true },
      { id: 'p1', name: 'Duplicate ID', baseProvider: 'codex', command: '' },
      { id: 'p2', name: 'Invalid custom', baseProvider: 'custom', command: '' },
      { id: 'p3', name: 'Aider', baseProvider: 'custom', command: 'aider', defaultWorktree: true, defaultPrompt: 'Fix bug' },
    ]);

    expect(cleaned).toEqual([
      { id: 'p1', name: 'Valid', baseProvider: 'claude', command: '--model sonnet', defaultWorktree: false, enabled: true },
      { id: 'p3', name: 'Aider', baseProvider: 'custom', command: 'aider', defaultPrompt: 'Fix bug', defaultWorktree: true, enabled: true },
    ]);
  });

  it('validates all built-in starter CLI profile presets without errors', () => {
    expect(CLI_PROFILE_PRESETS.length).toBeGreaterThanOrEqual(4);
    for (const preset of CLI_PROFILE_PRESETS) {
      expect(validateCliProfileInput({
        name: preset.name,
        baseProvider: preset.baseProvider,
        command: preset.command,
      })).toEqual({});
    }
  });
});
