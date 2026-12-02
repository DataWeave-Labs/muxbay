import useIsMac from '@/hooks/use-is-mac';
import { cn } from '@/lib/utils';

interface IShortcutKeyProps {
  mac: string;
  other: string;
  className?: string;
}

const ShortcutKey = ({ mac, other, className }: IShortcutKeyProps) => {
  const isMac = useIsMac();
  return (
    <kbd
      className={cn(
        'inline-flex items-center rounded border border-border/70 bg-muted px-1 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground shadow-[0_1px_0_var(--border)]',
        className,
      )}
    >
      {isMac ? mac : other}
    </kbd>
  );
};

export default ShortcutKey;
