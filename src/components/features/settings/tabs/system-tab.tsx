import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ImageIcon, Network, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react';
import isElectron from '@/hooks/use-is-electron';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import useConfigStore from '@/hooks/use-config-store';
import type { ITrustedCommandEntry } from '@/lib/trusted-commands-store';

interface IServerLaunchAgentStatus {
  supported: boolean;
  enabled: boolean;
  loaded: boolean;
  stale: boolean;
  path: string;
  reason?: string;
}

interface IElectronStartupAPI {
  platform?: string;
  getServerLaunchAgentStatus: () => Promise<IServerLaunchAgentStatus>;
  setServerLaunchAgentEnabled: (enabled: boolean) => Promise<IServerLaunchAgentStatus>;
}

const getElectronStartupAPI = () =>
  typeof window !== 'undefined'
    ? (window as unknown as { electronAPI?: Partial<IElectronStartupAPI> }).electronAPI
    : undefined;

const SystemTab = () => {
  const t = useTranslations('settings.system');
  const tc = useTranslations('common');
  const systemResourcesEnabled = useConfigStore((s) => s.systemResourcesEnabled);
  const setSystemResourcesEnabled = useConfigStore((s) => s.setSystemResourcesEnabled);
  const networkAccess = useConfigStore((s) => s.networkAccess);
  const setNetworkAccess = useConfigStore((s) => s.setNetworkAccess);
  const hostEnvLocked = useConfigStore((s) => s.hostEnvLocked);
  const bindHostIsLocal = useConfigStore((s) => s.bindHostIsLocal);
  const [isCleaningUploads, setIsCleaningUploads] = useState(false);
  const [startupStatus, setStartupStatus] = useState<IServerLaunchAgentStatus | null>(null);
  const [startupBusy, setStartupBusy] = useState(false);
  const [trustedCommands, setTrustedCommands] = useState<ITrustedCommandEntry[]>([]);
  const [revokingKey, setRevokingKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/trusted-commands')
      .then((res) => (res.ok ? (res.json() as Promise<{ entries?: ITrustedCommandEntry[] }>) : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.entries)) {
          setTrustedCommands(data.entries);
        }
      })
      .catch(() => {
        // ignore fetch failures
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRevokeTrustedCommand = async (key: string) => {
    setRevokingKey(key);
    try {
      const res = await fetch('/api/trusted-commands', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTrustedCommands((prev) => prev.filter((item) => item.key !== key));
      toast.success(t('trustedCommandsRevoked'));
    } catch {
      toast.error(tc('error'));
    } finally {
      setRevokingKey(null);
    }
  };

  const handleClearTrustedCommands = async () => {
    setRevokingKey('__all__');
    try {
      const res = await fetch('/api/trusted-commands', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clearAll: true }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTrustedCommands([]);
      toast.success(t('trustedCommandsCleared'));
    } catch {
      toast.error(tc('error'));
    } finally {
      setRevokingKey(null);
    }
  };

  const electronStartupAPI = getElectronStartupAPI();
  const isMacElectron = isElectron && electronStartupAPI?.platform === 'darwin';
  const canManageStartup = isElectron
    && isMacElectron
    && typeof electronStartupAPI?.getServerLaunchAgentStatus === 'function'
    && typeof electronStartupAPI?.setServerLaunchAgentEnabled === 'function';

  useEffect(() => {
    if (!canManageStartup) return;
    const api = getElectronStartupAPI();
    if (typeof api?.getServerLaunchAgentStatus !== 'function') return;
    let cancelled = false;
    api.getServerLaunchAgentStatus()
      .then((status) => {
        if (!cancelled) setStartupStatus(status);
      })
      .catch(() => {
        if (!cancelled) {
          setStartupStatus({
            supported: false,
            enabled: false,
            loaded: false,
            stale: false,
            path: '',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [canManageStartup]);

  const handleStartupChange = async (enabled: boolean) => {
    if (!canManageStartup) return;
    const api = getElectronStartupAPI();
    if (typeof api?.setServerLaunchAgentEnabled !== 'function') return;
    setStartupBusy(true);
    try {
      const status = await api.setServerLaunchAgentEnabled(enabled);
      setStartupStatus(status);
      toast.success(enabled ? t('startupEnabled') : t('startupDisabled'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tc('error'));
    } finally {
      setStartupBusy(false);
    }
  };

  const handleCleanUploads = async () => {
    setIsCleaningUploads(true);
    try {
      const res = await fetch('/api/uploads/cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'all' }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { deleted: number };
      if (data.deleted > 0) {
        toast.success(t('attachedImagesCleaned', { count: data.deleted }));
      } else {
        toast.info(t('attachedImagesNothing'));
      }
    } catch {
      toast.error(tc('error'));
    } finally {
      setIsCleaningUploads(false);
    }
  };

  const [pendingNetworkAccess, setPendingNetworkAccess] = useState(networkAccess);
  useEffect(() => {
    setPendingNetworkAccess(networkAccess);
  }, [networkAccess]);
  const hasNetworkAccessChange = pendingNetworkAccess !== networkAccess;
  const needsRestart = bindHostIsLocal && pendingNetworkAccess !== 'localhost';

  const handleSaveNetworkAccess = () => {
    setNetworkAccess(pendingNetworkAccess);
    toast.success(needsRestart ? t('restartRequired') : tc('saved'));
  };

  const handleReset = () => {
    window.location.href = '/reset';
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-start gap-2">
          <Network className="mt-0.5 h-4 w-4 text-muted-foreground" />
          <div className="flex-1 space-y-0.5">
            <p className="text-sm font-medium">{t('networkAccess')}</p>
            <p className="text-sm text-muted-foreground">
              {hostEnvLocked ? t('networkAccessLocked') : t('networkAccessDescription')}
            </p>
          </div>
        </div>
        <RadioGroup
          value={pendingNetworkAccess}
          onValueChange={(v) => setPendingNetworkAccess(v as typeof pendingNetworkAccess)}
          disabled={hostEnvLocked}
          className="gap-2"
        >
          {(['localhost', 'tailscale', 'all'] as const).map((opt) => (
            <label
              key={opt}
              htmlFor={`network-access-${opt}`}
              className="flex cursor-pointer items-start gap-3 rounded-md border bg-background px-3 py-2.5 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
              aria-disabled={hostEnvLocked || undefined}
            >
              <RadioGroupItem value={opt} id={`network-access-${opt}`} className="mt-0.5" />
              <div className="flex-1 space-y-0.5">
                <p className="text-sm font-medium">{t(`networkAccessOptions.${opt}.label`)}</p>
                <p className="text-xs text-muted-foreground">{t(`networkAccessOptions.${opt}.description`)}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
        {!hostEnvLocked && (
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {needsRestart ? t('restartRequired') : ''}
            </p>
            <Button
              size="sm"
              onClick={handleSaveNetworkAccess}
              disabled={!hasNetworkAccessChange}
            >
              {tc('save')}
            </Button>
          </div>
        )}
      </div>

      {isMacElectron && (
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <Label htmlFor="server-startup" className="text-sm font-medium">
              {t('startServerAtLogin')}
            </Label>
            <p className="text-sm text-muted-foreground">
              {startupStatus?.supported === false
                ? t('startServerAtLoginUnsupported')
                : t('startServerAtLoginDescription')}
            </p>
          </div>
          <Switch
            id="server-startup"
            checked={!!(startupStatus?.enabled || startupStatus?.stale)}
            onCheckedChange={handleStartupChange}
            disabled={!canManageStartup || startupBusy || (!startupStatus?.supported && !startupStatus?.stale)}
          />
        </div>
      )}

      {isElectron && (
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="system-resources" className="text-sm font-medium">
              {t('showResources')}
            </Label>
            <p className="text-sm text-muted-foreground">
              {t('showResourcesDescription')}
            </p>
          </div>
          <Switch
            id="system-resources"
            checked={systemResourcesEnabled}
            onCheckedChange={setSystemResourcesEnabled}
          />
        </div>
      )}

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-2">
          <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{t('attachedImages')}</p>
            <p className="text-sm text-muted-foreground">{t('attachedImagesDescription')}</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0 gap-1.5"
          onClick={handleCleanUploads}
          disabled={isCleaningUploads}
        >
          <Trash2 className="h-3.5 w-3.5" />
          {t('cleanAttachedImages')}
        </Button>
      </div>

      {trustedCommands.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{t('trustedCommands')}</p>
                <p className="text-sm text-muted-foreground">{t('trustedCommandsDescription')}</p>
              </div>
            </div>
            {trustedCommands.length > 1 && (
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                disabled={revokingKey !== null}
                onClick={handleClearTrustedCommands}
              >
                {t('trustedCommandsClearAll')}
              </Button>
            )}
          </div>
          <div className="space-y-2">
            {trustedCommands.map((entry) => (
              <div
                key={entry.key}
                className="flex flex-col gap-2 rounded-md border bg-background px-3 py-2.5 md:flex-row md:items-center md:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-muted px-1.5 py-0.5 font-medium text-foreground">
                      {entry.kind === 'worktree-post-create'
                        ? t('commandApprovalWorktreeKind')
                        : t('commandApprovalStatuslineKind')}
                    </span>
                    <span className="truncate font-mono text-muted-foreground" title={entry.scopePath}>
                      {entry.scopePath}
                    </span>
                  </div>
                  <p className="truncate font-mono text-xs text-foreground" title={entry.command}>
                    {entry.command}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  disabled={revokingKey !== null}
                  onClick={() => handleRevokeTrustedCommand(entry.key)}
                >
                  {t('trustedCommandsRevoke')}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium">{t('tmuxReset')}</p>
          <p className="text-sm text-muted-foreground">
            {t('tmuxResetDescription', { action: isElectron ? t('restartApp') : t('restartServer') })}
          </p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button variant="destructive" size="sm" className="shrink-0 gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" />
                {tc('reset')}
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('tmuxReset')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('tmuxResetConfirm')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{tc('cancel')}</AlertDialogCancel>
              <AlertDialogAction
                className="bg-ui-red hover:bg-ui-red/80"
                onClick={handleReset}
              >
                {tc('reset')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default SystemTab;
