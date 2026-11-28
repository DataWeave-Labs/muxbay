import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { History, Plus, Globe, GitBranch, GitBranchPlus } from 'lucide-react';
import Spinner from '@/components/ui/spinner';
import ClaudeCodeIcon from '@/components/icons/claude-code-icon';
import OpenAIIcon from '@/components/icons/openai-icon';
import PiIcon from '@/components/icons/pi-icon';
import GeminiIcon from '@/components/icons/gemini-icon';
import ProcessIcon from '@/components/icons/process-icon';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { TPanelType } from '@/types/terminal';
import { useLayoutStore, type ICreateTabOptions } from '@/hooks/use-layout';
import useCliProfiles from '@/hooks/use-cli-profiles';
import { renderProfileProviderIcon } from '@/components/features/settings/cli-profiles-settings';
import LaunchSessionDialog, { resolveBaseLaunchCommand } from '@/components/features/workspace/launch-session-dialog';
import { panelTypeForBaseProvider, resolveProfileLaunchCommand, type ICliProfile } from '@/lib/cli-profiles-utils';
import useIsMobile from '@/hooks/use-is-mobile';
import useIsMac from '@/hooks/use-is-mac';
import { buildClaudeLaunchCommand } from '@/lib/providers/claude/client';
import { fetchCodexLaunchCommand } from '@/lib/providers/codex/client';
import { fetchPiLaunchCommand } from '@/lib/providers/pi/client';
import { fetchOmpLaunchCommand } from '@/lib/providers/omp/client';
import { fetchAgyLaunchCommand } from '@/lib/providers/agy/client';
import { notifyCodexLaunchFailed } from '@/lib/codex-notifications';
import useConfigStore from '@/hooks/use-config-store';
import { useAgentInstallCheck } from '@/hooks/use-agent-install-check';

interface IPaneNewTabMenuProps {
  paneId: string;
  isCreating: boolean;
  activePanelType?: TPanelType;
  onCreateTab: (panelType?: TPanelType, options?: ICreateTabOptions) => void | Promise<void>;
}

const useCodexI18n = () => {
  const t = useTranslations('terminal');
  return {
    notInstalled: t('codexNotInstalled'),
    copyCommand: t('codexCopyCommand'),
    copied: t('codexCopied'),
    copyConfigPath: t('codexCopyConfigPath'),
    configParseFailed: t('codexConfigParseFailed'),
    launchFailed: t('codexLaunchFailed'),
    resumeFailed: t('codexResumeFailed'),
    approvalSendFailed: t('codexApprovalSendFailed'),
    approvalNotApplied: t('codexApprovalNotApplied'),
    retry: t('codexRetry'),
  };
};

const defaultKeyForPanelType = (panelType?: TPanelType): string => {
  switch (panelType) {
    case 'terminal': return 'terminal';
    case 'web-browser': return 'web-browser';
    case 'codex-cli': return 'codex';
    case 'pi-cli': return 'pi';
    case 'omp-cli': return 'omp';
    case 'agy-cli': return 'agy';
    case 'agent-sessions': return 'agent-sessions';
    case 'diff':
    case 'claude-code':
    default: return 'claude';
  }
};

