import { useState, useRef, useEffect } from 'react';
import type { ReactNode } from 'react';
import { X, Globe, GitCompareArrows, History, Pencil, FileText, GitBranch, GitPullRequest, FolderInput, Copy, ArrowRightLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import ClaudeCodeIcon from '@/components/icons/claude-code-icon';
import OpenAIIcon from '@/components/icons/openai-icon';
import PiIcon from '@/components/icons/pi-icon';
import GeminiIcon from '@/components/icons/gemini-icon';
import ProcessIcon from '@/components/icons/process-icon';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { cn } from '@/lib/utils';
import { copyToClipboard } from '@/lib/clipboard';
import { HANDOFF_TARGETS, canHandoffPanelType, type THandoffPanelType } from '@/lib/agent-handoff';
import { isAgentPanelType } from '@/lib/agent-check';
import { getTabStatusTint } from '@/lib/tab-status-tint';
import useConfigStore from '@/hooks/use-config-store';
import useTabStore from '@/hooks/use-tab-store';
import type { ITab } from '@/types/terminal';
import TabStatusIndicator from '@/components/features/workspace/tab-status-indicator';

interface IPaneTabItemProps {
  tab: ITab;
  isActive: boolean;
  isDragging: boolean;
  dropSide: 'left' | 'right' | null;
  displayTitle?: string;
  currentProcess?: string;
  tabCount: number;
  modeSwitcher?: ReactNode;
  otherWorkspaces?: Array<{ id: string; name: string }>;
  onSwitch: () => void;
  onDelete: () => void;
  onCloseOtherTabs?: () => void;
  onCopyOutput?: () => void;
  onOpenWorktreePr?: () => void;
  onHandoff?: (targetPanelType: THandoffPanelType) => void;
  onMoveToWorkspace?: (targetWorkspaceId: string) => void;
  onRename: (name: string) => void;
  onFocusPane: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
}

const PaneTabItem = ({
  tab,
  isActive,
  isDragging,
  dropSide,
  displayTitle,
  currentProcess,
  tabCount,
  modeSwitcher,
  otherWorkspaces,
  onSwitch,
  onDelete,
  onCloseOtherTabs,
  onCopyOutput,
  onOpenWorktreePr,
  onHandoff,
  onMoveToWorkspace,
  onRename,
  onFocusPane,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
}: IPaneTabItemProps) => {
  const t = useTranslations('terminal');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const statusColorsEnabled = useConfigStore((s) => s.tabStatusColorsEnabled);
  const cliState = useTabStore((s) => s.tabs[tab.id]?.cliState);
  const tint = statusColorsEnabled && isAgentPanelType(tab.panelType) ? getTabStatusTint(cliState) : null;

  useEffect(() => {
    if (isEditing) {
      requestAnimationFrame(() => inputRef.current?.select());
    }
  }, [isEditing]);

  const startEditing = () => {
    setIsEditing(true);
    setEditName(tab.name);
  };

  const confirmRename = () => {
    const trimmed = editName.trim();
    setIsEditing(false);
    if (trimmed !== tab.name) {
      onRename(trimmed);
    }
  };

  const typeDisplayName = tab.panelType === 'agent-sessions' ? t('sessionList') : '';
  const displayName = tab.name || typeDisplayName || displayTitle || '';

  const canCopyOutput =
    Boolean(onCopyOutput) &&
    tab.panelType !== 'web-browser' &&
    tab.panelType !== 'diff' &&
    tab.panelType !== 'agent-sessions';

  return (
    <ContextMenu>
      <ContextMenuTrigger
        data-tab-id={tab.id}
        role="tab"
        aria-selected={isActive}
        tabIndex={isActive ? 0 : -1}
        className={cn(
          'group relative flex min-w-[104px] max-w-[170px] cursor-pointer items-center gap-1 border-b-2 px-2 text-xs select-none',
          isActive && modeSwitcher && 'min-w-[136px] max-w-[210px] pr-1',
          isActive
            ? cn('border-b-accent-color text-foreground', tint ? tint.activeBackground : 'bg-secondary')
            : cn('text-muted-foreground hover:text-foreground', tint ? cn(tint.background, tint.border) : 'border-b-transparent hover:bg-accent'),
          isDragging && 'opacity-30',
        )}
        onClick={() => {
          if (!isEditing && !isActive) onSwitch();
          onFocusPane();
        }}
        onDoubleClick={startEditing}
        draggable={!isEditing}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
      >
        {dropSide === 'left' && (
          <div className="absolute top-1 bottom-1 left-0 w-0.5 bg-ui-blue" />
        )}

        {isEditing ? (
          <input
            ref={inputRef}
            className="w-full min-w-0 border-b border-accent-color bg-transparent text-xs text-foreground outline-none"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') confirmRename();
              if (e.key === 'Escape') setIsEditing(false);
            }}
            onBlur={confirmRename}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <>
            <TabStatusIndicator tabId={tab.id} panelType={tab.panelType} />
            {tab.panelType === 'claude-code' ? (
              <ClaudeCodeIcon className="mx-0.5 h-3 w-3 shrink-0" />
            ) : tab.panelType === 'codex-cli' ? (
              <OpenAIIcon className="mx-0.5 h-3 w-3 shrink-0 text-foreground" aria-label="Codex" />
            ) : tab.panelType === 'pi-cli' ? (
              <PiIcon className="mx-0.5 h-3 w-3 shrink-0 text-foreground" aria-label="Pi" />
            ) : tab.panelType === 'agy-cli' ? (
              <GeminiIcon className="mx-0.5 h-3 w-3 shrink-0 text-foreground" aria-label="Gemini" />
            ) : tab.panelType === 'web-browser' ? (
              <Globe className="mx-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
            ) : tab.panelType === 'diff' ? (
              <GitCompareArrows className="mx-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
            ) : tab.panelType === 'agent-sessions' ? (
              <History className="mx-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
            ) : (
              <ProcessIcon
                process={currentProcess ?? displayTitle}
                className="mx-0.5 h-3 w-3 shrink-0 text-muted-foreground"
              />
            )}
            <span
              className={cn(
                'mr-1 min-w-0 truncate',
                displayName ? 'opacity-100' : 'opacity-0',
              )}
            >
              {displayName}
            </span>
            {tab.worktree && (
              <span
                className="shrink-0"
                title={`${tab.worktree.branch} (${tab.worktree.baseBranch}) — ${tab.worktree.path}`}
              >
                <GitBranch className="h-3 w-3 text-ui-purple" aria-label={tab.worktree.branch} />
              </span>
            )}
            {isActive && modeSwitcher}
          </>
        )}

        <button
          className={cn(
            '-mr-0.5 flex h-6 w-6 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground',
            isActive ? 'visible' : 'invisible group-hover:visible',
          )}
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          aria-label={t('closeTabLabel')}
        >
          <X className="h-3 w-3" />
        </button>

        {dropSide === 'right' && (
          <div className="absolute top-1 right-0 bottom-1 w-0.5 bg-ui-blue" />
        )}
      </ContextMenuTrigger>

      <ContextMenuContent side="bottom">
        <ContextMenuItem onClick={startEditing}>
          <Pencil />
          <span>{t('rename')}</span>
        </ContextMenuItem>
        {canCopyOutput && (
          <ContextMenuItem onClick={() => onCopyOutput?.()}>
            <FileText />
            <span>{t('contextCopyOutput')}</span>
          </ContextMenuItem>
        )}
        {tab.worktree && (
          <ContextMenuItem
            onClick={() => {
              void copyToClipboard(tab.worktree!.path).then((ok) => {
                if (ok) toast.success(t('worktree.pathCopied'));
              });
            }}
          >
            <Copy />
            <span>{t('worktree.copyPath')}</span>
          </ContextMenuItem>
        )}
        {tab.worktree && onOpenWorktreePr && (
          <ContextMenuItem onClick={onOpenWorktreePr}>
            <GitPullRequest />
            <span>{t('worktree.pushAndPr')}</span>
          </ContextMenuItem>
        )}
        {canHandoffPanelType(tab.panelType) && onHandoff && (
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <ArrowRightLeft />
              <span>Handoff to…</span>
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              {HANDOFF_TARGETS.map((target) => (
                <ContextMenuItem
                  key={target.panelType}
                  onClick={() => onHandoff(target.panelType)}
                >
                  {target.panelType === 'claude-code' && <ClaudeCodeIcon className="h-3.5 w-3.5" />}
                  {target.panelType === 'codex-cli' && <OpenAIIcon className="h-3.5 w-3.5" />}
                  {target.panelType === 'agy-cli' && <GeminiIcon className="h-3.5 w-3.5" />}
                  {target.panelType === 'pi-cli' && <PiIcon className="h-3.5 w-3.5" />}
                  <span>{target.label}</span>
                </ContextMenuItem>
              ))}
            </ContextMenuSubContent>
          </ContextMenuSub>
        )}
        {otherWorkspaces && otherWorkspaces.length > 0 && onMoveToWorkspace && (
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <FolderInput />
              <span>{t('moveToWorkspace')}</span>
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              {otherWorkspaces.map((ws) => (
                <ContextMenuItem key={ws.id} onClick={() => onMoveToWorkspace(ws.id)}>
                  <span className="truncate">{ws.name}</span>
                </ContextMenuItem>
              ))}
            </ContextMenuSubContent>
          </ContextMenuSub>
        )}
        <ContextMenuSeparator />
        <ContextMenuItem onClick={onDelete}>
          <X />
          <span>{t('closeTabLabel')}</span>
        </ContextMenuItem>
        {tabCount > 1 && onCloseOtherTabs && (
          <ContextMenuItem onClick={onCloseOtherTabs}>
            <X />
            <span>{t('contextCloseOtherTabs')}</span>
          </ContextMenuItem>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
};

export default PaneTabItem;
