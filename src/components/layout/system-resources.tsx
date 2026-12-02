import useSystemResources from '@/hooks/use-system-resources';
import useConfigStore from '@/hooks/use-config-store';
import { cn } from '@/lib/utils';

const formatMB = (bytes: number) => Math.round(bytes / (1024 * 1024));

const cpuDotClass = (cpu: number) => {
  if (cpu >= 85) return 'bg-ui-red';
  if (cpu >= 60) return 'bg-ui-amber';
  return 'bg-ui-green';
};

const SystemResources = () => {
  const resources = useSystemResources();
  const enabled = useConfigStore((s) => s.systemResourcesEnabled);

  if (!enabled || !resources) return null;

  return (
    <div className="hidden items-center gap-1.5 text-[11px] text-muted-foreground lg:flex">
      <span className="inline-flex items-center gap-1.5 rounded-md border border-border/50 bg-muted/50 px-1.5 py-0.5 tabular-nums">
        <span className={cn('h-1.5 w-1.5 rounded-full', cpuDotClass(resources.cpu))} aria-hidden="true" />
        CPU {resources.cpu.toFixed(1)}%
      </span>
      <span className="inline-flex items-center rounded-md border border-border/50 bg-muted/50 px-1.5 py-0.5 tabular-nums">
        MEM {formatMB(resources.memory.used)}MB
      </span>
      <span className="inline-flex items-center rounded-md border border-border/50 bg-muted/50 px-1.5 py-0.5 tabular-nums">
        TMUX {resources.tmuxSessions}
      </span>
    </div>
  );
};

export default SystemResources;
