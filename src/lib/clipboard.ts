/**
 * Read/write browser clipboard helpers, including synchronous fallback for
 * non-secure HTTP origins (e.g. Tailscale / LAN IP from another machine).
 */

export const isClipboardReadSupported = (): boolean =>
  typeof window !== 'undefined' &&
  window.isSecureContext &&
  typeof navigator !== 'undefined' &&
  typeof navigator.clipboard?.readText === 'function';

export const legacyCopyToClipboard = (text: string): boolean => {
  if (!text || typeof document === 'undefined') return false;

  const previousFocus =
    typeof HTMLElement !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText =
    'position:fixed;inset-block-start:0;left:-9999px;opacity:0;font-size:16px;pointer-events:none';
  document.body.appendChild(ta);

  try {
    if (typeof ta.focus === 'function') {
      ta.focus({ preventScroll: true });
    }
    ta.select();
    if (typeof ta.setSelectionRange === 'function') {
      ta.setSelectionRange(0, text.length);
    }
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    ta.remove();
    if (previousFocus && typeof previousFocus.focus === 'function') {
      try {
        previousFocus.focus({ preventScroll: true });
      } catch {
        // ignore focus restoration failures
      }
    }
  }
};

export interface IDeferredClipboardWrite {
  resolve: (text: string) => Promise<boolean>;
  cancel: () => void;
}

/**
 * Arm a clipboard write synchronously inside a user gesture (e.g. mouseup) using a
 * deferred ClipboardItem Promise, so Safari keeps user activation until OSC 52 arrives.
 */
export const createDeferredClipboardWrite = (timeoutMs = 1500): IDeferredClipboardWrite | null => {
  if (
    typeof window === 'undefined' ||
    !window.isSecureContext ||
    typeof navigator === 'undefined' ||
    typeof navigator.clipboard?.write !== 'function' ||
    typeof ClipboardItem === 'undefined' ||
    typeof Blob === 'undefined'
  ) {
    return null;
  }

  let resolveBlob!: (blob: Blob) => void;
  let rejectBlob!: (reason?: unknown) => void;
  const blobPromise = new Promise<Blob>((resolve, reject) => {
    resolveBlob = resolve;
    rejectBlob = reject;
  });
  void blobPromise.catch(() => undefined);

  let writePromise: Promise<void>;
  try {
    const item = new ClipboardItem({ 'text/plain': blobPromise });
    writePromise = navigator.clipboard.write([item]);
  } catch {
    return null;
  }
  void writePromise.catch(() => undefined);

  let settled = false;
  const timer = setTimeout(() => {
    cancel();
  }, timeoutMs);

  const cancel = () => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    rejectBlob(new Error('Deferred clipboard write canceled'));
  };

  const resolve = async (text: string): Promise<boolean> => {
    if (settled || !text) {
      cancel();
      return false;
    }
    settled = true;
    clearTimeout(timer);
    resolveBlob(new Blob([text], { type: 'text/plain' }));
    try {
      await writePromise;
      return true;
    } catch {
      return false;
    }
  };

  return { resolve, cancel };
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  if (!text) return false;

  if (typeof window !== 'undefined' && window.isSecureContext && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return legacyCopyToClipboard(text);
    }
  }

  // Must run synchronously before any await so transient user activation survives on HTTP origins.
  return legacyCopyToClipboard(text);
};

export const readFromClipboard = async (): Promise<string | null> => {
  if (!isClipboardReadSupported()) return null;
  try {
    return await navigator.clipboard.readText();
  } catch {
    return null;
  }
};
