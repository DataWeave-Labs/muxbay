import { useCallback, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { nanoid } from 'nanoid';
import { AlertCircle, GitBranch, Pencil, Plus, Terminal, Trash2 } from 'lucide-react';
import ClaudeCodeIcon from '@/components/icons/claude-code-icon';
import OpenAIIcon from '@/components/icons/openai-icon';
import PiIcon from '@/components/icons/pi-icon';
import GeminiIcon from '@/components/icons/gemini-icon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import useCliProfiles from '@/hooks/use-cli-profiles';
import {
  CLI_PROFILE_BASE_PROVIDERS,
  CLI_PROFILE_PRESETS,
  validateCliProfileInput,
  type ICliProfile,
  type ICliProfilePreset,
  type TCliProfileBaseProvider,
} from '@/lib/cli-profiles-utils';

interface IProfileFormState {
  mode: 'add' | 'edit';
  id?: string;
  name: string;
  baseProvider: TCliProfileBaseProvider;
  command: string;
  defaultPrompt: string;
  defaultWorktree: boolean;
  enabled: boolean;
}

export const renderProfileProviderIcon = (
  baseProvider: TCliProfileBaseProvider,
  className = 'h-4 w-4 shrink-0',
) => {
  switch (baseProvider) {
    case 'claude': return <ClaudeCodeIcon className={className} />;
    case 'codex': return <OpenAIIcon className={className} />;
    case 'agy': return <GeminiIcon className={className} />;
    case 'pi':
    case 'omp': return <PiIcon className={className} />;
    case 'custom':
    default: return <Terminal className={`${className} text-muted-foreground`} />;
  }
};

const EMPTY_FORM: IProfileFormState = {
  mode: 'add',
  name: '',
  baseProvider: 'claude',
  command: '',
  defaultPrompt: '',
  defaultWorktree: false,
  enabled: true,
};

const CliProfilesSettings = () => {
  const t = useTranslations('settings.cliProfiles');
  const tc = useTranslations('common');
  const uid = useId();
  const { profiles, addProfile, updateProfile, deleteProfile, toggleProfile } = useCliProfiles();

  const [form, setForm] = useState<IProfileFormState | null>(null);
  const [touched, setTouched] = useState<{ name: boolean; command: boolean }>({ name: false, command: false });
  const [submitted, setSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const commandInputRef = useRef<HTMLInputElement>(null);

  const providerOptions = CLI_PROFILE_BASE_PROVIDERS.map((p) => ({
    value: p,
    label: t(`providers.${p}`),
  }));

  const validationErrors = form
    ? validateCliProfileInput({
        name: form.name,
        baseProvider: form.baseProvider,
        command: form.command,
      })
    : {};

  const showNameError = Boolean(validationErrors.name && (touched.name || submitted));
  const showCommandError = Boolean(validationErrors.command && (touched.command || submitted));

  const formatErrorMessage = useCallback(
    (code?: string): string => {
      switch (code) {
        case 'name-required': return t('errors.nameRequired');
        case 'name-too-long': return t('errors.nameTooLong');
        case 'command-required': return t('errors.commandRequired');
        case 'command-newline': return t('errors.commandNewline');
        case 'command-invalid': return t('errors.commandRequired');
        default: return '';
      }
    },
    [t],
  );

  const openAddForm = () => {
    setForm({ ...EMPTY_FORM });
    setTouched({ name: false, command: false });
    setSubmitted(false);
    requestAnimationFrame(() => nameInputRef.current?.focus());
  };

  const openPresetForm = (preset: ICliProfilePreset) => {
    setForm({
      mode: 'add',
      name: preset.name,
      baseProvider: preset.baseProvider,
      command: preset.command,
      defaultPrompt: preset.defaultPrompt ?? '',
      defaultWorktree: Boolean(preset.defaultWorktree),
      enabled: true,
    });
    setTouched({ name: false, command: false });
    setSubmitted(false);
    requestAnimationFrame(() => nameInputRef.current?.focus());
  };

  const openEditForm = (p: ICliProfile) => {
    setForm({
      mode: 'edit',
      id: p.id,
      name: p.name,
      baseProvider: p.baseProvider,
      command: p.command,
      defaultPrompt: p.defaultPrompt ?? '',
      defaultWorktree: p.defaultWorktree === true,
      enabled: p.enabled,
    });
    setTouched({ name: false, command: false });
    setSubmitted(false);
    requestAnimationFrame(() => nameInputRef.current?.focus());
  };

  const closeForm = () => {
    setForm(null);
    setTouched({ name: false, command: false });
    setSubmitted(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form || isSaving) return;

    setSubmitted(true);
    const errors = validateCliProfileInput({
      name: form.name,
      baseProvider: form.baseProvider,
      command: form.command,
    });

    if (errors.name) {
      nameInputRef.current?.focus();
      return;
    }
    if (errors.command) {
      commandInputRef.current?.focus();
      return;
    }

    const profile: ICliProfile = {
      id: form.mode === 'edit' && form.id ? form.id : `prof-${nanoid(8)}`,
      name: form.name.trim(),
      baseProvider: form.baseProvider,
      command: form.command.trim(),
      ...(form.defaultPrompt.trim() ? { defaultPrompt: form.defaultPrompt.trim() } : {}),
      defaultWorktree: form.defaultWorktree,
      enabled: form.enabled,
    };

    setIsSaving(true);
    try {
      const ok = form.mode === 'edit'
        ? await updateProfile(profile)
        : await addProfile(profile);
      if (ok) closeForm();
    } finally {
      setIsSaving(false);
    }
  };

  const nameId = `${uid}-name`;
  const nameErrorId = `${uid}-name-error`;
  const providerId = `${uid}-provider`;
  const commandId = `${uid}-command`;
  const commandHintId = `${uid}-command-hint`;
  const commandErrorId = `${uid}-command-error`;
  const promptId = `${uid}-prompt`;
  const worktreeId = `${uid}-worktree`;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium">{t('title')}</p>
        <p className="text-sm text-muted-foreground">{t('description')}</p>
      </div>

      {profiles.length > 0 ? (
        <div className="divide-y overflow-hidden rounded-lg border">
          {profiles.map((p) => (
            <div key={p.id} className="flex items-center gap-3 bg-background px-3 py-2.5">
              {renderProfileProviderIcon(p.baseProvider)}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  {p.defaultWorktree && (
                    <span
                      className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                      title={t('worktreeBadgeTitle')}
                    >
                      <GitBranch className="h-2.5 w-2.5" />
                      {t('worktreeBadge')}
                    </span>
                  )}
                </div>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  {p.baseProvider === 'custom'
                    ? p.command
                    : `${t(`providers.${p.baseProvider}`)}${p.command ? ` ${p.command}` : ''}`}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                  aria-label={t('editProfile')}
                  onClick={() => openEditForm(p)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-ui-red hover:text-ui-red/80"
                  aria-label={t('deleteTitle')}
                  onClick={() => setDeleteTargetId(p.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
                <Switch
                  checked={p.enabled}
                  aria-label={p.name}
                  onCheckedChange={(checked) => void toggleProfile(p.id, checked)}
                />
              </div>
            </div>
          ))}
        </div>
      ) : !form && (
        <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          {t('empty')}
        </p>
      )}

      {form && (
        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border bg-muted/20 p-4"
        >
          <p className="text-sm font-medium">
            {form.mode === 'add' ? t('addProfile') : t('editProfile')}
          </p>

          <div className="space-y-1.5">
            <label htmlFor={nameId} className="block text-xs font-medium text-foreground">
              {t('nameLabel')} <span aria-hidden="true" className="text-destructive">*</span>
            </label>
            <Input
              ref={nameInputRef}
              id={nameId}
              name="profileName"
              required
              maxLength={60}
              value={form.name}
              aria-invalid={showNameError ? 'true' : 'false'}
              aria-describedby={showNameError ? nameErrorId : undefined}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
              placeholder={t('namePlaceholder')}
            />
            {showNameError && (
              <p id={nameErrorId} className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{formatErrorMessage(validationErrors.name)}</span>
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={providerId} className="block text-xs font-medium text-foreground">
              {t('providerLabel')}
            </label>
            <Select
              items={providerOptions}
              value={form.baseProvider}
              onValueChange={(value) => {
                if (!value) return;
                setForm({ ...form, baseProvider: value as TCliProfileBaseProvider });
              }}
            >
              <SelectTrigger id={providerId} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {providerOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <span className="flex items-center gap-2">
                      {renderProfileProviderIcon(opt.value)}
                      <span>{opt.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={commandId} className="block text-xs font-medium text-foreground">
              {form.baseProvider === 'custom' ? t('commandLabel') : t('extraFlagsLabel')}
              {form.baseProvider === 'custom' && (
                <span aria-hidden="true" className="ml-1 text-destructive">*</span>
              )}
            </label>
            <p id={commandHintId} className="text-xs text-muted-foreground">
              {form.baseProvider === 'custom' ? t('commandHint') : t('extraFlagsHint')}
            </p>
            <Input
              ref={commandInputRef}
              id={commandId}
              name="profileCommand"
              required={form.baseProvider === 'custom'}
              value={form.command}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              className="font-mono text-xs"
              aria-invalid={showCommandError ? 'true' : 'false'}
              aria-describedby={showCommandError ? `${commandHintId} ${commandErrorId}` : commandHintId}
              onChange={(e) => setForm({ ...form, command: e.target.value })}
              onBlur={() => setTouched((prev) => ({ ...prev, command: true }))}
              placeholder={form.baseProvider === 'custom' ? t('commandPlaceholder') : t('extraFlagsPlaceholder')}
            />
            {showCommandError && (
              <p id={commandErrorId} className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{formatErrorMessage(validationErrors.command)}</span>
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={promptId} className="block text-xs font-medium text-foreground">
              {t('defaultPromptLabel')}
            </label>
            <Textarea
              id={promptId}
              name="defaultPrompt"
              rows={2}
              value={form.defaultPrompt}
              onChange={(e) => setForm({ ...form, defaultPrompt: e.target.value })}
              placeholder={t('defaultPromptPlaceholder')}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <Label htmlFor={worktreeId} className="text-xs font-medium">
              {t('defaultWorktreeLabel')}
            </Label>
            <Switch
              id={worktreeId}
              checked={form.defaultWorktree}
              onCheckedChange={(checked) => setForm({ ...form, defaultWorktree: checked })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" size="sm" onClick={closeForm}>
              {tc('cancel')}
            </Button>
            <Button type="submit" size="sm" disabled={isSaving}>
              {tc('save')}
            </Button>
          </div>
        </form>
      )}

      {!form && (
        <div className="space-y-3">
          <Button type="button" variant="outline" size="sm" onClick={openAddForm}>
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            {t('addButton')}
          </Button>
          <div className="space-y-1.5 rounded-lg border bg-muted/20 p-3">
            <p className="text-xs font-medium text-foreground">{t('presetsTitle')}</p>
            <p className="text-[11px] text-muted-foreground">{t('presetsHint')}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {CLI_PROFILE_PRESETS.map((preset) => (
                <Button
                  key={preset.key}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1.5 px-2.5 text-xs font-normal"
                  onClick={() => openPresetForm(preset)}
                >
                  {renderProfileProviderIcon(preset.baseProvider, 'h-3.5 w-3.5 shrink-0')}
                  <span>{preset.name}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      <AlertDialog open={!!deleteTargetId} onOpenChange={(open) => !open && setDeleteTargetId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('deleteDescription')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tc('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-ui-red hover:bg-ui-red/80"
              onClick={() => {
                if (deleteTargetId) {
                  void deleteProfile(deleteTargetId);
                  setDeleteTargetId(null);
                }
              }}
            >
              {tc('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CliProfilesSettings;
