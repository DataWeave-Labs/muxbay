import { useCallback, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ClipboardPaste, Copy, Eraser, FileText, TextSelect } from 'lucide-react';
import { toast } from 'sonner';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { copyToClipboard } from '@/lib/clipboard';
import { isMac } from '@/lib/keyboard-shortcuts';

interface ITerminalContextMenuProps {
  children: React.ReactNode;
  sessionName?: string | null;
  disabled?: boolean;
  getSelection: () => string;
  getLastOsc52Text: () => string;
  onPaste: () => void;
  onSelectAll: () => void;
  onClear: () => void;
  onOpenCopyDrawer: () => void;
  onFocusTerminal: () => void;
}

const TerminalContextMenu = ({
  children,
  sessionName,
  disabled = false,
  getSelection,
  getLastOsc52Text,
  onPaste,
  onSelectAll,
  onClear,
  onOpenCopyDrawer,
  onFocusTerminal,
}: ITerminalContextMenuProps) => {
  const t = useTranslations('terminal');
  const [snapshot, setSnapshot] = useState({ liveSelection: '', osc52Text: '' });
  const suppressFocusRestoreRef = useRef(false);

  const captureSnapshot = useCallback(() => {
    setSnapshot({
      liveSelection: getSelection(),
      osc52Text: getLastOsc52Text(),
    });
  }, [getLastOsc52Text, getSelection]);

  const copyCandidate = snapshot.liveSelection || snapshot.osc52Text;
  const usingOsc52Fallback = !snapshot.liveSelection && Boolean(snapshot.osc52Text);

  const handleCopy = useCallback(async () => {
    if (!copyCandidate) return;
    const ok = await copyToClipboard(copyCandidate);
    if (ok) {
      toast.success(t('copyPaneSuccess'), { duration: 1500 });
    } else {
      toast.error(t('copyPaneCopyFailed'));
    }
  }, [copyCandidate, t]);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        captureSnapshot();
        return;
      }
      if (suppressFocusRestoreRef.current) {
        suppressFocusRestoreRef.current = false;
        return;
      }
      requestAnimationFrame(() => onFocusTerminal());
    },
    [captureSnapshot, onFocusTerminal],
  );

  return (
    <ContextMenu onOpenChange={handleOpenChange}>
      <ContextMenuTrigger className="flex min-h-0 flex-1 flex-col select-auto">
        <div
          className="flex min-h-0 flex-1 flex-col"
          onMouseDownCapture={(e) => {
            // Prevent right-click from reaching tmux mouse mode or clearing xterm's selection.
            if (e.button === 2 && !e.shiftKey) {
              e.stopPropagation();
            }
          }}
          onContextMenu={(e) => {
            if (e.shiftKey) {
              // Let Shift+Right-Click pass through to the native browser context menu.
              e.stopPropagation();
              return;
            }
            captureSnapshot();
          }}
        >
          {children}
        </div>
      </ContextMenuTrigger>

      <ContextMenuContent className="min-w-52">
        <ContextMenuItem
          disabled={!copyCandidate}
          onClick={() => void handleCopy()}
        >
          <Copy />
          <span>{usingOsc52Fallback ? t('contextCopyLastSelection') : t('contextCopy')}</span>
          <ContextMenuShortcut>{isMac ? '⌘C' : 'Ctrl+Shift+C'}</ContextMenuShortcut>
        </ContextMenuItem>

        <ContextMenuItem
          disabled={disabled}
          onClick={() => {
            suppressFocusRestoreRef.current = true;
            onPaste();
          }}
        >
          <ClipboardPaste />
          <span>{t('contextPaste')}</span>
          <ContextMenuShortcut>{isMac ? '⌘V' : 'Ctrl+Shift+V'}</ContextMenuShortcut>
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem onClick={onSelectAll}>
          <TextSelect />
          <span>{t('contextSelectAll')}</span>
        </ContextMenuItem>

        {sessionName && (
          <ContextMenuItem
            onClick={() => {
              suppressFocusRestoreRef.current = true;
              onOpenCopyDrawer();
            }}
          >
            <FileText />
            <span>{t('contextCopyOutput')}</span>
          </ContextMenuItem>
        )}

        <ContextMenuSeparator />

        <ContextMenuItem onClick={onClear}>
          <Eraser />
          <span>{t('contextClear')}</span>
          <ContextMenuShortcut>{isMac ? '⌘K' : 'Ctrl+K'}</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};

export default TerminalContextMenu;
