import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ImageIcon, Network, RotateCcw, Trash2 } from 'lucide-react';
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
