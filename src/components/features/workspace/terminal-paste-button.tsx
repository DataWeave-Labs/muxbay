import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ClipboardPaste, SendHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import useIsMobileDevice from '@/hooks/use-is-mobile-device';
import { isClipboardReadSupported, readFromClipboard } from '@/lib/clipboard';
import { isMac } from '@/lib/keyboard-shortcuts';
import { cn } from '@/lib/utils';
import { pasteTerminalText, sendTerminalText } from '@/lib/terminal-input';

interface ITerminalPasteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sendStdin: (data: string) => void;
  disabled?: boolean;
  onAfterClose?: () => void;
}

export const TerminalPasteDialog = ({
  open,
  onOpenChange,
  sendStdin,
  disabled = false,
  onAfterClose,
}: ITerminalPasteDialogProps) => {
  const t = useTranslations('terminal');
  const isTouchDevice = useIsMobileDevice();
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const showHttpHint =
    typeof window !== 'undefined' && !isClipboardReadSupported();

  const handleClose = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setValue('');
        onOpenChange(false);
        requestAnimationFrame(() => onAfterClose?.());
      } else {
        onOpenChange(true);
      }
    },
    [onAfterClose, onOpenChange],
  );

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => textareaRef.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const handlePasteOnly = useCallback(() => {
    if (disabled || !pasteTerminalText(sendStdin, value)) return;
    handleClose(false);
  }, [disabled, handleClose, sendStdin, value]);

  const handlePasteAndSend = useCallback(() => {
    if (disabled || !sendTerminalText(sendStdin, value)) return;
    handleClose(false);
  }, [disabled, handleClose, sendStdin, value]);

  const shortcutLabel = isMac ? '⌘V' : 'Ctrl+V';

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('pasteDialogTitle')}</DialogTitle>
          <DialogDescription>
            {isTouchDevice
              ? t('pasteDialogDescriptionTouch')
              : t('pasteDialogDescriptionDesktop', { shortcut: shortcutLabel })}
            {showHttpHint ? ` ${t('pasteDialogHttpHint')}` : ''}
          </DialogDescription>
        </DialogHeader>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
              event.preventDefault();
              handlePasteOnly();
            }
          }}
          placeholder={
            isTouchDevice
              ? t('pasteDialogPlaceholderTouch')
              : t('pasteDialogPlaceholderDesktop', { shortcut: shortcutLabel })
          }
          aria-label="Text to paste"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          rows={6}
          className="min-h-28 w-full resize-y rounded-md border border-border bg-background px-3 py-2 font-mono text-xs text-foreground outline-none focus:border-ring"
        />
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handlePasteOnly}
            disabled={!value || disabled}
          >
            <ClipboardPaste />
            {t('pasteDialogPaste')}
          </Button>
          <Button
            type="button"
            onClick={handlePasteAndSend}
            disabled={!value || disabled}
          >
            <SendHorizontal />
            {t('pasteDialogPasteAndSend')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface ITerminalPasteButtonProps {
  sendStdin: (data: string) => void;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

const TerminalPasteButton = ({
  sendStdin,
  disabled = false,
  compact = false,
  className,
}: ITerminalPasteButtonProps) => {
  const [open, setOpen] = useState(false);

  const handlePaste = useCallback(async () => {
    if (disabled) return;
    const clipboardText = await readFromClipboard();
    if (clipboardText && pasteTerminalText(sendStdin, clipboardText)) {
      return;
    }
    setOpen(true);
  }, [disabled, sendStdin]);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size={compact ? 'sm' : 'icon'}
        className={cn(
          compact
            ? 'h-auto shrink-0 rounded-md border border-border bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground active:bg-muted'
            : 'h-8 w-8 shrink-0 p-0 text-muted-foreground hover:text-foreground',
          className,
        )}
        onClick={handlePaste}
        disabled={disabled}
        aria-label="Paste into terminal"
        title="Paste into terminal"
      >
        <ClipboardPaste size={compact ? 13 : 16} />
        {compact && <span>Paste</span>}
      </Button>

      <TerminalPasteDialog
        open={open}
        onOpenChange={setOpen}
        sendStdin={sendStdin}
        disabled={disabled}
      />
    </>
  );
};

export default TerminalPasteButton;
