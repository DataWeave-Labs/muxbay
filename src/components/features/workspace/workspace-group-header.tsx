import { useCallback, useState, memo } from 'react';
import { ChevronDown, ChevronRight, MoreHorizontal, Pencil, FolderMinus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import useInlineEdit from '@/hooks/use-inline-edit';
import type { IWorkspaceGroup } from '@/types/terminal';

interface IWorkspaceGroupHeaderProps {
  group: IWorkspaceGroup;
  count: number;
  onToggle: (groupId: string) => void;
  onRename: (groupId: string, name: string) => void;
  onUngroup: (groupId: string) => void;
}

const WorkspaceGroupHeader = ({
  group,
  count,
  onToggle,
  onRename,
  onUngroup,
}: IWorkspaceGroupHeaderProps) => {
  const t = useTranslations('sidebar');
  const [menuOpen, setMenuOpen] = useState(false);
  const { isEditing, draft, setDraft, inputRef, startEditing, commit, handleKeyDown } =
    useInlineEdit({
      value: group.name,
      onCommit: (next) => onRename(group.id, next),
    });

  const handleToggle = useCallback(() => {
    if (!isEditing) onToggle(group.id);
  }, [isEditing, group.id, onToggle]);

  const handleRenameAction = useCallback((e: React.SyntheticEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    startEditing();
  }, [startEditing]);

  const handleUngroupAction = useCallback((e: React.SyntheticEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    onUngroup(group.id);
  }, [group.id, onUngroup]);

  const Icon = group.collapsed ? ChevronRight : ChevronDown;

  return (
    <ContextMenu>
      <ContextMenuTrigger
        className="group relative mt-1 flex h-7 cursor-pointer items-center gap-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80 transition-colors hover:bg-sidebar-accent/50 hover:text-foreground"
        onClick={handleToggle}
        render={<div />}
      >
        <Icon className="h-3 w-3 shrink-0 text-muted-foreground/70" />
        {isEditing ? (
          <input
            ref={inputRef}
            className="min-w-0 flex-1 bg-transparent p-0 text-[11px] font-medium normal-case tracking-normal text-foreground outline-none"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={commit}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
            <span className="truncate">{group.name}</span>
            <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-muted/80 px-1.5 text-[10px] font-medium tabular-nums text-muted-foreground">
              {count}
            </span>
          </span>
        )}
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
          <PopoverTrigger
            render={
              <button
                className={cn(
                  'ml-0.5 flex h-5 w-5 items-center justify-center rounded transition-opacity hover:bg-sidebar-accent',
                  menuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                )}
                onClick={(e) => e.stopPropagation()}
                aria-label={t('renameGroup')}
              />
            }
          >
            <MoreHorizontal className="h-3 w-3" />
          </PopoverTrigger>
          <PopoverContent side="right" align="start" className="w-44 gap-0 p-1">
            <button
              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent"
              onClick={handleRenameAction}
            >
              <Pencil className="h-3.5 w-3.5" />
              {t('renameGroup')}
            </button>
            <button
              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent"
              onClick={handleUngroupAction}
            >
              <FolderMinus className="h-3.5 w-3.5" />
              {t('ungroup')}
            </button>
          </PopoverContent>
        </Popover>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={handleRenameAction}>
          <Pencil className="mr-2 h-3.5 w-3.5" />
          {t('renameGroup')}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={handleUngroupAction}>
          <FolderMinus className="mr-2 h-3.5 w-3.5" />
          {t('ungroup')}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};

export default memo(WorkspaceGroupHeader);
