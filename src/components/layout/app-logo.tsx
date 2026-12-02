import MuxbayMark from '@/components/icons/muxbay-mark';
import { cn } from '@/lib/utils';

interface IAppLogoProps {
  shimmer?: boolean;
  size?: 'sm' | 'xl';
  className?: string;
}

const AppLogo = ({ shimmer = false, size = 'sm', className }: IAppLogoProps) => {
  const markSize = size === 'xl' ? 28 : 20;
  const textSize = size === 'xl' ? 'text-xl' : 'text-sm';

  return (
    <div className={cn('flex items-center gap-2', size === 'xl' && 'gap-2.5', className)}>
      <MuxbayMark size={markSize} />
      <span
        className={cn(
          textSize,
          'tracking-tight',
          shimmer ? 'animate-shimmer' : 'text-foreground',
        )}
      >
        <span className="font-bold">mux</span>
        <span className={cn('font-semibold', !shimmer && 'text-brand')}>bay</span>
      </span>
    </div>
  );
};

export default AppLogo;
