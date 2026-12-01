import { describe, expect, it } from 'vitest';
import { TERMINAL_KEYS, resolveTerminalKeyValue } from '@/lib/terminal-keys';

describe('TERMINAL_KEYS', () => {
  it.each([
    ['Home', '\x1b[H'],
    ['End', '\x1b[F'],
    ['PgUp', '\x1b[5~'],
    ['PgDn', '\x1b[6~'],
    ['Backspace', '\x7f'],
    ['Ctrl+C', '\x03'],
    ['Ctrl+D', '\x04'],
    ['Ctrl+Z', '\x1a'],
    ['Shift+Tab', '\x1b[Z'],
    ['Space', ' '],
    ['/', '/'],
    ['Ctrl+O', '\x0f'],
  ])('contains %s with the expected terminal sequence', (label, value) => {
    expect(TERMINAL_KEYS).toContainEqual(expect.objectContaining({ label, value }));
  });

  it('places essential AI agent shortcuts within the first 6 keys', () => {
    const firstSix = TERMINAL_KEYS.slice(0, 6).map((k) => k.label);
    expect(firstSix).toEqual(expect.arrayContaining(['Esc', 'Ctrl+C', 'Shift+Tab', 'Tab', 'Space']));
  });

  it('sends Shift+Tab escape sequence when Shift modifier is armed and Tab is tapped', () => {
    const tabKey = TERMINAL_KEYS.find((k) => k.label === 'Tab')!;
    expect(resolveTerminalKeyValue(tabKey, { shiftActive: false })).toBe('\t');
    expect(resolveTerminalKeyValue(tabKey, { shiftActive: true })).toBe('\x1b[Z');
  });
});