const PaneNewTabMenu = ({ paneId, isCreating, activePanelType, onCreateTab }: IPaneNewTabMenuProps) => {
  const t = useTranslations('terminal');
  const isMac = useIsMac();
  const mod = isMac ? '⌘' : 'Ctrl+';
  const [open, setOpen] = useState(false);
  const [launchDialogOpen, setLaunchDialogOpen] = useState(false);
  const [launchInitialProfileId, setLaunchInitialProfileId] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const wsId = useLayoutStore((s) => s.workspaceId);
  const codexI18n = useCodexI18n();
  const { ensureAgentInstalled, installDialogs } = useAgentInstallCheck();
  const { enabledProfiles } = useCliProfiles();

  type TMenuEntry =
    | { key: string; kind: 'launch-dialog'; icon: React.ReactNode; label: string }
    | { key: string; kind: 'builtin-agent'; type: TPanelType; icon: React.ReactNode; label: string; startAgent: 'claude' | 'codex' | 'pi' | 'omp' | 'agy' }
    | { key: string; kind: 'builtin-panel'; type: TPanelType; icon: React.ReactNode; label: string }
    | { key: string; kind: 'profile'; profile: ICliProfile; icon: React.ReactNode; label: string };

  const menuItems = useMemo<TMenuEntry[]>(() => {
    const base: TMenuEntry[] = [
      { key: 'launch-dialog', kind: 'launch-dialog', icon: <GitBranchPlus className="h-3.5 w-3.5 text-ui-purple" />, label: t('launchSession.menuLabel') },
      { key: 'claude', kind: 'builtin-agent', type: 'claude-code', icon: <ClaudeCodeIcon className="h-3.5 w-3.5" />, label: t('claudeNewConversation'), startAgent: 'claude' },
      { key: 'codex', kind: 'builtin-agent', type: 'codex-cli', icon: <OpenAIIcon className="h-3.5 w-3.5" />, label: t('codexNewConversation'), startAgent: 'codex' },
      { key: 'pi', kind: 'builtin-agent', type: 'pi-cli', icon: <PiIcon className="h-3.5 w-3.5" />, label: 'Pi', startAgent: 'pi' },
      { key: 'omp', kind: 'builtin-agent', type: 'omp-cli', icon: <PiIcon className="h-3.5 w-3.5" />, label: 'Omp', startAgent: 'omp' },
      { key: 'agy', kind: 'builtin-agent', type: 'agy-cli', icon: <GeminiIcon className="h-3.5 w-3.5" />, label: 'Gemini (agy)', startAgent: 'agy' },
      { key: 'agent-sessions', kind: 'builtin-panel', type: 'agent-sessions', icon: <History className="h-3.5 w-3.5 text-muted-foreground" />, label: t('sessionList') },
      { key: 'terminal', kind: 'builtin-panel', type: 'terminal', icon: <ProcessIcon className="h-3.5 w-3.5 text-muted-foreground" />, label: 'Terminal' },
      ...(isMobile ? [] : [{ key: 'web-browser', kind: 'builtin-panel' as const, type: 'web-browser' as const, icon: <Globe className="h-3.5 w-3.5 text-muted-foreground" />, label: 'Web Browser' }]),
    ];
    for (const profile of enabledProfiles) {
      base.push({
        key: `profile:${profile.id}`,
        kind: 'profile',
        profile,
        icon: renderProfileProviderIcon(profile.baseProvider, 'h-3.5 w-3.5'),
        label: profile.name,
      });
    }
    return base;
  }, [enabledProfiles, isMobile, t]);

  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const openMenu = useCallback(() => {
    const targetKey = defaultKeyForPanelType(activePanelType);
    const idx = menuItems.findIndex((i) => i.key === targetKey);
    setActiveIndex(idx >= 0 ? idx : 0);
    setOpen(true);
  }, [activePanelType, menuItems]);

  const handleOpenChange = (next: boolean) => {
    if (next) openMenu();
    else setOpen(false);
  };

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ paneId: string }>).detail;
      if (detail?.paneId !== paneId) return;
      openMenu();
    };
    window.addEventListener('open-new-tab-menu', handler);
    return () => window.removeEventListener('open-new-tab-menu', handler);
  }, [paneId, openMenu]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[activeIndex]?.focus();
  }, [open, activeIndex]);

  const launchCodexNewConversation = useCallback(async () => {
    if (!await ensureAgentInstalled('codex')) return;
    try {
      const cmd = await fetchCodexLaunchCommand(wsId);
      onCreateTab('codex-cli', { command: cmd });
    } catch {
      notifyCodexLaunchFailed(codexI18n);
    }
  }, [codexI18n, ensureAgentInstalled, onCreateTab, wsId]);

  const launchPiNewConversation = useCallback(async () => {
    if (!await ensureAgentInstalled('pi')) return;
    try {
      const cmd = await fetchPiLaunchCommand(wsId);
      onCreateTab('pi-cli', { command: cmd });
    } catch {
      toast.error('Pi launch failed. Check the terminal.');
    }
  }, [ensureAgentInstalled, onCreateTab, wsId]);

  const launchOmpNewConversation = useCallback(async () => {
    if (!await ensureAgentInstalled('omp')) return;
    try {
      const cmd = await fetchOmpLaunchCommand(wsId);
      onCreateTab('omp-cli', { command: cmd });
    } catch {
      toast.error('Omp launch failed. Check the terminal.');
    }
  }, [ensureAgentInstalled, onCreateTab, wsId]);

  const launchAgyNewConversation = useCallback(async () => {
    if (!await ensureAgentInstalled('agy')) return;
    try {
      const cmd = await fetchAgyLaunchCommand(wsId);
      onCreateTab('agy-cli', { command: cmd });
    } catch {
      toast.error('Gemini launch failed. Check the terminal.');
    }
  }, [ensureAgentInstalled, onCreateTab, wsId]);

  const handleStartAgent = useCallback(async (agent: 'claude' | 'codex' | 'pi' | 'omp' | 'agy') => {
    setOpen(false);
    if (agent === 'claude') {
      if (!await ensureAgentInstalled('claude')) return;
      const cmd = buildClaudeLaunchCommand({
        workspaceId: wsId,
        dangerouslySkipPermissions: useConfigStore.getState().dangerouslySkipPermissions,
      });
      onCreateTab('claude-code', { command: cmd });
      return;
    }
    if (agent === 'codex') {
      void launchCodexNewConversation();
      return;
    }
    if (agent === 'omp') {
      void launchOmpNewConversation();
      return;
    }
    if (agent === 'agy') {
      void launchAgyNewConversation();
      return;
    }
    void launchPiNewConversation();
  }, [ensureAgentInstalled, launchAgyNewConversation, launchCodexNewConversation, launchPiNewConversation, launchOmpNewConversation, onCreateTab, wsId]);

  const handleStartProfile = useCallback(async (profile: ICliProfile) => {
    setOpen(false);
    if (profile.defaultWorktree) {
      setLaunchInitialProfileId(profile.id);
      setLaunchDialogOpen(true);
      return;
    }
    try {
      const baseCmd = profile.baseProvider === 'custom'
        ? ''
        : await resolveBaseLaunchCommand(profile.baseProvider, wsId, ensureAgentInstalled);
      if (baseCmd === null) return;
      const cmd = resolveProfileLaunchCommand(profile, baseCmd);
      await onCreateTab(panelTypeForBaseProvider(profile.baseProvider), {
        name: profile.name,
        command: cmd || undefined,
        initialPrompt: profile.defaultPrompt,
        profileId: profile.id,
      });
    } catch {
      toast.error(t('launchSession.errors.launchFailed'));
    }
  }, [ensureAgentInstalled, onCreateTab, t, wsId]);

  const handleSelect = (item: TMenuEntry) => {
    if (item.kind === 'launch-dialog') {
      setOpen(false);
      setLaunchInitialProfileId(null);
      setLaunchDialogOpen(true);
      return;
    }
    if (item.kind === 'profile') {
      void handleStartProfile(item.profile);
      return;
    }
    if (item.kind === 'builtin-agent') {
      void handleStartAgent(item.startAgent);
      return;
    }
    setOpen(false);
    void onCreateTab(item.type);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % menuItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + menuItems.length) % menuItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = menuItems[activeIndex];
      if (item) handleSelect(item);
    }
  };

  return (
    <>
    <div className="flex items-center border-l border-r border-border px-0.5">
      <Popover open={open} onOpenChange={handleOpenChange}>
        <Tooltip>
          <TooltipTrigger
            render={
              <PopoverTrigger
                className={cn(
                  'flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground',
                  isCreating && 'pointer-events-none opacity-50',
                )}
                disabled={isCreating}
                aria-label={t('openNewTab')}
              />
            }
          >
            {isCreating ? (
              <Spinner className="h-3 w-3" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
          </TooltipTrigger>
          <TooltipContent side="bottom">{t('newTabTooltip', { shortcut: `${mod}T` })}</TooltipContent>
        </Tooltip>
        <PopoverContent side="bottom" align="start" className="w-max min-w-52 max-w-[calc(100vw-1rem)] gap-0 p-0.5" onKeyDown={handleKeyDown}>
          {menuItems.map((item, idx) => {
            const isFirstProfile = item.kind === 'profile' && menuItems[idx - 1]?.kind !== 'profile';
            return (
              <div key={item.key}>
                {item.kind === 'builtin-agent' && menuItems[idx - 1]?.kind === 'launch-dialog' && (
                  <div className="my-0.5 h-px bg-border" />
                )}
                {isFirstProfile && (
                  <>
                    <div className="my-0.5 h-px bg-border" />
                    <div className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70">
                      {t('launchSession.profilesGroup')}
                    </div>
                  </>
                )}
                <div
                  className={cn('flex rounded-sm', activeIndex === idx && 'bg-accent')}
                  onMouseEnter={() => setActiveIndex(idx)}
                >
                  <button
                    ref={(el) => { itemRefs.current[idx] = el; }}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-sm px-2.5 py-2 text-xs text-foreground hover:bg-accent focus:outline-none"
                    onClick={() => void handleSelect(item)}
                  >
                    {item.icon}
                    <span className="min-w-0 flex-1 truncate text-left">
                      {item.label}
                    </span>
                    {item.kind === 'profile' && item.profile.defaultWorktree && (
                      <GitBranch className="h-3 w-3 shrink-0 text-ui-purple" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </PopoverContent>
      </Popover>
    </div>
    <LaunchSessionDialog
      open={launchDialogOpen}
      onOpenChange={setLaunchDialogOpen}
      workspaceId={wsId}
      initialProfileId={launchInitialProfileId}
      initialBuiltin={
        activePanelType === 'codex-cli' ? 'codex'
          : activePanelType === 'agy-cli' ? 'agy'
            : activePanelType === 'pi-cli' ? 'pi'
              : activePanelType === 'omp-cli' ? 'omp'
                : activePanelType === 'terminal' ? 'terminal'
                  : 'claude'
      }
      ensureAgentInstalled={ensureAgentInstalled}
      onLaunch={onCreateTab}
    />
    {installDialogs}
    </>
  );
};

export default PaneNewTabMenu;
