import { useTranslations } from 'next-intl';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import useConfigStore, { type TGitAskProvider, type TNoteSummaryProvider } from '@/hooks/use-config-store';

const AgentTab = () => {
  const t = useTranslations('settings.claude');
  const dangerouslySkipPermissions = useConfigStore((state) => state.dangerouslySkipPermissions);
  const setDangerouslySkipPermissions = useConfigStore((state) => state.setDangerouslySkipPermissions);
  const claudeShowTerminal = useConfigStore((state) => state.claudeShowTerminal);
  const setClaudeShowTerminal = useConfigStore((state) => state.setClaudeShowTerminal);
  const gitAskProvider = useConfigStore((state) => state.gitAskProvider);
  const setGitAskProvider = useConfigStore((state) => state.setGitAskProvider);
  const noteSummaryProvider = useConfigStore((state) => state.noteSummaryProvider);
  const setNoteSummaryProvider = useConfigStore((state) => state.setNoteSummaryProvider);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="skip-permissions" className="text-sm font-medium">
            {t('skipPermissions')}
          </Label>
          <p className="text-sm text-muted-foreground">
            {t('skipPermissionsDescription')}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-muted-foreground">
            <span>
              Claude: <code className="rounded bg-muted px-1 py-0.5 font-mono">--dangerously-skip-permissions</code>
            </span>
            <span>
              Codex: <code className="rounded bg-muted px-1 py-0.5 font-mono">--yolo</code>
            </span>
            <span>
              Gemini: <code className="rounded bg-muted px-1 py-0.5 font-mono">--dangerously-skip-permissions</code>
            </span>
          </div>
        </div>
        <Switch
          id="skip-permissions"
          checked={dangerouslySkipPermissions}
          onCheckedChange={setDangerouslySkipPermissions}
        />
      </div>
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="show-terminal" className="text-sm font-medium">
            {t('showTerminal')}
          </Label>
          <p className="text-sm text-muted-foreground">
            {t('showTerminalDescription')}
          </p>
        </div>
        <Switch
          id="show-terminal"
          checked={claudeShowTerminal}
          onCheckedChange={setClaudeShowTerminal}
        />
      </div>
      <div className="space-y-3">
        <div className="space-y-0.5">
          <p className="text-sm font-medium">{t('gitAskProvider')}</p>
          <p className="text-sm text-muted-foreground">{t('gitAskProviderDescription')}</p>
        </div>
        <RadioGroup
          value={gitAskProvider}
          onValueChange={(value) => setGitAskProvider(value as TGitAskProvider)}
          className="grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {(['claude', 'codex', 'agy'] as const).map((provider) => (
            <Label
              key={provider}
              htmlFor={`git-ask-provider-${provider}`}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-normal',
                gitAskProvider === provider && 'border-foreground/30 bg-accent',
              )}
            >
              <RadioGroupItem id={`git-ask-provider-${provider}`} value={provider} />
              {t(`gitAskProviderOptions.${provider}`)}
            </Label>
          ))}
        </RadioGroup>
      </div>
      <div className="space-y-3">
        <div className="space-y-0.5">
          <p className="text-sm font-medium">{t('noteSummaryProvider')}</p>
          <p className="text-sm text-muted-foreground">{t('noteSummaryProviderDescription')}</p>
        </div>
        <RadioGroup
          value={noteSummaryProvider}
          onValueChange={(value) => setNoteSummaryProvider(value as TNoteSummaryProvider)}
          className="grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {(['claude', 'codex', 'agy'] as const).map((provider) => (
            <Label
              key={provider}
              htmlFor={`note-summary-provider-${provider}`}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-normal',
                noteSummaryProvider === provider && 'border-foreground/30 bg-accent',
              )}
            >
              <RadioGroupItem id={`note-summary-provider-${provider}`} value={provider} />
              {t(`noteSummaryProviderOptions.${provider}`)}
            </Label>
          ))}
        </RadioGroup>
      </div>
    </div>
  );
};

export default AgentTab;
