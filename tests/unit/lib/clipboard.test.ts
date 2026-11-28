import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  copyToClipboard,
  createDeferredClipboardWrite,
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

describe('createDeferredClipboardWrite', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const stubDeferredClipboardEnv = (opts?: {
    isSecureContext?: boolean;
    hasWrite?: boolean;
    writeImpl?: (items: unknown[]) => Promise<void>;
    clipboardItemThrows?: boolean;
  }) => {
    const itemsWritten: Array<Record<string, Promise<Blob>>> = [];
    class MockClipboardItem {
      data: Record<string, Promise<Blob>>;
      constructor(data: Record<string, Promise<Blob>>) {
        if (opts?.clipboardItemThrows) {
          throw new Error('ClipboardItem unsupported');
        }
        this.data = data;
      }
    }

    const write = vi.fn(async (items: MockClipboardItem[]) => {
      for (const item of items) {
        itemsWritten.push(item.data);
      }
      if (opts?.writeImpl) {
        return opts.writeImpl(items);
      }
      for (const item of items) {
        await item.data['text/plain'];
      }
    });

    vi.stubGlobal('window', { isSecureContext: opts?.isSecureContext ?? true });
    vi.stubGlobal('ClipboardItem', MockClipboardItem);
    vi.stubGlobal('navigator', {
      clipboard: opts?.hasWrite === false ? {} : { write },
    });

    return { write, itemsWritten };
  };

  it('returns null on non-secure origins or when ClipboardItem / write is unavailable', () => {
    stubDeferredClipboardEnv({ isSecureContext: false });
    expect(createDeferredClipboardWrite()).toBeNull();

    stubDeferredClipboardEnv({ isSecureContext: true, hasWrite: false });
    expect(createDeferredClipboardWrite()).toBeNull();

    vi.stubGlobal('window', { isSecureContext: true });
    vi.stubGlobal('navigator', { clipboard: { write: vi.fn() } });
    vi.stubGlobal('ClipboardItem', undefined);
    expect(createDeferredClipboardWrite()).toBeNull();
  });

  it('calls navigator.clipboard.write synchronously with a ClipboardItem promise and resolves the text Blob', async () => {
    const { write, itemsWritten } = stubDeferredClipboardEnv();

    const deferred = createDeferredClipboardWrite(1500);
    expect(deferred).not.toBeNull();
    expect(write).toHaveBeenCalledTimes(1);
    expect(itemsWritten).toHaveLength(1);
    expect(itemsWritten[0]['text/plain']).toBeInstanceOf(Promise);

    await expect(deferred!.resolve('copied via osc52')).resolves.toBe(true);
    const blob = await itemsWritten[0]['text/plain'];
    expect(blob.type).toBe('text/plain');
    await expect(blob.text()).resolves.toBe('copied via osc52');
  });

  it('returns false on empty text, duplicate resolve, or after cancel', async () => {
    const { itemsWritten } = stubDeferredClipboardEnv();

    const d1 = createDeferredClipboardWrite(1500)!;
    await expect(d1.resolve('')).resolves.toBe(false);
    await expect(d1.resolve('later')).resolves.toBe(false);
    await expect(itemsWritten[0]['text/plain']).rejects.toThrow('Deferred clipboard write canceled');

    const d2 = createDeferredClipboardWrite(1500)!;
    await expect(d2.resolve('first')).resolves.toBe(true);
    await expect(d2.resolve('second')).resolves.toBe(false);

    const d3 = createDeferredClipboardWrite(1500)!;
    d3.cancel();
    await expect(d3.resolve('after cancel')).resolves.toBe(false);
  });

  it('auto-cancels after timeoutMs without unhandled rejections', async () => {
    vi.useFakeTimers();
    const { itemsWritten } = stubDeferredClipboardEnv();

    const deferred = createDeferredClipboardWrite(500)!;
    vi.advanceTimersByTime(500);

    await expect(deferred.resolve('too late')).resolves.toBe(false);
    await expect(itemsWritten[0]['text/plain']).rejects.toThrow('Deferred clipboard write canceled');
  });

  it('returns false if navigator.clipboard.write rejects', async () => {
    stubDeferredClipboardEnv({
      writeImpl: async () => {
        throw new Error('NotAllowedError');
      },
    });

    const deferred = createDeferredClipboardWrite(1500)!;
    await expect(deferred.resolve('blocked')).resolves.toBe(false);
  });

  it('returns null if ClipboardItem constructor throws synchronously', () => {
    stubDeferredClipboardEnv({ clipboardItemThrows: true });
    expect(createDeferredClipboardWrite(1500)).toBeNull();
  });
});
