import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  copyToClipboard,
  isClipboardReadSupported,
  legacyCopyToClipboard,
  readFromClipboard,
} from '@/lib/clipboard';

const stubDomForCopy = (opts: { execResult: boolean }) => {
  const prevFocus = vi.fn();
  const prevElement = { focus: prevFocus };
  const taFocus = vi.fn();
  const taSelect = vi.fn();
  const taSetSelectionRange = vi.fn();
  const taRemove = vi.fn();
  const appendChild = vi.fn();
  const execCommand = vi.fn(() => opts.execResult);

  const createdTextarea = {
    value: '',
    style: { cssText: '' },
    setAttribute: vi.fn(),
    focus: taFocus,
    select: taSelect,
    setSelectionRange: taSetSelectionRange,
    remove: taRemove,
  };

  class MockHTMLElement {}
  Object.setPrototypeOf(prevElement, MockHTMLElement.prototype);

  vi.stubGlobal('HTMLElement', MockHTMLElement);
  vi.stubGlobal('document', {
    activeElement: prevElement,
    createElement: vi.fn(() => createdTextarea),
    body: { appendChild },
    execCommand,
  });

  return {
    createdTextarea,
    appendChild,
    execCommand,
    taRemove,
    prevFocus,
  };
};

describe('clipboard helpers', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses navigator.clipboard.writeText in a secure context', async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('window', { isSecureContext: true });
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    await expect(copyToClipboard('hello secure')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello secure');
  });

  it('falls back synchronously to execCommand on non-secure HTTP origins and restores focus', async () => {
    const dom = stubDomForCopy({ execResult: true });
    vi.stubGlobal('window', { isSecureContext: false });
    vi.stubGlobal('navigator', {});

    await expect(copyToClipboard('remote http text')).resolves.toBe(true);
    expect(dom.createdTextarea.value).toBe('remote http text');
    expect(dom.appendChild).toHaveBeenCalledWith(dom.createdTextarea);
    expect(dom.execCommand).toHaveBeenCalledWith('copy');
    expect(dom.taRemove).toHaveBeenCalledOnce();
    expect(dom.prevFocus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('falls back to legacyCopyToClipboard when navigator.clipboard.writeText rejects', async () => {
    const dom = stubDomForCopy({ execResult: true });
    const writeText = vi.fn(async () => {
      throw new Error('NotAllowedError');
    });
    vi.stubGlobal('window', { isSecureContext: true });
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    await expect(copyToClipboard('fallback text')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('fallback text');
    expect(dom.execCommand).toHaveBeenCalledWith('copy');
  });

  it('returns false when text is empty', async () => {
    expect(legacyCopyToClipboard('')).toBe(false);
    await expect(copyToClipboard('')).resolves.toBe(false);
  });

  it('reads clipboard only in secure contexts and returns null when blocked or HTTP', async () => {
    vi.stubGlobal('window', { isSecureContext: false });
    vi.stubGlobal('navigator', { clipboard: { readText: vi.fn(async () => 'secret') } });
    expect(isClipboardReadSupported()).toBe(false);
    await expect(readFromClipboard()).resolves.toBeNull();

    const readText = vi.fn(async () => 'pasted value');
    vi.stubGlobal('window', { isSecureContext: true });
    vi.stubGlobal('navigator', { clipboard: { readText } });
    expect(isClipboardReadSupported()).toBe(true);
    await expect(readFromClipboard()).resolves.toBe('pasted value');

    readText.mockRejectedValueOnce(new Error('denied'));
    await expect(readFromClipboard()).resolves.toBeNull();
  });
});
