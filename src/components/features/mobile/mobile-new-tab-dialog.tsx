import { useState } from 'react';
import { Terminal, History, GitBranchPlus, GitBranch } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import Spinner from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import ClaudeCodeIcon from '@/components/icons/claude-code-icon';
import OpenAIIcon from '@/components/icons/openai-icon';
import PiIcon from '@/components/icons/pi-icon';
import GeminiIcon from '@/components/icons/gemini-icon';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { ICreateTabOptions } from '@/hooks/use-layout';
import useCliProfiles from '@/hooks/use-cli-profiles';
import type { TAgentInstallProvider } from '@/hooks/use-agent-install-check';
import { renderProfileProviderIcon } from '@/components/features/settings/cli-profiles-settings';
import LaunchSessionDialog, { resolveBaseLaunchCommand } from '@/components/features/workspace/launch-session-dialog';
import { panelTypeForBaseProvider, resolveProfileLaunchCommand, type ICliProfile } from '@/lib/cli-profiles-utils';
import type { TPanelType } from '@/types/terminal';

interface IMobileNewTabDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId?: string | null;
  ensureAgentInstalled?: (provider: TAgentInstallProvider) => Promise<boolean>;
  onCreateTab: (panelType?: TPanelType, options?: ICreateTabOptions) => Promise<void>;
}

const MobileNewTabDialog = ({
  open,
  onOpenChange,
  workspaceId = null,
  ensureAgentInstalled,
  onCreateTab,
}: IMobileNewTabDialogProps) => {
  const tt = useTranslations('terminal');
  const tm = useTranslations('mobile');
  const [creatingKey, setCreatingKey] = useState<string | null>(null);
  const [launchDialogOpen, setLaunchDialogOpen] = useState(false);
  const [launchProfileId, setLaunchProfileId] = useState<string | null>(null);
  const { enabledProfiles } = useCliProfiles();

  const fallbackEnsureInstalled = ensureAgentInstalled ?? (async () => true);

  const MENU_ITEMS = [
    { key: 'claude', type: 'claude-code' as const, icon: <ClaudeCodeIcon className="h-5 w-5" />, label: tt('claudeNewConversation'), startCommand: 'claude-new' as const },
    { key: 'codex', type: 'codex-cli' as const, icon: <OpenAIIcon className="h-5 w-5" />, label: tt('codexNewConversation'), startCommand: 'codex-new' as const },
    { key: 'pi', type: 'pi-cli' as const, icon: <PiIcon className="h-5 w-5" />, label: 'Pi', startCommand: 'pi-new' as const },
    { key: 'agy', type: 'agy-cli' as const, icon: <GeminiIcon className="h-5 w-5" />, label: 'Gemini (agy)', startCommand: 'agy-new' as const },
    { key: 'agent-sessions', type: 'agent-sessions' as const, icon: <History className="h-5 w-5 text-muted-foreground" />, label: tt('sessionList') },
    { key: 'terminal', type: 'terminal' as const, icon: <Terminal className="h-5 w-5 text-muted-foreground" />, label: 'Terminal' },
  ] as const;

  const handleOpenList = async (item: (typeof MENU_ITEMS)[number]) => {
    setCreatingKey(item.key);
    await onCreateTab(item.type);
    setCreatingKey(null);
    onOpenChange(false);
  };

  const handleStartNew = async (item: Extract<(typeof MENU_ITEMS)[number], { startCommand: 'claude-new' | 'codex-new' | 'pi-new' | 'agy-new' }>) => {
    const key = `${item.key}-new`;
    setCreatingKey(key);
    await onCreateTab(item.type, { command: item.startCommand });
    setCreatingKey(null);
    onOpenChange(false);
  };

  const handleSelect = async (item: (typeof MENU_ITEMS)[number]) => {
    if ('startCommand' in item) {
      await handleStartNew(item);
      return;
    }
    await handleOpenList(item);
  };

  const handleSelectProfile = async (profile: ICliProfile) => {
    if (profile.defaultWorktree) {
      onOpenChange(false);
      setLaunchProfileId(profile.id);
      setLaunchDialogOpen(true);
      return;
    }
    setCreatingKey(`profile:${profile.id}`);
    try {
      const baseCmd = profile.baseProvider === 'custom'
        ? ''
        : await resolveBaseLaunchCommand(profile.baseProvider, workspaceId, fallbackEnsureInstalled);
      if (baseCmd === null) return;
      const cmd = resolveProfileLaunchCommand(profile, baseCmd);
      await onCreateTab(panelTypeForBaseProvider(profile.baseProvider), {
        name: profile.name,
        command: cmd || undefined,
        initialPrompt: profile.defaultPrompt,
        profileId: profile.id,
      });
      onOpenChange(false);
    } catch {
      toast.error(tt('launchSession.errors.launchFailed'));
    } finally {
      setCreatingKey(null);
    }
  };

  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-xs gap-3 rounded-xl p-4">
        <DialogHeader>
          <DialogTitle className="text-sm font-medium">{tm('newTab')}</DialogTitle>
        </DialogHeader>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full justify-start gap-2 text-xs"
          onClick={() => {
            onOpenChange(false);
            setLaunchProfileId(null);
            setLaunchDialogOpen(true);
          }}
        >
          <GitBranchPlus className="h-4 w-4 text-ui-purple" />
          {tt('launchSession.menuLabel')}
        </Button>
        <div className="grid grid-cols-2 gap-2">
          {MENU_ITEMS.map((item) => (
            <div
              key={item.key}
              className="relative aspect-square rounded-lg border border-border bg-background text-foreground transition-colors"
            >
              <button
                className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-lg transition-colors active:bg-accent disabled:pointer-events-none disabled:opacity-50"
                disabled={creatingKey !== null}
                onClick={() => handleSelect(item)}
              >
                <span className="flex h-5 w-5 items-center justify-center">
                  {creatingKey === `${item.key}-new` ? <Spinner className="h-4 w-4" /> : item.icon}
                </span>
                <span className="line-clamp-2 max-w-full px-1 text-center text-xs leading-tight">
                  {item.label}
                </span>
              </button>
            </div>
          ))}
        </div>
        {enabledProfiles.length > 0 && (
          <div className="space-y-1.5 border-t pt-2">
            <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {tt('launchSession.profilesGroup')}
            </p>
            <div className="flex flex-col gap-1">
              {enabledProfiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={creatingKey !== null}
                  onClick={() => void handleSelectProfile(p)}
                  className="flex items-center gap-2 rounded-md border border-border px-2.5 py-2 text-left text-xs active:bg-accent disabled:opacity-50"
                >
                  {creatingKey === `profile:${p.id}` ? <Spinner className="h-3.5 w-3.5" /> : renderProfileProviderIcon(p.baseProvider, 'h-3.5 w-3.5')}
                  <span className="min-w-0 flex-1 truncate">{p.name}</span>
                  {p.defaultWorktree && <GitBranch className="h-3 w-3 shrink-0 text-ui-purple" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
    <LaunchSessionDialog
      open={launchDialogOpen}
      onOpenChange={setLaunchDialogOpen}
      workspaceId={workspaceId}
      initialProfileId={launchProfileId}
      ensureAgentInstalled={fallbackEnsureInstalled}
      onLaunch={onCreateTab}
    />
    </>
  );
};

export default MobileNewTabDialog;
