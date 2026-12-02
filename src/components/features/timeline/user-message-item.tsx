import { memo, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import CopyButton from '@/components/ui/copy-button';
import { cn } from '@/lib/utils';
import type { ITimelineUserMessage } from '@/types/timeline';

const PENDING_FADE_DELAY_MS = 3000;

const SAFE_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp']);

const openImageInNewTab = (src: string) => {
  const match = src.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    if (src.startsWith('/api/uploads/') || /^https?:\/\//i.test(src)) {
      window.open(src, '_blank', 'noopener,noreferrer');
    }
    return;
  }
  const [, mime, b64] = match;
  const normalizedMime = mime.trim().toLowerCase();
  if (!SAFE_IMAGE_MIMES.has(normalizedMime)) {
    return;
  }
  const bytes = atob(b64);
  const buf = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) buf[i] = bytes.charCodeAt(i);
  const blobUrl = URL.createObjectURL(new Blob([buf], { type: normalizedMime }));
  window.open(blobUrl, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
};

interface IUserMessageItemProps {
  entry: ITimelineUserMessage;
}

const UserMessageItem = ({ entry }: IUserMessageItemProps) => {
  const t = useTranslations('terminal');
  const [delayed, setDelayed] = useState(false);
  const [lastPending, setLastPending] = useState(entry.pending);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const textRef = useRef<HTMLParagraphElement | null>(null);

  if (lastPending !== entry.pending) {
    setLastPending(entry.pending);
    setDelayed(false);
  }

  useEffect(() => {
    if (!entry.pending) return;
    const timer = setTimeout(() => setDelayed(true), PENDING_FADE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [entry.pending]);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const check = () => setOverflowing(el.scrollHeight - el.clientHeight > 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [entry.text, expanded]);

  const fadingOut = entry.fadingOut === true;
  const faded = entry.pending && delayed;
  const hasImages = entry.images && entry.images.length > 0;
  const hasText = entry.text.length > 0;
  const clamp = !expanded;
  const showToggle = overflowing || expanded;

  return (
    <div className="group/msg animate-in fade-in duration-150 flex items-start justify-end gap-1.5">
      {hasText && !entry.pending && (
        <CopyButton
          text={entry.text}
          label={t('copyMessage')}
          copiedLabel={t('copyPaneSuccess')}
          failedLabel={t('copyPaneCopyFailed')}
          revealOnHoverClass="[@media(hover:hover)]:opacity-0 group-hover/msg:[@media(hover:hover)]:opacity-100 group-focus-within/msg:[@media(hover:hover)]:opacity-100"
          className="mt-1 shrink-0"
          iconSize={12}
        />
      )}
      <div
        className={cn(
          'rounded-xl border border-brand/20 bg-brand/10 px-4 py-2.5 max-w-[85%] transition-opacity',
          fadingOut ? 'duration-200' : 'duration-500',
          fadingOut ? 'opacity-0' : faded && 'opacity-50',
        )}
      >
        {hasImages && (
          <div className={cn('flex flex-wrap gap-2', hasText && 'mb-2')}>
            {entry.images!.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => openImageInNewTab(src)}
                className="cursor-zoom-in"
              >
                <img
                  src={src}
                  alt=""
                  className="max-h-[200px] w-auto rounded-md object-contain"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        )}
        {hasText && (
          <p
            ref={textRef}
            className={cn('text-sm whitespace-pre-wrap break-words', clamp && 'line-clamp-6')}
          >
            {entry.text}
          </p>
        )}
        {hasText && showToggle && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-xs mt-1.5 text-muted-foreground hover:underline"
          >
            {expanded ? t('showLess') : t('showMore')}
          </button>
        )}
      </div>
    </div>
  );
};

export default memo(UserMessageItem);
