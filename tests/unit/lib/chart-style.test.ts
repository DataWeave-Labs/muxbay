import { describe, expect, it } from 'vitest';
import { buildChartStyleCss } from '@/components/ui/chart';

describe('ChartStyle CSS builder', () => {
  it('renders CSS variables for safe identifiers and safe CSS color values', () => {
    const css = buildChartStyleCss('stats-1', {
      claude_code: { color: 'var(--ui-purple)' },
      codex: { color: '#ff00aa' },
      pi: { color: 'oklch(0.7 0.2 250)' },
    });

    expect(css).not.toBeNull();
    expect(css).toContain('[data-chart=stats-1]');
    expect(css).toContain('--color-claude_code: var(--ui-purple);');
    expect(css).toContain('--color-codex: #ff00aa;');
    expect(css).toContain('--color-pi: oklch(0.7 0.2 250);');
  });

  it('rejects XSS and CSS injection attempts in id, keys, and colors', () => {
    const css = buildChartStyleCss('chart]</style><script>alert(1)</script>', {
      '</style><script>alert(1)</script>': { color: 'red' },
      'evil key': { color: 'blue' },
      xss_color: { color: 'red; } </style><img src=x onerror=alert(1)>' },
      url_exfil: { color: 'url(https://attacker.example/leak)' },
      valid: { color: 'var(--ui-blue)' },
    });

    expect(css).not.toBeNull();
    expect(css).not.toContain('<script>');
    expect(css).not.toContain('</style>');
    expect(css).not.toContain('attacker.example');
    expect(css).not.toContain('evil key');
    expect(css).toContain('--color-valid: var(--ui-blue);');

    expect(
      buildChartStyleCss('safe', {
        bad: { color: 'red; background: url(https://evil.test)' },
      }),
    ).toBeNull();
  });
});
