import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  CTRL_TOGGLE,
  SHIFT_TOGGLE,
  TERMINAL_KEYS,
  resolveTerminalKeyValue,
  type IKeyDef,
} from '@/lib/terminal-keys';
import TerminalPasteButton from '@/components/features/workspace/terminal-paste-button';

const NERD_FONT_STYLE = { fontFamily: 'MesloLGLDZ, monospace' } as const;
const SCROLL_EPSILON_PX = 4;
const SCROLL_STEP_PX = 160;

interface ITerminalKeyBarProps {
  sendStdin: (data: string) => void;
  ctrlActive: boolean;
  shiftActive: boolean;
  setCtrlActive: (active: boolean) => void;
  setShiftActive: (active: boolean) => void;
  terminalConnected: boolean;
  showPasteButton?: boolean;
  borderTop?: boolean;
}

const TerminalKeyBar = ({
  sendStdin,
  ctrlActive,
  shiftActive,
  setCtrlActive,
  setShiftActive,
  terminalConnected,
  showPasteButton = true,
  borderTop = true,
}: ITerminalKeyBarProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > SCROLL_EPSILON_PX);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - SCROLL_EPSILON_PX);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const rafId = requestAnimationFrame(updateScrollState);
    const observer = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => updateScrollState())
      : null;
    observer?.observe(el);
    window.addEventListener('resize', updateScrollState);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState]);

  const scrollByDirection = useCallback((delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  }, []);

  const handleKey = (key: IKeyDef) => {
    if (key.value === CTRL_TOGGLE) {
      setCtrlActive(!ctrlActive);
      return;
    }
    if (key.value === SHIFT_TOGGLE) {
      setShiftActive(!shiftActive);
      return;
    }
    sendStdin(resolveTerminalKeyValue(key, { ctrlActive, shiftActive }));
    if (ctrlActive) setCtrlActive(false);
    if (shiftActive) setShiftActive(false);
  };

  return (
    <div
      className={cn(
        'relative shrink-0 bg-background',
        borderTop && 'border-t border-border',
      )}
    >
      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        className={cn(
          'flex items-center gap-1 overflow-x-auto px-3',
          borderTop ? 'py-2' : 'pb-2',
          canScrollLeft && 'pl-7',
          canScrollRight && 'pr-7',
        )}
        style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
      >
        {showPasteButton && (
          <TerminalPasteButton sendStdin={sendStdin} disabled={!terminalConnected} compact />
        )}
        {TERMINAL_KEYS.map((key) => (
          <button
            key={key.label}
            type="button"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => handleKey(key)}
            className={cn(
              'shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
              (key.value === CTRL_TOGGLE && ctrlActive) || (key.value === SHIFT_TOGGLE && shiftActive)
                ? 'border-claude-active bg-claude-active/20 text-claude-active'
                : 'border-border bg-muted/50 text-muted-foreground active:bg-muted',
            )}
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

      {canScrollLeft && (
        <div
          className={cn(
            'pointer-events-none absolute inset-y-0 left-0 flex items-center bg-gradient-to-r from-background via-background/90 to-transparent pl-1 pr-3',
            !borderTop && 'pb-2',
          )}
        >
          <button
            type="button"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => scrollByDirection(-SCROLL_STEP_PX)}
            aria-label="Scroll keys left"
            className="pointer-events-auto inline-flex h-6 w-5 items-center justify-center rounded text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {canScrollRight && (
        <div
          className={cn(
            'pointer-events-none absolute inset-y-0 right-0 flex items-center bg-gradient-to-l from-background via-background/90 to-transparent pl-3 pr-1',
            !borderTop && 'pb-2',
          )}
        >
          <button
            type="button"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => scrollByDirection(SCROLL_STEP_PX)}
            aria-label="Scroll keys right"
            className="pointer-events-auto inline-flex h-6 w-5 items-center justify-center rounded text-muted-foreground hover:text-foreground"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default TerminalKeyBar;
