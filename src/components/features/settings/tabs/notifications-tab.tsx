import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { MonitorSmartphone, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import useConfigStore from '@/hooks/use-config-store';
import { TOAST_POSITIONS, type TToastPosition } from '@/lib/toast-position';
import { getEndpoint } from '@/hooks/use-web-push';

const ToastPositionSelect = ({
  value,
  onChange,
  ariaLabel,
}: {
  value: TToastPosition;
  onChange: (v: TToastPosition) => void;
  ariaLabel: string;
}) => {
  const t = useTranslations('settings.notification');
  const items = TOAST_POSITIONS.map((p) => ({ label: t(`positions.${p}`), value: p }));
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(v) => v && onChange(v as TToastPosition)}
    >
      <SelectTrigger aria-label={ariaLabel} className="min-w-[160px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((it) => (
          <SelectItem key={it.value} value={it.value}>
            {it.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

const deviceLabelFromEndpoint = (endpoint: string): string => {
  try {
    const host = new URL(endpoint).host;
    if (host.includes('apple')) return 'Apple';
    if (host.includes('fcm') || host.includes('google')) return 'Chrome / Android';
    if (host.includes('mozilla')) return 'Firefox';
    if (host.includes('windows') || host.includes('wns')) return 'Windows';
    return host;
  } catch {
    return 'Unknown';
  }
};

const NotificationsTab = () => {
  const t = useTranslations('settings.notification');
  const notificationsEnabled = useConfigStore((state) => state.notificationsEnabled);
  const setNotificationsEnabled = useConfigStore((state) => state.setNotificationsEnabled);
  const toastOnCompleteEnabled = useConfigStore((state) => state.toastOnCompleteEnabled);
  const setToastOnCompleteEnabled = useConfigStore((state) => state.setToastOnCompleteEnabled);
  const toastDuration = useConfigStore((state) => state.toastDuration);
  const setToastDuration = useConfigStore((state) => state.setToastDuration);
  const toastPositionDesktop = useConfigStore((state) => state.toastPositionDesktop);
  const setToastPositionDesktop = useConfigStore((state) => state.setToastPositionDesktop);
  const toastPositionMobile = useConfigStore((state) => state.toastPositionMobile);
  const setToastPositionMobile = useConfigStore((state) => state.setToastPositionMobile);

  const [durationDraft, setDurationDraft] = useState<string | null>(null);
  const durationInput = durationDraft ?? String(Math.round(toastDuration / 1000));

  const [devices, setDevices] = useState<{ endpoint: string }[]>([]);
  const [currentEndpoint, setCurrentEndpoint] = useState<string | null>(null);

  const fetchDevices = useCallback(async (): Promise<{ endpoint: string }[]> => {
    try {
      const res = await fetch('/api/push/subscribe');
      const data = await res.json();
      return Array.isArray(data.devices) ? data.devices : [];
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    fetchDevices().then(setDevices);
    getEndpoint().then(setCurrentEndpoint);
  }, [fetchDevices]);

  const removeDevice = async (endpoint: string) => {
    try {
      await fetch('/api/push/subscribe', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint }),
      });
      toast.success(t('deviceRemoved'));
      setDevices(await fetchDevices());
    } catch {
      toast.error(t('deviceRemoveFailed'));
    }
  };

  const commitDuration = () => {
    const parsed = Number(durationDraft);
    setDurationDraft(null);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.min(60, Math.max(1, Math.round(parsed)));
    const ms = clamped * 1000;
    if (ms !== toastDuration) setToastDuration(ms);
  };

  const showWebPushHint = typeof window !== 'undefined'
    && !((window as unknown as Record<string, unknown>).electronAPI)
    && !('PushManager' in window);

  const showDeniedHint = typeof window !== 'undefined'
    && !((window as unknown as Record<string, unknown>).electronAPI)
    && 'Notification' in window
    && Notification.permission === 'denied';

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="notifications-enabled" className="text-sm font-medium">
              {t('enable')}
            </Label>
            <p className="text-sm text-muted-foreground">
              {t('enableDescription')}
            </p>
          </div>
          <Switch
            id="notifications-enabled"
            checked={notificationsEnabled}
            onCheckedChange={setNotificationsEnabled}
            disabled={showWebPushHint || showDeniedHint}
          />
        </div>
        {showDeniedHint && (
          <p className="text-sm text-destructive">{t('permissionDenied')}</p>
        )}
        {showWebPushHint && (
          <p className="text-sm text-muted-foreground">{t('notSupported')}</p>
        )}
      </div>

      {devices.length > 0 && (
        <div className="space-y-4 border-t pt-6">
          <div>
            <p className="text-sm font-medium">{t('devicesSection')}</p>
            <p className="text-sm text-muted-foreground">{t('devicesSectionDescription')}</p>
          </div>
          <div className="space-y-2">
            {devices.map((d) => {
              const isCurrent = !!currentEndpoint && d.endpoint === currentEndpoint;
              return (
                <div
                  key={d.endpoint}
                  className="flex items-center justify-between gap-3 rounded-md border px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <MonitorSmartphone className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="truncate text-sm">{deviceLabelFromEndpoint(d.endpoint)}</span>
                    {isCurrent && (
                      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        {t('deviceThis')}
                      </span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => removeDevice(d.endpoint)}
                    aria-label={t('deviceRemove')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-4 border-t pt-6">
        <div>
          <p className="text-sm font-medium">{t('toastSection')}</p>
          <p className="text-sm text-muted-foreground">{t('toastSectionDescription')}</p>
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="toast-enabled" className="text-sm font-medium">
              {t('toastEnable')}
            </Label>
            <p className="text-sm text-muted-foreground">{t('toastEnableDescription')}</p>
          </div>
          <Switch
            id="toast-enabled"
            checked={toastOnCompleteEnabled}
            onCheckedChange={setToastOnCompleteEnabled}
          />
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium">{t('toastDuration')}</p>
            <p className="text-sm text-muted-foreground">{t('toastDurationDescription')}</p>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              max={60}
              step={1}
              value={durationInput}
              onChange={(e) => setDurationDraft(e.target.value)}
              onBlur={commitDuration}
              onKeyDown={(e) => {
                if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
              }}
              disabled={!toastOnCompleteEnabled}
              className="h-8 w-20 text-sm"
            />
            <span className="text-sm text-muted-foreground">{t('toastDurationUnit')}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium">{t('toastPositionDesktop')}</p>
            <p className="text-sm text-muted-foreground">{t('toastPositionDesktopDescription')}</p>
          </div>
          <ToastPositionSelect
            value={toastPositionDesktop}
            onChange={setToastPositionDesktop}
            ariaLabel={t('toastPositionDesktop')}
          />
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium">{t('toastPositionMobile')}</p>
            <p className="text-sm text-muted-foreground">{t('toastPositionMobileDescription')}</p>
          </div>
          <ToastPositionSelect
            value={toastPositionMobile}
            onChange={setToastPositionMobile}
            ariaLabel={t('toastPositionMobile')}
          />
        </div>
      </div>
    </div>
  );
};

export default NotificationsTab;
