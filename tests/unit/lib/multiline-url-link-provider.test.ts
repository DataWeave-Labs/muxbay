import { describe, expect, it, vi } from 'vitest';
import type { IBufferLine, ILink, Terminal } from '@xterm/xterm';
import { createMultilineUrlLinkProvider } from '@/lib/multiline-url-link-provider';

const createMockTerminal = (lines: string[], cols = 80): Terminal => {
  const bufferLines: IBufferLine[] = lines.map(
    (text) =>
      ({
        translateToString: () => text,
      }) as unknown as IBufferLine,
  );

  return {
    cols,
    buffer: {
      active: {
        getLine: (index: number) => bufferLines[index],
      },
    },
  } as unknown as Terminal;
};

describe('createMultilineUrlLinkProvider', () => {
  it('detects single-line and multi-line wrapped file:// URLs', () => {
    const activate = vi.fn();
    const firstPart = 'See file:///Users/alice/very/long/';
    const secondPart = 'artifact/walkthrough.md for details';
    const terminal = createMockTerminal(
      [
        'Single line: file:///tmp/report.html#top done',
        firstPart,
        secondPart,
      ],
      firstPart.length,
    );

    const provider = createMultilineUrlLinkProvider(terminal, activate);

    const row1Links = (() => {
      let result: ILink[] | undefined;
      provider.provideLinks(1, (links) => {
        result = links;
      });
      return result;
    })();
    expect(row1Links).toHaveLength(1);
    expect(row1Links?.[0]?.text).toBe('file:///tmp/report.html#top');

    const row2Links = (() => {
      let result: ILink[] | undefined;
      provider.provideLinks(2, (links) => {
        result = links;
      });
      return result;
    })();
    expect(row2Links).toHaveLength(1);
    expect(row2Links?.[0]?.text).toBe(
      'file:///Users/alice/very/long/artifact/walkthrough.md',
    );

    row2Links?.[0]?.activate({} as MouseEvent, row2Links[0].text);
    expect(activate).toHaveBeenCalledWith(
      'file:///Users/alice/very/long/artifact/walkthrough.md',
    );
  });

  it('continues delegating single-line http(s) URLs to WebLinksAddon while supporting wrapped http(s)', () => {
    const activate = vi.fn();
    const row1 = 'https://example.com/wrapped/';
    const terminal = createMockTerminal(
      [
        'Single https://example.com/single line',
        row1,
        'path/page',
      ],
      row1.length,
    );

    const provider = createMultilineUrlLinkProvider(terminal, activate);

    let singleLinks: ILink[] | undefined;
    provider.provideLinks(1, (links) => {
      singleLinks = links;
    });
    expect(singleLinks).toBeUndefined();

    let wrappedLinks: ILink[] | undefined;
    provider.provideLinks(2, (links) => {
      wrappedLinks = links;
    });
    expect(wrappedLinks).toHaveLength(1);
    expect(wrappedLinks?.[0]?.text).toBe('https://example.com/wrapped/path/page');
  });
});
