import { useCallback, useEffect, useId, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Ban, Clock, Loader2, Mic, MicOff, Paperclip, Play, SendHorizontal, Square, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import useWebInput, { clearInputDraft } from '@/hooks/use-web-input';
import useIsMobileDevice from '@/hooks/use-is-mobile-device';
import useMessageHistory from '@/hooks/use-message-history';
import useSpeechInput from '@/hooks/use-speech-input';
import { registerPushTarget } from '@/hooks/use-web-push';
import InterruptDialog from '@/components/features/workspace/interrupt-dialog';
import MessageHistoryPicker from '@/components/features/workspace/message-history-picker';
import { isImageFile, uploadImage } from '@/lib/upload-image-client';
import { uploadFile } from '@/lib/upload-file-client';
import { countImageRefs, waitForImageAttachments } from '@/lib/image-attach-detector';
import {
  canDrainQueuedPrompt,
  dequeuePrompt,
  enqueuePrompt,
  getQueuedPrompts,
  removeQueuedPrompt,
  shouldQueuePrompt,
  subscribePromptQueue,
  type IQueuedPrompt,
} from '@/lib/prompt-queue';
import type { TCliState } from '@/types/timeline';

const DEFAULT_MAX_ROWS = 5;
const LINE_HEIGHT = 20;
const PADDING_Y = 16;

const escapePathForPrompt = (filePath: string): string =>
  filePath.replace(/[ \t\\'"(){}[\]!#$&;`|*?<>~^%]/g, '\\$&');

interface IAttachment {
  id: string;
  path: string;
  filename: string;
  thumbnail: string;
}

const PROVIDER_FOCUS_STYLES: Record<NonNullable<IWebInputBarProps['provider']>, string> = {
  claude: 'border-claude-active/65 ring-2 ring-claude-active/15',
  codex: 'border-ui-teal/65 ring-2 ring-ui-teal/15',
  agy: 'border-ui-blue/65 ring-2 ring-ui-blue/15',
  pi: 'border-brand/65 ring-2 ring-brand/15',
};

const MAX_ATTACHMENTS = 20;
const ATTACHMENT_CONFIRM_TIMEOUT_MS = 5000;
const ATTACHMENT_POLL_INTERVAL_MS = 100;

interface IWebInputBarProps {
  tabId?: string;
  wsId?: string;
  sessionName?: string;
  agentSessionId?: string | null;
  provider?: 'claude' | 'codex' | 'pi' | 'agy';
  cliState: TCliState;
  sendStdin: (data: string) => void;
  terminalWsConnected: boolean;
  visible: boolean;
  focusTerminal: () => void;
  focusInputRef: React.MutableRefObject<(() => void) | undefined>;
  setInputValueRef: React.MutableRefObject<((v: string) => void) | undefined>;
  maxRows?: number;
  onRestartSession?: () => void;
  onSend?: () => void;
  onOptimisticSend?: (text: string) => void;
  onAddPendingMessage?: (text: string, options?: { autoHide?: boolean; attachmentPlaceholder?: boolean }) => string;
  onRemovePendingMessage?: (id: string) => void;
  attachFilesRef?: React.MutableRefObject<((files: File[]) => Promise<boolean> | void) | undefined>;
}

const WebInputBar = ({
  tabId,
  wsId,
  sessionName,
  agentSessionId,
  provider = 'claude',
  cliState,
  sendStdin,
  terminalWsConnected,
  visible,
  focusTerminal,
  focusInputRef,
  setInputValueRef,
  maxRows = DEFAULT_MAX_ROWS,
  onRestartSession,
  onSend,
  onOptimisticSend,
  onAddPendingMessage,
  onRemovePendingMessage,
  attachFilesRef,
}: IWebInputBarProps) => {
  const t = useTranslations('terminal');
  const tc = useTranslations('common');
  const isExternalAgent = provider === 'codex' || provider === 'pi' || provider === 'agy';
  const { entries, isLoading, isError, fetchHistory, addHistory, deleteHistory } =
    useMessageHistory({ wsId });
  const isMobileDevice = useIsMobileDevice();
  const submitDelayMs = 250;
  const handleMessageSent = useCallback(
    (message: string) => {
      addHistory(message);
      onOptimisticSend?.(message);
    },
    [addHistory, onOptimisticSend],
  );
  const { value, setValue, mode, canSend, send, interrupt, textareaRef, focusInput } = useWebInput(
    cliState,
    sendStdin,
    terminalWsConnected,
    {
      tabId,
      onRestartSession,
      onMessageSent: handleMessageSent,
      disabledMessage: isExternalAgent
        ? (provider === 'agy' ? 'Gemini session is not running' : provider === 'pi' ? 'Pi session is not running' : t('codexInactiveMessage'))
        : t('inputDisabledPlaceholder'),
      submitDelayMs,
    },
  );

  const [interruptDialogOpen, setInterruptDialogOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [attachments, setAttachments] = useState<IAttachment[]>([]);
  const [queuedPrompts, setQueuedPrompts] = useState<IQueuedPrompt[]>(() => (tabId ? getQueuedPrompts(tabId) : []));
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputId = useId();
  const attachmentsRef = useRef<IAttachment[]>([]);
  const valueRef = useRef(value);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    if (!tabId) {
      setQueuedPrompts([]);
      return;
    }
    setQueuedPrompts(getQueuedPrompts(tabId));
    return subscribePromptQueue(tabId, () => {
      setQueuedPrompts(getQueuedPrompts(tabId));
    });
  }, [tabId]);

  const {
    isSupported: isSpeechSupported,
    isListening,
    interimText,
    toggle: toggleSpeech,
    stop: stopSpeech,
  } = useSpeechInput({
    onTranscript: (spoken) => {
      const current = valueRef.current;
      const next = current && !/\s$/.test(current) ? `${current} ${spoken}` : `${current}${spoken}`;
      setValue(next);
    },
    onError: (code) => {
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        toast.error('Microphone permission denied');
      }
    },
  });

  useEffect(() => {
    if (!visible && isListening) {
      stopSpeech();
    }
  }, [visible, isListening, stopSpeech]);

  useEffect(() => {
    attachmentsRef.current = attachments;
  }, [attachments]);

  useEffect(() => {
    return () => {
      attachmentsRef.current.forEach((a) => URL.revokeObjectURL(a.thumbnail));
    };
  }, []);

  useEffect(() => {
    if (!visible) {
      setAttachments((prev) => {
        prev.forEach((a) => URL.revokeObjectURL(a.thumbnail));
        return [];
      });
    }
  }, [visible]);

  useEffect(() => {
    focusInputRef.current = focusInput;
    setInputValueRef.current = setValue;
    return () => {
      focusInputRef.current = undefined;
      setInputValueRef.current = undefined;
    };
  }, [focusInput, focusInputRef, setValue, setInputValueRef]);

  useEffect(() => {
    if (!visible) {
      setValue('');
    }
  }, [visible, setValue]);


  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    if (!value) return;
    const maxHeight = LINE_HEIGHT * maxRows + PADDING_Y;
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
  }, [textareaRef, maxRows, value]);

  useEffect(() => {
    adjustHeight();
  }, [value, adjustHeight]);

  const deliverPayload = useCallback(async (text: string, attachmentPaths: string[]) => {
    const trimmed = text.trim();
    const hasText = trimmed.length > 0;
    const isSlash = trimmed.startsWith('/');

    if (hasText && !isSlash) {
      addHistory(trimmed);
    }
    onSend?.();
    if (agentSessionId) registerPushTarget(agentSessionId);

    if (attachmentPaths.length === 0) {
      if (hasText) {
        if (!isSlash) onOptimisticSend?.(text);
        sendStdin(`\x1b[200~${text}\x1b[201~`);
        setTimeout(() => sendStdin('\r'), submitDelayMs);
      }
      return;
    }

    setIsDispatching(true);
    const pendingId = onAddPendingMessage?.(
      t('attachingImages', { count: attachmentPaths.length }),
      { autoHide: false, attachmentPlaceholder: true },
    );

    const fetchPane = sessionName
      ? async () => {
          const r = await fetch(`/api/tmux/capture?session=${encodeURIComponent(sessionName)}`);
          if (!r.ok) throw new Error(`capture ${r.status}`);
          const d = (await r.json()) as { content?: string };
          return d.content ?? '';
        }
      : null;

    try {
      const shouldConfirmImageRefs = !isExternalAgent && fetchPane !== null;
      let baselineRefs = 0;
      if (shouldConfirmImageRefs) {
        try {
          baselineRefs = countImageRefs(await fetchPane());
        } catch {
          /* ignore */
        }
      }

      let allConfirmed = true;
      for (const attPath of attachmentPaths) {
        sendStdin(`\x1b[200~${escapePathForPrompt(attPath)}\x1b[201~`);
        if (!shouldConfirmImageRefs) {
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }
        const result = await waitForImageAttachments({
          capture: fetchPane,
          expectedNewRefs: 1,
          baselineRefs,
          timeoutMs: ATTACHMENT_CONFIRM_TIMEOUT_MS,
          pollIntervalMs: ATTACHMENT_POLL_INTERVAL_MS,
        });
        baselineRefs = result.finalCount;
        if (!result.confirmed) {
          allConfirmed = false;
          break;
        }
      }

      if (!allConfirmed) {
        toast.error(t('attachmentNotConfirmed'));
        if (pendingId) onRemovePendingMessage?.(pendingId);
        return;
      }

      if (hasText) {
        const payload = ` ${text}`;
        sendStdin(`\x1b[200~${payload}\x1b[201~`);
        setTimeout(() => sendStdin('\r'), submitDelayMs);
      } else {
        sendStdin('\r');
      }
    } catch (err) {
      if (pendingId) onRemovePendingMessage?.(pendingId);
      throw err;
    } finally {
      setIsDispatching(false);
    }
  }, [addHistory, agentSessionId, isExternalAgent, onAddPendingMessage, onOptimisticSend, onRemovePendingMessage, onSend, sendStdin, sessionName, submitDelayMs, t]);

  useEffect(() => {
    if (!tabId || queuedPrompts.length === 0) return;
    if (!canDrainQueuedPrompt(cliState, terminalWsConnected, isDispatching)) return;

    const timer = setTimeout(() => {
      const next = dequeuePrompt(tabId);
      if (!next) return;
      void deliverPayload(next.text, next.attachmentPaths);
    }, 450);

    return () => clearTimeout(timer);
  }, [tabId, queuedPrompts.length, cliState, terminalWsConnected, isDispatching, deliverPayload]);

  const handleSendQueuedNow = useCallback((promptId: string) => {
    if (!tabId || !terminalWsConnected || isDispatching) return;
    const item = getQueuedPrompts(tabId).find((entry) => entry.id === promptId);
    if (!item) return;
    removeQueuedPrompt(tabId, promptId);
    void deliverPayload(item.text, item.attachmentPaths);
  }, [tabId, terminalWsConnected, isDispatching, deliverPayload]);

  const canQueueWhileBusy = Boolean(tabId) && terminalWsConnected && shouldQueuePrompt(cliState);

  const dispatch = useCallback(async () => {
    if (isDispatching) return;
    const trimmed = value.trim();
    const hasText = trimmed.length > 0;
    const hasAttach = attachments.length > 0;
    if (!hasText && !hasAttach) return;

    if (!canSend) {
      if (canQueueWhileBusy && tabId) {
        const attachmentPaths = attachments.map((a) => a.path);
        const queued = enqueuePrompt(tabId, { text: value, attachmentPaths });
        if (queued) {
          attachments.forEach((a) => URL.revokeObjectURL(a.thumbnail));
          setAttachments([]);
          setValue('');
          clearInputDraft(tabId);
          toast.success('Queued — will run when agent finishes');
        }
      }
      return;
    }

    if (!hasAttach) {
      onSend?.();
      if (agentSessionId) registerPushTarget(agentSessionId);
      send();
      return;
    }

    const attachmentPaths = attachments.map((a) => a.path);
    const text = value;

    attachments.forEach((a) => URL.revokeObjectURL(a.thumbnail));
    setAttachments([]);
    setValue('');
    if (tabId) clearInputDraft(tabId);

    await deliverPayload(text, attachmentPaths);
  }, [canSend, canQueueWhileBusy, isDispatching, value, attachments, send, setValue, onSend, agentSessionId, tabId, deliverPayload]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      textareaRef.current?.blur();
      focusTerminal();
      return;
    }

    if (e.key === 'Enter' && !isMobileDevice) {
      if (e.shiftKey) return;
      e.preventDefault();
      dispatch();
      return;
    }
  };

  const handleSendClick = () => {
    dispatch();
    if (isMobileDevice) {
      textareaRef.current?.blur();
    } else {
      textareaRef.current?.focus();
    }
  };

  const handleInterruptClick = () => {
    setInterruptDialogOpen(true);
  };

  const handleInterruptConfirm = () => {
    interrupt();
  };

  const handleFocusIn = () => setIsFocused(true);
  const handleFocusOut = () => setIsFocused(false);

  const handleHistorySelect = useCallback(
    (message: string) => {
      setValue(message);
    },
    [setValue],
  );

  const handleHistoryClose = useCallback(() => {
    setTimeout(() => textareaRef.current?.focus(), 0);
  }, [textareaRef]);

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => {
      const removed = prev.find((a) => a.id === id);
      if (removed) URL.revokeObjectURL(removed.thumbnail);
      return prev.filter((a) => a.id !== id);
    });
  }, []);

  const insertAtCursor = useCallback((text: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const current = textarea.value;
    const focused = typeof document !== 'undefined' && document.activeElement === textarea;
    const start = focused ? textarea.selectionStart ?? current.length : current.length;
    const end = focused ? textarea.selectionEnd ?? current.length : current.length;
    const before = current.slice(0, start);
    const after = current.slice(end);
    const prefix = before.length > 0 && !/\s$/.test(before) ? ' ' : '';
    const suffix = after.length === 0 || !/^\s/.test(after) ? ' ' : '';
    const inserted = `${prefix}${text}${suffix}`;
    const next = `${before}${inserted}${after}`;
    setValue(next);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      const pos = before.length + inserted.length;
      el.setSelectionRange(pos, pos);
      el.focus();
    });
  }, [setValue, textareaRef]);

  const uploadImagesAsChips = useCallback(async (images: File[]): Promise<void> => {
    if (images.length === 0) return;
    const remainingSlots = Math.max(0, MAX_ATTACHMENTS - attachmentsRef.current.length);
    if (remainingSlots === 0) {
      toast.error(t('attachmentLimitReached', { max: MAX_ATTACHMENTS }));
      return;
    }
    const accepted = images.slice(0, remainingSlots);
    if (accepted.length < images.length) {
      toast.warning(t('attachmentLimitReached', { max: MAX_ATTACHMENTS }));
    }
    const results = await Promise.all(
      accepted.map(async (file) => ({ file, result: await uploadImage(file, { wsId, tabId }) })),
    );
    const next: IAttachment[] = results.map(({ file, result }) => ({
      id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      path: result.path,
      filename: result.filename || file.name || 'image',
      thumbnail: URL.createObjectURL(result.file ?? file),
    }));
    setAttachments((prev) => [...prev, ...next]);
  }, [wsId, tabId, t]);

  const uploadFilesAsPaths = useCallback(async (files: File[]): Promise<void> => {
    if (files.length === 0) return;
    const results = await Promise.all(files.map((file) => uploadFile(file, { wsId, tabId })));
    const text = results.map((r) => r.path).join(' ');
    if (text.length > 0) insertAtCursor(text);
  }, [wsId, tabId, insertAtCursor]);

  const uploadAndAttach = useCallback(async (files: File[]): Promise<boolean> => {
    if (files.length === 0) return false;
    const images = files.filter(isImageFile);
    const others = files.filter((f) => !isImageFile(f));
    if (images.length === 0 && others.length === 0) return false;
    setIsUploading(true);
    try {
      await Promise.all([uploadImagesAsChips(images), uploadFilesAsPaths(others)]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
    }
    return true;
  }, [uploadImagesAsChips, uploadFilesAsPaths]);

  useEffect(() => {
    if (!attachFilesRef) return;
    attachFilesRef.current = uploadAndAttach;
    return () => {
      if (attachFilesRef.current === uploadAndAttach) attachFilesRef.current = undefined;
    };
  }, [attachFilesRef, uploadAndAttach]);

  const handleFileInputChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (selected.length === 0) return;
    await uploadAndAttach(selected);
  }, [uploadAndAttach]);

  const handlePaste = useCallback(async (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.files;
    if (!items || items.length === 0) return;
    const files = Array.from(items);
    if (files.length === 0) return;
    e.preventDefault();
    await uploadAndAttach(files);
  }, [uploadAndAttach]);

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDraggingOver) setIsDraggingOver(true);
  }, [isDraggingOver]);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDraggingOver(false);
  }, []);

  const handleDrop = useCallback(async (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.files || e.dataTransfer.files.length === 0) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    await uploadAndAttach(Array.from(e.dataTransfer.files));
  }, [uploadAndAttach]);

  const isDisabled = mode === 'disabled';
  const hasValue = value.trim().length > 0;
  const hasAttachments = attachments.length > 0;
  const canDispatch = (canSend || canQueueWhileBusy) && (hasValue || hasAttachments) && !isDispatching;
  const isQueueMode = canQueueWhileBusy && !canSend;

  return (
    <>
      <div
        className={cn(
          'relative grid',
          visible ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div
          className={cn(
            'pointer-events-none absolute bottom-full left-0 right-0 transition-opacity duration-300',
            isDisabled && visible ? 'opacity-100' : 'opacity-0',
          )}
          aria-hidden={!isDisabled || !visible}
        >
          <div className="mx-auto w-full max-w-content px-3 pb-1">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center px-2 text-[11px] text-muted-foreground/70">
              <Loader2 size={10} className="mr-1.5 justify-self-end animate-spin" />
              <span>{t('connecting')}</span>
              <span />
            </div>
          </div>
        </div>
        <div className="overflow-hidden">
          <div className="mx-auto w-full max-w-content px-3 pt-0 pb-0 animate-in fade-in duration-150">
          <div
            ref={containerRef}
            className={cn(
              'relative z-10 flex flex-col gap-2 rounded-xl border px-3.5 py-2.5 shadow-sm transition-all duration-150',
              isFocused
                ? cn('bg-background/95 shadow-md', PROVIDER_FOCUS_STYLES[provider])
                : 'border-border/80 bg-card/75 hover:border-border',
              isDraggingOver && 'border-ring bg-accent/40 ring-2 ring-ring/20',
            )}
            onFocusCapture={handleFocusIn}
            onBlurCapture={handleFocusOut}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {queuedPrompts.length > 0 && tabId && (
              <div className="flex flex-col gap-1 border-b border-border/60 pb-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Clock size={11} className="text-ui-amber" />
                  <span>{queuedPrompts.length} queued</span>
                </div>
                <div className="flex max-h-24 flex-col gap-1 overflow-y-auto">
                  {queuedPrompts.map((q) => (
                    <div
                      key={q.id}
                      className="flex items-center gap-1.5 rounded bg-muted/60 px-2 py-1 text-xs text-foreground"
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {q.text.trim() || `[${q.attachmentPaths.length} attachment${q.attachmentPaths.length > 1 ? 's' : ''}]`}
                      </span>
                      {q.text.trim() && q.attachmentPaths.length > 0 && (
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                          +{q.attachmentPaths.length}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSendQueuedNow(q.id)}
                        disabled={!terminalWsConnected || isDispatching}
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40"
                        title="Send now"
                        aria-label="Send queued message now"
                      >
                        <Play size={10} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeQueuedPrompt(tabId, q.id)}
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
                        title={tc('delete')}
                        aria-label="Remove queued message"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {hasAttachments && (
              <div className="flex flex-wrap gap-2">
                {attachments.map((a) => (
                  <div
                    key={a.id}
                    className="group relative h-14 w-14 overflow-hidden rounded-md border border-border bg-background"
                    title={a.filename}
                  >
                    <img src={a.thumbnail} alt={a.filename} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeAttachment(a.id)}
                      className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-foreground/70 text-background opacity-100 transition-opacity hover:bg-foreground sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
                      aria-label={tc('delete')}
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-end gap-2">
            <div className="flex items-end">
              <MessageHistoryPicker
                entries={entries}
                isLoading={isLoading}
                isError={isError}
                disabled={isDisabled}
                onFetch={fetchHistory}
                onSelect={handleHistorySelect}
                onDelete={deleteHistory}
                onClose={handleHistoryClose}
              />

              <label
                htmlFor={fileInputId}
                aria-disabled={isDisabled || isUploading}
                aria-label={t('attachAriaLabel')}
                title={t('attachAriaLabel')}
                className={cn(
                  'inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
                  (isDisabled || isUploading) && 'pointer-events-none opacity-50',
                )}
              >
                <input
                  id={fileInputId}
                  type="file"
                  multiple
                  disabled={isDisabled || isUploading}
                  className="sr-only"
                  onChange={handleFileInputChange}
                />
                {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Paperclip size={14} />}
              </label>

              {isSpeechSupported && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={toggleSpeech}
                  disabled={isDisabled}
                  className={cn(
                    'h-7 w-7 shrink-0 p-0 text-muted-foreground hover:text-foreground',
                    isListening && 'animate-pulse bg-ui-red/10 text-ui-red hover:text-ui-red',
                  )}
                  title={isListening ? 'Stop voice dictation' : 'Voice dictation'}
                  aria-label={isListening ? 'Stop voice dictation' : 'Voice dictation'}
                  aria-pressed={isListening}
                >
                  {isListening ? <MicOff size={14} /> : <Mic size={14} />}
                </Button>
              )}
            </div>

            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder={isListening && interimText ? `${interimText}…` : isQueueMode ? 'Type follow-up to queue…' : t('inputPlaceholder')}
              aria-label={isExternalAgent
                ? (provider === 'agy' ? 'Send message to Gemini' : provider === 'pi' ? 'Send message to Pi' : t('codexInputAriaLabel'))
                : t('inputAriaLabel')}
              className="flex-1 resize-none bg-transparent py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              rows={1}
              style={{
                lineHeight: `${LINE_HEIGHT}px`,
                maxHeight: `${LINE_HEIGHT * maxRows + PADDING_Y}px`,
                overflowY: 'auto',
              }}
            />

            {mode === 'interrupt' && !hasValue && !hasAttachments && !isDispatching ? (
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  'h-7 w-7 shrink-0 p-0 text-ui-red hover:text-ui-red/80',
                  !canSend && 'opacity-30',
                )}
                onClick={handleInterruptClick}
                disabled={!canSend}
                aria-label={t('interruptAriaLabel')}
              >
                <Square size={14} fill="currentColor" />
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  'h-7 w-7 shrink-0 p-0 text-muted-foreground hover:text-foreground',
                  canDispatch && (isQueueMode ? 'text-ui-amber hover:text-ui-amber/80' : isExternalAgent ? 'text-foreground' : 'text-claude-active'),
                  !canDispatch && 'opacity-30',
                )}
                onClick={handleSendClick}
                disabled={!canDispatch}
                title={isQueueMode ? 'Queue message (runs when ready)' : undefined}
                aria-label={isQueueMode ? 'Queue message' : t('sendAriaLabel')}
              >
                {isDispatching ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : isDisabled ? (
                  <Ban size={14} />
                ) : isQueueMode ? (
                  <Clock size={15} />
                ) : (
                  <SendHorizontal size={16} />
                )}
              </Button>
            )}
            </div>
          </div>
          </div>
        </div>
      </div>

      <InterruptDialog
        open={interruptDialogOpen}
        onOpenChange={setInterruptDialogOpen}
        onConfirm={handleInterruptConfirm}
      />
    </>
  );
};

export default WebInputBar;
