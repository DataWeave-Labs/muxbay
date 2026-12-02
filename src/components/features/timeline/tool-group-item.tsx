import { useState, useMemo, memo } from 'react';
import { useTranslations } from 'next-intl';
import { AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import Spinner from '@/components/ui/spinner';
import ToolCallItem from '@/components/features/timeline/tool-call-item';
import type { ITimelineToolCall, ITimelineToolResult } from '@/types/timeline';

interface IToolGroupItemProps {
  toolCalls: ITimelineToolCall[];
  toolResults: ITimelineToolResult[];
}

const getGroupDescriptionTags = (toolCalls: ITimelineToolCall[]): string[] => {
  const toolNames = new Set(toolCalls.map((tc) => tc.toolName));
  const tags: string[] = [];
  if (toolNames.has('Read') || toolNames.has('Grep') || toolNames.has('Glob')) {
    tags.push('codeSearched');
  }
  if (toolNames.has('Edit') || toolNames.has('Write')) {
    tags.push('codeEdited');
  }
  return tags;
};

const ToolGroupItem = ({ toolCalls, toolResults }: IToolGroupItemProps) => {
  const t = useTranslations('timeline');
  const hasPending = toolCalls.some((tc) => tc.status === 'pending');
  const hasError =
    toolCalls.some((tc) => tc.status === 'error') ||
    toolResults.some((tr) => tr.isError);
  const [isExpanded, setIsExpanded] = useState(hasPending);

  const resultMap = useMemo(() => new Map(toolResults.map((r) => [r.toolUseId, r])), [toolResults]);

  const toolSummaryBadges = useMemo(() => {
    const counts = new Map<string, number>();
    for (const call of toolCalls) {
      counts.set(call.toolName, (counts.get(call.toolName) ?? 0) + 1);
    }
    return [...counts.entries()].slice(0, 3);
  }, [toolCalls]);

  const headerText = (() => {
    if (hasPending) return t('commandsRunning', { count: toolCalls.length });
    const tags = getGroupDescriptionTags(toolCalls);
    const translatedTags = tags.map((tag) => t(tag));
    const suffix = translatedTags.length > 0 ? `, ${translatedTags.join(', ')}` : '';
    return `${t('commandsExecuted', { count: toolCalls.length })}${suffix}`;
  })();

  return (
    <div className="animate-in fade-in duration-150 rounded-lg border border-border/60 bg-muted/25 px-2.5 py-1.5">
      <button
        type="button"
        aria-expanded={isExpanded}
        className="flex w-full items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
        onClick={() => setIsExpanded((prev) => !prev)}
      >
        <ChevronRight
          size={13}
          className={cn(
            'shrink-0 transition-transform duration-150',
            isExpanded && 'rotate-90',
          )}
        />
        {hasPending ? (
          <Spinner className="h-3 w-3 shrink-0 text-ui-blue" />
        ) : hasError ? (
          <AlertCircle size={13} className="shrink-0 text-ui-red" />
        ) : (
          <CheckCircle2 size={13} className="shrink-0 text-ui-teal" />
        )}
        <span className="min-w-0 flex-1 truncate text-left">{headerText}</span>
        {toolSummaryBadges.length > 0 && (
          <span className="hidden shrink-0 items-center gap-1 sm:inline-flex">
            {toolSummaryBadges.map(([name, count]) => (
              <span
                key={name}
                className="rounded bg-background/80 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground ring-1 ring-border/50"
              >
                {name} {count}
              </span>
            ))}
          </span>
        )}
      </button>
      {isExpanded && (
        <div className="ml-2 mt-1.5 border-l border-border/50 pl-3">
          {toolCalls.map((call) => (
            <ToolCallItem
              key={call.id}
              entry={call}
              result={resultMap.get(call.toolUseId)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default memo(ToolGroupItem);
