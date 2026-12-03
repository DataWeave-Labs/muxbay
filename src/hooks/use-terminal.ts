import { useEffect, useRef, useCallback, useState } from "react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";

import { WebLinksAddon } from "@xterm/addon-web-links";
import { Unicode11Addon } from "@xterm/addon-unicode11";
import { ClipboardAddon, type IClipboardProvider } from "@xterm/addon-clipboard";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { ITerminalThemeColors } from "@/lib/terminal-themes";
import { createMultilineUrlLinkProvider } from "@/lib/multiline-url-link-provider";
import { copyToClipboard, createDeferredClipboardWrite, type IDeferredClipboardWrite } from "@/lib/clipboard";
import { isMac } from "@/lib/keyboard-shortcuts";
import { DEFAULT_LINE_HEIGHT } from "@/lib/terminal-line-height";
import { isSafeLocalFileUrl } from "@/lib/url-safety";
import { useLayoutStore } from "@/hooks/use-layout";
import isElectron from "@/hooks/use-is-electron";

interface IUseTerminalOptions {
  theme?: ITerminalThemeColors;
  fontSize?: number;
  lineHeight?: number;
  onInput?: (data: string) => void;
  onResize?: (cols: number, rows: number) => void;
  onTitleChange?: (title: string) => void;
  onRequestPaste?: () => void;
  customKeyEventHandler?: (event: KeyboardEvent) => boolean;
}

const COPY_TOAST_ID = 'terminal-copy';

const DEFAULT_FONT_SIZE = 12;

const ALLOWED_LINK_PROTOCOLS = ['http:', 'https:'];

const openExternalUrl = (uri: string) => {
  if (isSafeLocalFileUrl(uri)) {
    void useLayoutStore.getState().openInWebBrowser(uri);
    return;
  }
  try {
    const { protocol } = new URL(uri);
    if (!ALLOWED_LINK_PROTOCOLS.includes(protocol)) return;
  } catch {
    return;
  }
  if (isElectron) {
    (window as unknown as Record<string, { openExternal: (url: string) => void }>).electronAPI.openExternal(uri);
  } else {
    window.open(uri, '_blank', 'noopener,noreferrer');
  }
};

const FONT_FAMILY =
  "'MesloLGLDZ', 'Apple SD Gothic Neo', 'Pretendard', 'Menlo', 'Monaco', 'Courier New', monospace";

let fontLoadPromise: Promise<void> | null = null;
const loadFonts = () => {
  fontLoadPromise ??= (async () => {
    const fontsToLoad = [
      new FontFace('MesloLGLDZ', "url('/fonts/MesloLGLDZNerdFont-Regular.woff2')", {
        weight: '400',
        style: 'normal',
      }),
      new FontFace('MesloLGLDZ', "url('/fonts/MesloLGLDZNerdFont-Bold.woff2')", {
        weight: '700',
        style: 'normal',
      }),
    ];
    await Promise.all(
      fontsToLoad.map(async (font) => {
        await font.load();
        document.fonts.add(font);
      }),
    );
  })();
  return fontLoadPromise;
};

