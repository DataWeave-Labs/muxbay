import { describe, expect, it } from 'vitest';
import {
  HANDOFF_TARGETS,
  buildHandoffPrompt,
  canHandoffPanelType,
  stripAnsiCodes,
  trimRecentOutput,
} from '@/lib/agent-handoff';

describe('agent-handoff', () => {
  it('strips ANSI CSI and OSC escape codes cleanly', () => {
    const raw = '\u001B]0;title\u0007\u001B[32mPASS\u001B[0m tests/foo.test.ts\r\n';
    expect(stripAnsiCodes(raw)).toBe('PASS tests/foo.test.ts\n');
  });

  it('trims tail lines and long outputs', () => {
    const manyLines = Array.from({ length: 100 }, (_, i) => `line-${i + 1}`).join('\n');
    const trimmed = trimRecentOutput(manyLines, 10, 5000);
    expect(trimmed.split('\n')).toHaveLength(10);
    expect(trimmed.startsWith('line-91')).toBe(true);

    const huge = 'x'.repeat(200);
    const capped = trimRecentOutput(huge, 10, 50);
    expect(capped.startsWith('…[truncated]\n')).toBe(true);
    expect(capped.length).toBeLessThanOrEqual(64);
  });

  it('builds a structured handoff prompt and excludes non-terminal panels', () => {
    expect(HANDOFF_TARGETS.map((t) => t.panelType)).toEqual([
      'claude-code',
      'codex-cli',
      'agy-cli',
      'pi-cli',
    ]);
    expect(canHandoffPanelType('claude-code')).toBe(true);
    expect(canHandoffPanelType('terminal')).toBe(true);
    expect(canHandoffPanelType('web-browser')).toBe(false);
    expect(canHandoffPanelType('diff')).toBe(false);

    const prompt = buildHandoffPrompt({
      sourceLabel: 'Claude Code',
      cwd: '/tmp/repo',
      branch: 'feat/handoff',
      gitStatus: 'M src/index.ts',
      gitDiffStat: '1 file changed, 5 insertions(+)',
      recentOutput: '\u001B[31mError line\u001B[0m\nFixed line',
    });

    expect(prompt).toContain('Handoff from Claude Code.');
    expect(prompt).toContain('- Working directory: /tmp/repo');
    expect(prompt).toContain('- Git branch: feat/handoff');
    expect(prompt).toContain('M src/index.ts');
    expect(prompt).toContain('Error line\nFixed line');
  });
});
