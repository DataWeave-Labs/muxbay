import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { copyToClipboard } from '@/lib/clipboard';
import { cn } from '@/lib/utils';

type TCopyState = 'idle' | 'copied' | 'failed';

let lastLiveMessage = '';

interface ICopyButtonProps {
  text?: string;
  getText?: () => string;
  label: string;
  copiedLabel?: string;
  failedLabel?: string;
  revealOnHoverClass?: string;
  className?: string;
  iconSize?: number;
}

const CopyButton = ({
  text,
  getText,
  label,
  copiedLabel = 'Copied',
  failedLabel = 'Copy failed',
  revealOnHoverClass,
  className,
  iconSize = 13,
}: ICopyButtonProps) => {
  const [state, setState] = useState<TCopyState>('idle');
  const [liveMessage, setLiveMessage] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const announce = useCallback((baseMessage: string) => {
    const nextMessage = baseMessage === lastLiveMessage ? `${baseMessage}\u00A0` : baseMessage;
    lastLiveMessage = nextMessage;
    setLiveMessage(nextMessage);
  }, []);

  const handleClick = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const value = (getText ? getText() : text) ?? '';
      if (!value) return;

      const ok = await copyToClipboard(value);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      setState(ok ? 'copied' : 'failed');
      announce(ok ? copiedLabel : failedLabel);

      timerRef.current = window.setTimeout(() => {
        setState('idle');
        setLiveMessage('');
        timerRef.current = null;
      }, 2000);
    },
    [announce, copiedLabel, failedLabel, getText, text],
  );

  return (
    <span className={cn('inline-flex items-center', className)}>
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={label}
        data-copied={state === 'copied' ? '' : undefined}
        data-failed={state === 'failed' ? '' : undefined}
        className={cn(
          'inline-flex min-h-6 min-w-6 items-center justify-center rounded border border-border/70 bg-background/85 p-1 text-muted-foreground backdrop-blur-xs transition-opacity duration-150 hover:bg-accent hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[copied]:opacity-100 data-[failed]:opacity-100',
          revealOnHoverClass,
        )}
      >
        <span aria-hidden="true" className="inline-flex items-center justify-center">
          {state === 'copied' ? (
            <Check size={iconSize} className="text-positive" />
          ) : state === 'failed' ? (
            <X size={iconSize} className="text-negative" />
          ) : (
            <Copy size={iconSize} />
          )}
        </span>
      </button>
      <span role="status" className="sr-only">
        {liveMessage}
      </span>
    </span>
  );
};

export default CopyButton;