const useTerminal = ({ theme, fontSize = DEFAULT_FONT_SIZE, lineHeight = DEFAULT_LINE_HEIGHT, onInput, onResize, onTitleChange, onRequestPaste, customKeyEventHandler }: IUseTerminalOptions = {}) => {
  const [containerNode, setContainerNode] = useState<HTMLDivElement | null>(null);
  const terminalRef = useCallback((node: HTMLDivElement | null) => {
    setContainerNode(node);
  }, []);
  const terminalInstance = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const writeQueueRef = useRef<Uint8Array[]>([]);
  const isWritingRef = useRef(false);
  const writeRafRef = useRef<number | null>(null);
  const lastOsc52TextRef = useRef('');
  const [isReady, setIsReady] = useState(false);
  const t = useTranslations('terminal');

  const callbacksRef = useRef({ theme, fontSize, lineHeight, onInput, onResize, onTitleChange, onRequestPaste, customKeyEventHandler, t });

  useEffect(() => {
    callbacksRef.current = { theme, fontSize, lineHeight, onInput, onResize, onTitleChange, onRequestPaste, customKeyEventHandler, t };
  }, [theme, fontSize, lineHeight, onInput, onResize, onTitleChange, onRequestPaste, customKeyEventHandler, t]);

  const write = useCallback((data: Uint8Array) => {
    writeQueueRef.current.push(data);
    if (!isWritingRef.current) {
      isWritingRef.current = true;
      const flush = () => {
        writeRafRef.current = requestAnimationFrame(() => {
          writeRafRef.current = null;
          const terminal = terminalInstance.current;
          const queue = writeQueueRef.current;
          if (!terminal || queue.length === 0) {
            isWritingRef.current = false;
            return;
          }

          const startTime = performance.now();
          let consumed = 0;
          while (consumed < queue.length && performance.now() - startTime < 12) {
            terminal.write(queue[consumed]);
            consumed++;
          }

          if (consumed >= queue.length) {
            queue.length = 0;
            isWritingRef.current = false;
          } else {
            writeQueueRef.current = queue.slice(consumed);
            flush();
          }
        });
      };
      flush();
    }
  }, []);

  const clear = useCallback(() => {
    terminalInstance.current?.clear();
  }, []);

  const getBufferText = useCallback((): string => {
    const term = terminalInstance.current;
    if (!term) return '';
    const buf = term.buffer.active;
    const start = Math.max(0, buf.length - term.rows);
    const lines: string[] = [];
    for (let y = start; y < buf.length; y++) {
      const line = buf.getLine(y);
      lines.push(line ? line.translateToString(true) : '');
    }
    return lines.join('\n');
  }, []);

  const fit = useCallback((): { cols: number; rows: number } => {
    const fitAddon = fitAddonRef.current;
    const terminal = terminalInstance.current;
    if (!fitAddon || !terminal) return { cols: 80, rows: 24 };

    fitAddon.fit();
    return { cols: terminal.cols, rows: terminal.rows };
  }, []);

  const reset = useCallback(() => {
    writeQueueRef.current = [];
    isWritingRef.current = false;
    terminalInstance.current?.reset();
  }, []);

  const focus = useCallback(() => {
    terminalInstance.current?.focus();
  }, []);

  const getSelection = useCallback(
    (): string => terminalInstance.current?.getSelection() ?? '',
    [],
  );

  const hasSelection = useCallback(
    (): boolean => terminalInstance.current?.hasSelection() ?? false,
    [],
  );

  const selectAll = useCallback(() => {
    terminalInstance.current?.selectAll();
  }, []);

  const clearSelection = useCallback(() => {
    terminalInstance.current?.clearSelection();
  }, []);

  const getLastOsc52Text = useCallback((): string => lastOsc52TextRef.current, []);

  useEffect(() => {
    if (!containerNode) return;

    let disposed = false;
    let resizeRaf = 0;
    let reFitTimer = 0;
    let resizeObserver: ResizeObserver | null = null;
    let cleanupTouch: (() => void) | null = null;
    let cleanupDragClipboard: (() => void) | null = null;
    let pendingDeferredWrite: IDeferredClipboardWrite | null = null;

    loadFonts().catch(() => {}).then(() => {
      if (disposed) return;

      const terminal = new Terminal({
        fontFamily: FONT_FAMILY,
        fontWeight: "400",
        fontWeightBold: "700",
        fontSize: callbacksRef.current.fontSize,
        lineHeight: callbacksRef.current.lineHeight,
        letterSpacing: 0,
        scrollback: 5000,
        cursorBlink: false,
        cursorStyle: "bar",
        allowTransparency: false,
        allowProposedApi: true,
        macOptionIsMeta: true,
        theme: callbacksRef.current.theme,
        linkHandler: {
          activate: (_event, text) => openExternalUrl(text),
          allowNonHttpProtocols: true,
        },
      });

      const fitAddon = new FitAddon();
      terminal.loadAddon(fitAddon);
      terminal.registerLinkProvider(createMultilineUrlLinkProvider(terminal, openExternalUrl));
      terminal.loadAddon(new WebLinksAddon((_event, uri) => openExternalUrl(uri)));

      const unicode11Addon = new Unicode11Addon();
      terminal.loadAddon(unicode11Addon);
      terminal.unicode.activeVersion = "11";

      const clipboardProvider: IClipboardProvider = {
        // OSC 52 read는 터미널 앱이 브라우저 클립보드를 훔쳐볼 수 있어 거부한다
        readText: () => '',
        writeText: async (_selection, text) => {
          if (!text) return;
          lastOsc52TextRef.current = text;
          const deferred = pendingDeferredWrite;
          pendingDeferredWrite = null;
          if (deferred) {
            const deferredOk = await deferred.resolve(text);
            if (deferredOk) {
              toast.success(callbacksRef.current.t('copyPaneSuccess'), { id: COPY_TOAST_ID, duration: 1500 });
              return;
            }
          }
          const ok = await copyToClipboard(text);
          if (ok) {
            toast.success(callbacksRef.current.t('copyPaneSuccess'), { id: COPY_TOAST_ID, duration: 1500 });
            return;
          }
          // Async OSC 52 writes lack user activation on HTTP origins (and in Safari outside
          // deferred drag-copy); offer a toast button whose click provides user activation.
          toast.info(callbacksRef.current.t('copyOsc52Blocked'), {
            id: COPY_TOAST_ID,
            duration: 6000,
            action: {
              label: callbacksRef.current.t('copyAction'),
              onClick: () => {
                void copyToClipboard(text).then((copied) => {
                  if (copied) {
                    toast.success(callbacksRef.current.t('copyPaneSuccess'), { id: COPY_TOAST_ID, duration: 1500 });
                  } else {
                    toast.error(callbacksRef.current.t('copyPaneCopyFailed'), { id: COPY_TOAST_ID });
                  }
                });
              },
            },
          });
        },
      };
      terminal.loadAddon(new ClipboardAddon(undefined, clipboardProvider));

      terminal.open(containerNode);

      let dragState: { startX: number; startY: number; dragged: boolean } | null = null;
      const clearPendingDeferred = () => {
        pendingDeferredWrite?.cancel();
        pendingDeferredWrite = null;
      };
      const onDragMouseDown = (e: MouseEvent) => {
        if (e.button !== 0 || e.shiftKey) return;
        clearPendingDeferred();
        dragState = { startX: e.clientX, startY: e.clientY, dragged: false };
      };
      const onDragMouseMove = (e: MouseEvent) => {
        if (!dragState || dragState.dragged) return;
        if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) >= 3) {
          dragState.dragged = true;
        }
      };
      const onDragMouseUp = (e: MouseEvent) => {
        if (!dragState) return;
        const wasDragged = dragState.dragged;
        dragState = null;
        if (wasDragged && !e.shiftKey) {
          clearPendingDeferred();
          pendingDeferredWrite = createDeferredClipboardWrite();
        }
      };
      const onDragWindowBlur = () => {
        dragState = null;
        clearPendingDeferred();
      };
      containerNode.addEventListener('mousedown', onDragMouseDown);
      window.addEventListener('mousemove', onDragMouseMove);
      window.addEventListener('mouseup', onDragMouseUp);
      window.addEventListener('blur', onDragWindowBlur);
      cleanupDragClipboard = () => {
        containerNode.removeEventListener('mousedown', onDragMouseDown);
        window.removeEventListener('mousemove', onDragMouseMove);
        window.removeEventListener('mouseup', onDragMouseUp);
        window.removeEventListener('blur', onDragWindowBlur);
        clearPendingDeferred();
      };

      terminalInstance.current = terminal;
      fitAddonRef.current = fitAddon;

      terminal.onData((data) => {
        if (/^\x1b\[[\?>]?[\d;]*[cnR]$/.test(data)) return;
        callbacksRef.current.onInput?.(data);
      });

      terminal.onTitleChange((title) => {
        callbacksRef.current.onTitleChange?.(title);
      });

      terminal.attachCustomKeyEventHandler((event) => {
        // IME 조합 단계의 keydown(keyCode 229)은 가로채지 않는다. 같은 키가 조합용으로 한 번,
        // 실제 키로 한 번 들어오므로 실제 키만 처리해 중복 전송(단어 2칸 이동 등)을 막는다.
        if (event.isComposing || event.keyCode === 229) return true;

        if (event.type === 'keydown') {
          const isMacCopy =
            isMac && event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey && event.code === 'KeyC';
          const isCtrlShiftCopy =
            event.ctrlKey && event.shiftKey && !event.metaKey && !event.altKey && event.code === 'KeyC';

          if (isMacCopy || isCtrlShiftCopy) {
            const selected = terminal.hasSelection() ? terminal.getSelection() : lastOsc52TextRef.current;
            if (selected) {
              event.preventDefault();
              event.stopPropagation();
              void copyToClipboard(selected).then((ok) => {
                if (ok) {
                  toast.success(callbacksRef.current.t('copyPaneSuccess'), { id: COPY_TOAST_ID, duration: 1500 });
                } else {
                  toast.error(callbacksRef.current.t('copyPaneCopyFailed'), { id: COPY_TOAST_ID });
                }
              });
              return false;
            }
          }

          const isCtrlShiftPaste =
            event.ctrlKey && event.shiftKey && !event.metaKey && !event.altKey && event.code === 'KeyV';
          if (isCtrlShiftPaste) {
            event.preventDefault();
            event.stopPropagation();
            callbacksRef.current.onRequestPaste?.();
            return false;
          }
        }

        // macOptionIsMeta가 이중 ESC를 보내는 키만 직접 매핑
        if (event.altKey && event.type === 'keydown') {
          const seq: Record<string, string> = {
            ArrowLeft: '\x1bb',
            ArrowRight: '\x1bf',
            Backspace: '\x1b\x7f',
          };
          if (seq[event.code]) {
            // preventDefault로 hidden textarea의 네이티브 단어 단위 커서 이동을 막는다.
            // 막지 않으면 IME 조합 중 캐럿이 textarea 앞으로 이동해 xterm CompositionHelper의
            // "조합은 항상 끝에서 일어난다" 가정이 깨지고 이전 입력이 반복 전송된다.
            event.preventDefault();
            callbacksRef.current.onInput?.(seq[event.code]);
            return false;
          }
        }
        return callbacksRef.current.customKeyEventHandler?.(event) ?? true;
      });

      const doFit = () => {
        fitAddon.fit();
        callbacksRef.current.onResize?.(terminal.cols, terminal.rows);
      };

      doFit();
      setIsReady(true);

      // 비동기 레이아웃 안정화 대기 (HMR, 패널 초기화 등)
      reFitTimer = window.setTimeout(() => {
        if (disposed) return;
        doFit();
      }, 500);

      resizeObserver = new ResizeObserver(() => {
        cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => {
          if (disposed) return;
          doFit();
        });
      });

      resizeObserver.observe(containerNode);

      // 모바일 터치 → 합성 WheelEvent 변환 (tmux 스크롤 지원)
      // tmux mouse mode 시 xterm.js가 .xterm-screen에 wheel 리스너를 붙이므로 해당 요소에 dispatch
      const isTouchDevice = 'ontouchstart' in window && navigator.maxTouchPoints > 0;
      const screenEl = containerNode.querySelector('.xterm-screen');

      if (isTouchDevice && screenEl) {
        let lastY = 0;

        const onTouchStart = (e: TouchEvent) => {
          lastY = e.touches[0].clientY;
        };

        const onTouchMove = (e: TouchEvent) => {
          const currentY = e.touches[0].clientY;
          const deltaY = lastY - currentY;
          lastY = currentY;

          if (Math.abs(deltaY) < 3) return;

          e.preventDefault();
          screenEl.dispatchEvent(
            new WheelEvent('wheel', {
              deltaY,
              clientX: e.touches[0].clientX,
              clientY: e.touches[0].clientY,
              bubbles: true,
            })
          );
        };

        containerNode.addEventListener('touchstart', onTouchStart, { passive: true });
        containerNode.addEventListener('touchmove', onTouchMove, { passive: false });
        cleanupTouch = () => {
          containerNode.removeEventListener('touchstart', onTouchStart);
          containerNode.removeEventListener('touchmove', onTouchMove);
        };
      }
    });

    return () => {
      disposed = true;
      setIsReady(false);
      cancelAnimationFrame(resizeRaf);
      if (writeRafRef.current !== null) {
        cancelAnimationFrame(writeRafRef.current);
        writeRafRef.current = null;
      }
      writeQueueRef.current = [];
      isWritingRef.current = false;
      clearTimeout(reFitTimer);
      resizeObserver?.disconnect();
      cleanupTouch?.();
      cleanupDragClipboard?.();
      terminalInstance.current?.dispose();
      terminalInstance.current = null;
      fitAddonRef.current = null;
    };
  }, [containerNode]);

  useEffect(() => {
    if (terminalInstance.current && theme) {
      terminalInstance.current.options.theme = theme;
    }
  }, [theme]);

  useEffect(() => {
    const terminal = terminalInstance.current;
    if (!terminal || !fontSize || !lineHeight) return;
    terminal.options.fontSize = fontSize;
    terminal.options.lineHeight = lineHeight;
    fitAddonRef.current?.fit();
    callbacksRef.current.onResize?.(terminal.cols, terminal.rows);
  }, [fontSize, lineHeight]);

  return {
    terminalRef,
    write,
    clear,
    reset,
    fit,
    focus,
    isReady,
    getBufferText,
    getSelection,
    hasSelection,
    selectAll,
    clearSelection,
    getLastOsc52Text,
  };
};

export default useTerminal;
