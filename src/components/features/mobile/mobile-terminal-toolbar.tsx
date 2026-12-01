import { useState, useCallback, useRef, useEffect, useId, type ChangeEvent } from 'react';
import { Loader2, Mic, MicOff, Paperclip, SendHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import useSpeechInput from '@/hooks/use-speech-input';
import { CTRL_TOGGLE, SHIFT_TOGGLE, TERMINAL_KEYS, toCtrlChar, type IKeyDef } from '@/lib/terminal-keys';
import { sendTerminalText } from '@/lib/terminal-input';
import { isImageFile, uploadImage } from '@/lib/upload-image-client';
import { uploadFile } from '@/lib/upload-file-client';
import TerminalPasteButton from '@/components/features/workspace/terminal-paste-button';

const escapeShellPath = (filePath: string): string =>
  filePath.replace(/[ \t\\'"(){}[\]!#$&;`|*?<>~^%]/g, '\\$&');

interface IMobileTerminalToolbarProps {
  sendStdin: (data: string) => void;
  terminalConnected: boolean;
  wsId?: string;
  tabId?: string;
}

const LINE_HEIGHT = 20;
const PADDING_Y = 16;
const MAX_ROWS = 3;
const NERD_FONT_STYLE = { fontFamily: 'MesloLGLDZ, monospace' } as const;

const KEYS = TERMINAL_KEYS;

const MobileTerminalToolbar = ({ sendStdin, terminalConnected, wsId, tabId }: IMobileTerminalToolbarProps) => {
  const t = useTranslations('mobile');
  const tt = useTranslations('terminal');
  const fileInputId = useId();
  const [value, setValue] = useState('');
  const [ctrlActive, setCtrlActive] = useState(false);
  const [shiftActive, setShiftActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    isSupported: isSpeechSupported,
    isListening,
    interimText,
    toggle: toggleSpeech,
  } = useSpeechInput({
    onTranscript: (spoken) => {
      setValue((prev) => (prev && !/\s$/.test(prev) ? `${prev} ${spoken}` : `${prev}${spoken}`));
    },
    onError: (code) => {
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        toast.error('Microphone permission denied');
      }
    },
  });

  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    const maxHeight = LINE_HEIGHT * MAX_ROWS + PADDING_Y;
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
  }, []);

  useEffect(() => {
    adjustHeight();
  }, [value, adjustHeight]);

  const handleSend = useCallback(() => {
    if (!terminalConnected) return;
    if (value) {
      sendTerminalText(sendStdin, value);
      setValue('');
      return;
    }
    sendStdin('\r');
  }, [value, sendStdin, terminalConnected]);

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      if (ctrlActive && newValue.length === value.length + 1) {
        const ctrl = toCtrlChar(newValue[newValue.length - 1]);
        if (ctrl) {
          sendStdin(ctrl);
          setCtrlActive(false);
          return;
        }
      }
      if (shiftActive && newValue.length === value.length + 1) {
        const typed = newValue[newValue.length - 1];
        const upper = typed.toUpperCase();
        if (upper !== typed) {
          setValue(value + upper);
          setShiftActive(false);
          return;
        }
      }
      setValue(newValue);
    },
    [ctrlActive, shiftActive, value, sendStdin],
  );

  const handleKeyButton = useCallback(
    (key: IKeyDef) => {
      if (key.value === CTRL_TOGGLE) {
        setCtrlActive((prev) => !prev);
        return;
      }
      if (key.value === SHIFT_TOGGLE) {
        setShiftActive((prev) => !prev);
        return;
      }
      sendStdin(key.value);
      if (ctrlActive) setCtrlActive(false);
      if (shiftActive) setShiftActive(false);
    },
    [ctrlActive, shiftActive, sendStdin],
  );

  const handleFileInputChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const selected = Array.from(e.target.files ?? []);
      e.target.value = '';
      if (selected.length === 0 || !terminalConnected) return;

      setIsUploading(true);
      try {
        const uploaded = await Promise.all(
          selected.map((file) =>
            isImageFile(file)
              ? uploadImage(file, { wsId, tabId })
              : uploadFile(file, { wsId, tabId }),
          ),
        );
        const paths = uploaded.map((item) => escapeShellPath(item.path));
        if (paths.length > 0) {
          sendStdin(`\x1b[200~${paths.join(' ')}\x1b[201~`);
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Upload failed');
      } finally {
        setIsUploading(false);
      }
    },
    [sendStdin, tabId, terminalConnected, wsId],
  );

  return (
    <div className="shrink-0 border-t border-border bg-background">
      <div className="flex items-end gap-2 px-3 py-2">
        <label
          htmlFor={fileInputId}
          aria-disabled={!terminalConnected || isUploading}
          aria-label={tt('attachAriaLabel')}
          title={tt('attachAriaLabel')}
          className={cn(
            'inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
            (!terminalConnected || isUploading) && 'pointer-events-none opacity-50',
          )}
        >
          <input
            id={fileInputId}
            type="file"
            multiple
            disabled={!terminalConnected || isUploading}
            className="sr-only"
            onChange={handleFileInputChange}
          />
          {isUploading ? <Loader2 size={16} className="animate-spin" /> : <Paperclip size={16} />}
        </label>
        {isSpeechSupported && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleSpeech}
            disabled={!terminalConnected}
            className={cn(
              'h-8 w-8 shrink-0 p-0 text-muted-foreground hover:text-foreground',
              isListening && 'animate-pulse bg-ui-red/10 text-ui-red hover:text-ui-red',
            )}
            title={isListening ? 'Stop voice dictation' : 'Voice dictation'}
            aria-label={isListening ? 'Stop voice dictation' : 'Voice dictation'}
            aria-pressed={isListening}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </Button>
        )}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          placeholder={
            isListening && interimText
              ? `${interimText}…`
              : ctrlActive
                ? 'Ctrl + ...'
                : shiftActive
                  ? 'Shift + ...'
                  : t('commandPlaceholder')
          }
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          rows={1}
          className={cn(
            'flex-1 resize-none rounded-md border px-3 py-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground',
            ctrlActive || shiftActive
              ? 'border-claude-active bg-claude-active/10'
              : 'border-border bg-black/5 focus:border-ring dark:bg-white/5',
          )}
          style={{
            lineHeight: `${LINE_HEIGHT}px`,
            maxHeight: `${LINE_HEIGHT * MAX_ROWS + PADDING_Y}px`,
            overflowY: 'auto',
          }}
        />
        <TerminalPasteButton sendStdin={sendStdin} disabled={!terminalConnected} />
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'h-8 w-8 shrink-0 p-0 text-muted-foreground hover:text-foreground',
            value.trim() && 'text-claude-active',
          )}
          onClick={handleSend}
          aria-label={t('send')}
        >
          <SendHorizontal size={16} />
        </Button>
      </div>

      <div
        className="flex items-center gap-1 overflow-x-auto px-3 pb-2"
        style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
      >
        {KEYS.map((key) => (
          <button
            key={key.label}
            className={cn(
              'shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
              (key.value === CTRL_TOGGLE && ctrlActive) || (key.value === SHIFT_TOGGLE && shiftActive)
                ? 'border-claude-active bg-claude-active/20 text-claude-active'
                : 'border-border bg-muted/50 text-muted-foreground active:bg-muted',
            )}
            onClick={() => handleKeyButton(key)}
          >
            <span
              className={cn('inline-block', key.rotate && 'rotate-90')}
              style={key.nerd ? NERD_FONT_STYLE : undefined}
            >
              {key.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MobileTerminalToolbar;
