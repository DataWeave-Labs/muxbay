import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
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
import { cn } from '@/lib/utils';
import useConfigStore from '@/hooks/use-config-store';

const CSS_VARIABLE_GROUPS = [
  {
    label: 'Surface',
    vars: ['--background', '--card', '--popover', '--muted', '--secondary', '--accent', '--sidebar'],
  },
  {
    label: 'Text',
    vars: ['--foreground', '--card-foreground', '--popover-foreground', '--muted-foreground', '--secondary-foreground', '--accent-foreground', '--sidebar-foreground'],
  },
  {
    label: 'Interactive',
    vars: ['--primary', '--primary-foreground', '--destructive'],
  },
  {
    label: 'Border',
    vars: ['--border', '--input', '--ring'],
  },
  {
    label: 'Palette',
    vars: ['--ui-blue', '--ui-teal', '--ui-coral', '--ui-amber', '--ui-purple', '--ui-pink', '--ui-green', '--ui-gray', '--ui-red'],
  },
  {
    label: 'Semantic',
    vars: ['--positive', '--negative', '--accent-color', '--brand', '--focus-indicator', '--claude-active'],
  },
] as const;

const AppearanceTab = () => {
  const t = useTranslations('settings.appearance');
  const tc = useTranslations('common');
  const customCSS = useConfigStore((s) => s.customCSS);
  const setCustomCSS = useConfigStore((s) => s.setCustomCSS);
  const tabStatusColorsEnabled = useConfigStore((s) => s.tabStatusColorsEnabled);
  const setTabStatusColorsEnabled = useConfigStore((s) => s.setTabStatusColorsEnabled);
  const [localCSS, setLocalCSS] = useState(customCSS);
  const [showVars, setShowVars] = useState(false);

  useEffect(() => {
    setLocalCSS(customCSS);
  }, [customCSS]);

  const isDirty = localCSS !== customCSS;

  const handleApply = () => {
    setCustomCSS(localCSS);
    toast.success(t('applied'));
  };

  const handleReset = () => {
    setLocalCSS('');
    setCustomCSS('');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-0.5">
          <Label htmlFor="tab-status-colors" className="text-sm font-medium">
            {t('tabStatusColors')}
          </Label>
          <p className="text-sm text-muted-foreground">{t('tabStatusColorsDescription')}</p>
        </div>
        <Switch
          id="tab-status-colors"
          checked={tabStatusColorsEnabled}
          onCheckedChange={setTabStatusColorsEnabled}
        />
      </div>

      <div>
        <p className="text-sm font-medium">{t('customCSS')}</p>
        <p className="text-sm text-muted-foreground">{t('customCSSDescription')}</p>
      </div>

      <textarea
        className="h-56 w-full resize-y rounded-md border border-input bg-muted/30 p-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground/40 focus:border-ring focus:outline-none"
        placeholder={t('placeholder')}
        value={localCSS}
        onChange={(e) => setLocalCSS(e.target.value)}
        spellCheck={false}
      />

      <div className="flex items-center justify-between">
        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button variant="outline" size="sm" disabled={!customCSS}>
                {t('reset')}
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('reset')}</AlertDialogTitle>
              <AlertDialogDescription>{t('resetConfirm')}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{tc('cancel')}</AlertDialogCancel>
              <AlertDialogAction onClick={handleReset}>{t('reset')}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button size="sm" disabled={!isDirty} onClick={handleApply}>
          {t('apply')}
        </Button>
      </div>

      <div>
        <button
          type="button"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          aria-expanded={showVars}
          onClick={() => setShowVars(!showVars)}
        >
          <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', showVars && 'rotate-180')} />
          {t('availableVariables')}
        </button>
        {showVars && (
          <div className="mt-2 space-y-3">
            {CSS_VARIABLE_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="mb-1 text-[11px] font-medium text-muted-foreground">{group.label}</p>
                <div className="flex flex-wrap gap-1">
                  {group.vars.map((v) => (
                    <code key={v} className="rounded bg-muted px-1.5 py-0.5 text-[11px]">{v}</code>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AppearanceTab;
