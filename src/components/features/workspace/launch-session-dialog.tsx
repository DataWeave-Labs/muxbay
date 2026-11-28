import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { AlertCircle, GitBranch, Settings2, Sparkles, Terminal } from 'lucide-react';
import { toast } from 'sonner';
import ClaudeCodeIcon from '@/components/icons/claude-code-icon';
import OpenAIIcon from '@/components/icons/openai-icon';
import PiIcon from '@/components/icons/pi-icon';
import GeminiIcon from '@/components/icons/gemini-icon';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ICreateTabOptions } from '@/hooks/use-layout';
import useCliProfiles from '@/hooks/use-cli-profiles';
import useConfigStore from '@/hooks/use-config-store';
import type { TAgentInstallProvider } from '@/hooks/use-agent-install-check';
import { buildClaudeLaunchCommand } from '@/lib/providers/claude/client';
import { fetchCodexLaunchCommand } from '@/lib/providers/codex/client';
import { fetchPiLaunchCommand } from '@/lib/providers/pi/client';
import { fetchOmpLaunchCommand } from '@/lib/providers/omp/client';
import { fetchAgyLaunchCommand } from '@/lib/providers/agy/client';
import {
  panelTypeForBaseProvider,
  resolveProfileLaunchCommand,
  type ICliProfile,
  type TCliProfileBaseProvider,
} from '@/lib/cli-profiles-utils';
import {
  isValidGitBranchName,
  suggestBranchNameFromPrompt,
  type IGitRepoInfo,
} from '@/lib/git-worktree-utils';
import type { TPanelType } from '@/types/terminal';

type TBuiltinTarget = 'claude' | 'codex' | 'agy' | 'pi' | 'omp' | 'terminal';

const BUILTIN_TARGETS: TBuiltinTarget[] = ['claude', 'codex', 'agy', 'pi', 'omp', 'terminal'];

const panelTypeForTarget = (target: TBuiltinTarget | ICliProfile): TPanelType => {
  if (typeof target !== 'string') return panelTypeForBaseProvider(target.baseProvider);
  if (target === 'terminal') return 'terminal';
  return panelTypeForBaseProvider(target);
};

export const resolveBaseLaunchCommand = async (
  base: TCliProfileBaseProvider,
  wsId: string | null | undefined,
  ensureAgentInstalled: (provider: TAgentInstallProvider) => Promise<boolean>,
): Promise<string | null> => {
  if (base === 'custom') return '';
  if (!await ensureAgentInstalled(base)) return null;
  switch (base) {
    case 'claude':
      return buildClaudeLaunchCommand({
        workspaceId: wsId,
        dangerouslySkipPermissions: useConfigStore.getState().dangerouslySkipPermissions,
      });
    case 'codex':
      return await fetchCodexLaunchCommand(wsId);
    case 'agy':
      return await fetchAgyLaunchCommand(wsId);
    case 'pi':
      return await fetchPiLaunchCommand(wsId);
    case 'omp':
      return await fetchOmpLaunchCommand(wsId);
    default:
      return '';
  }
};

interface ILaunchSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string | null;
  initialProfileId?: string | null;
  initialBuiltin?: TBuiltinTarget;
  ensureAgentInstalled: (provider: TAgentInstallProvider) => Promise<boolean>;
  onLaunch: (panelType?: TPanelType, options?: ICreateTabOptions) => void | Promise<void>;
}

const renderBuiltinIcon = (target: TBuiltinTarget) => {
  switch (target) {
    case 'claude': return <ClaudeCodeIcon className="h-3.5 w-3.5 shrink-0" />;
    case 'codex': return <OpenAIIcon className="h-3.5 w-3.5 shrink-0" />;
    case 'agy': return <GeminiIcon className="h-3.5 w-3.5 shrink-0" />;
    case 'pi':
    case 'omp': return <PiIcon className="h-3.5 w-3.5 shrink-0" />;
    case 'terminal':
    default: return <Terminal className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />;
  }
};

const LaunchSessionDialog = ({
  open,
  onOpenChange,
  workspaceId,
  initialProfileId,
  initialBuiltin = 'claude',
  ensureAgentInstalled,
  onLaunch,
}: ILaunchSessionDialogProps) => {
  const t = useTranslations('terminal.launchSession');
  const tsProfiles = useTranslations('settings.cliProfiles');
  const tc = useTranslations('common');
  const uid = useId();
  const { enabledProfiles } = useCliProfiles();

  const [selectedValue, setSelectedValue] = useState<string>('builtin:claude');
  const [prompt, setPrompt] = useState('');
  const [useWorktree, setUseWorktree] = useState(false);
  const [baseBranch, setBaseBranch] = useState('');
  const [branchName, setBranchName] = useState('');
  const [useExistingBranch, setUseExistingBranch] = useState(false);
  const [tabName, setTabName] = useState('');
  const [repoInfo, setRepoInfo] = useState<IGitRepoInfo | null>(null);
  const [repoLoading, setRepoLoading] = useState(false);
  const [branchTouched, setBranchTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const branchInputRef = useRef<HTMLInputElement>(null);

  const selectedProfile = useMemo(() => {
    if (!selectedValue.startsWith('profile:')) return null;
    const id = selectedValue.slice('profile:'.length);
    return enabledProfiles.find((p) => p.id === id) ?? null;
  }, [enabledProfiles, selectedValue]);

  const selectedBuiltin: TBuiltinTarget = useMemo(() => {
    if (selectedProfile) {
      return selectedProfile.baseProvider === 'custom' ? 'terminal' : selectedProfile.baseProvider;
    }
    const raw = selectedValue.startsWith('builtin:') ? selectedValue.slice('builtin:'.length) : initialBuiltin;
    return (BUILTIN_TARGETS.includes(raw as TBuiltinTarget) ? raw : 'claude') as TBuiltinTarget;
  }, [initialBuiltin, selectedProfile, selectedValue]);

  useEffect(() => {
    if (!open) return;
    if (initialProfileId) {
      const prof = enabledProfiles.find((p) => p.id === initialProfileId);
      setSelectedValue(`profile:${initialProfileId}`);
      setPrompt(prof?.defaultPrompt ?? '');
      setUseWorktree(Boolean(prof?.defaultWorktree));
    } else {
      setSelectedValue(`builtin:${initialBuiltin}`);
      setPrompt('');
      setUseWorktree(false);
    }
    setBranchName('');
    setUseExistingBranch(false);
    setTabName('');
    setBranchTouched(false);
    setSubmitted(false);
  }, [open, initialProfileId, initialBuiltin, enabledProfiles]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setRepoLoading(true);
    const url = workspaceId
      ? `/api/git/worktrees?workspace=${encodeURIComponent(workspaceId)}`
      : '/api/git/worktrees';
    fetch(url)
      .then((res): Promise<IGitRepoInfo> => (
        res.ok ? (res.json() as Promise<IGitRepoInfo>) : Promise.resolve({ isGitRepo: false })
      ))
      .then((info) => {
        if (cancelled) return;
        setRepoInfo(info);
        if (info.isGitRepo) {
          setBaseBranch(info.defaultBaseBranch || info.localBranches?.[0] || 'HEAD');
        } else {
          setUseWorktree(false);
          setBaseBranch('');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRepoInfo({ isGitRepo: false });
          setUseWorktree(false);
        }
      })
      .finally(() => {
        if (!cancelled) setRepoLoading(false);
      });
    return () => { cancelled = true; };
  }, [open, workspaceId]);

  const branchOptions = useMemo(() => {
    if (!repoInfo?.isGitRepo) return [];
    const merged = [...(repoInfo.localBranches ?? []), ...(repoInfo.remoteBranches ?? [])];
    return [...new Set(merged)].map((b) => ({ value: b, label: b }));
  }, [repoInfo]);

  const targetOptions = useMemo(() => {
    const items: Array<{ value: string; label: string }> = BUILTIN_TARGETS.map((b) => ({
      value: `builtin:${b}`,
      label: b === 'terminal' ? 'Terminal' : tsProfiles(`providers.${b}`),
    }));
    for (const p of enabledProfiles) {
      items.push({ value: `profile:${p.id}`, label: p.name });
    }
    return items;
  }, [enabledProfiles, tsProfiles]);

  const branchError = useMemo(() => {
    if (!useWorktree) return '';
    const trimmed = branchName.trim();
    if (!trimmed) return t('errors.branchRequired');
    if (!isValidGitBranchName(trimmed)) return t('errors.branchInvalid');
    return '';
  }, [branchName, t, useWorktree]);

  const showBranchError = Boolean(branchError && (branchTouched || submitted));
  const branchAlreadyExists = Boolean(
    useWorktree && repoInfo?.localBranches?.includes(branchName.trim()),
  );

  const handleTargetChange = (val: string | null) => {
    if (!val) return;
    setSelectedValue(val);
    if (val.startsWith('profile:')) {
      const id = val.slice('profile:'.length);
      const prof = enabledProfiles.find((p) => p.id === id);
      if (prof) {
        if (!prompt.trim() && prof.defaultPrompt) setPrompt(prof.defaultPrompt);
        if (prof.defaultWorktree && repoInfo?.isGitRepo) setUseWorktree(true);
      }
    }
  };

  const handleSuggestBranch = () => {
    const suggested = prompt.trim()
      ? suggestBranchNameFromPrompt(prompt)
      : `task/${Math.random().toString(36).slice(2, 6)}`;
    setBranchName(suggested);
    setBranchTouched(true);
    branchInputRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitted(true);
    if (useWorktree && branchError) {
      branchInputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      let command: string | undefined;
      if (selectedProfile) {
        if (selectedProfile.baseProvider === 'custom') {
          command = resolveProfileLaunchCommand(selectedProfile);
        } else {
          const baseCmd = await resolveBaseLaunchCommand(
            selectedProfile.baseProvider,
            workspaceId,
            ensureAgentInstalled,
          );
          if (baseCmd === null) return;
          command = resolveProfileLaunchCommand(selectedProfile, baseCmd);
        }
      } else if (selectedBuiltin !== 'terminal') {
        const baseCmd = await resolveBaseLaunchCommand(
          selectedBuiltin,
          workspaceId,
          ensureAgentInstalled,
        );
        if (baseCmd === null) return;
        command = baseCmd;
      }

      const panelType = panelTypeForTarget(selectedProfile ?? selectedBuiltin);
      await onLaunch(panelType, {
        name: tabName.trim() || (selectedProfile && !useWorktree ? selectedProfile.name : undefined),
        command,
        initialPrompt: prompt.trim() || undefined,
        profileId: selectedProfile?.id,
        worktree: useWorktree
          ? {
              branchName: branchName.trim(),
              baseBranch: baseBranch || repoInfo?.defaultBaseBranch || 'HEAD',
              useExistingBranch: branchAlreadyExists ? useExistingBranch : false,
            }
          : undefined,
      });
      onOpenChange(false);
    } catch {
      toast.error(t('errors.launchFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const targetSelectId = `${uid}-target`;
  const promptTextareaId = `${uid}-prompt`;
  const worktreeToggleId = `${uid}-worktree-toggle`;
  const baseBranchId = `${uid}-base-branch`;
  const branchInputId = `${uid}-branch`;
  const branchHintId = `${uid}-branch-hint`;
  const branchErrorId = `${uid}-branch-error`;
  const useExistingId = `${uid}-use-existing`;
  const tabNameId = `${uid}-tab-name`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-ui-purple" />
            {t('title')}
          </DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={targetSelectId} className="block text-xs font-medium text-foreground">
                {t('agentLabel')}
              </label>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                onClick={() => {
                  onOpenChange(false);
                  window.dispatchEvent(new CustomEvent('open-settings'));
                }}
              >
                <Settings2 className="h-3 w-3" />
                {t('manageProfiles')}
              </button>
            </div>
            <Select items={targetOptions} value={selectedValue} onValueChange={handleTargetChange}>
              <SelectTrigger id={targetSelectId} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>{t('builtinGroup')}</SelectLabel>
                  {BUILTIN_TARGETS.map((b) => (
                    <SelectItem key={b} value={`builtin:${b}`}>
                      <span className="flex items-center gap-2">
                        {renderBuiltinIcon(b)}
                        <span>{b === 'terminal' ? 'Terminal' : tsProfiles(`providers.${b}`)}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectGroup>
                {enabledProfiles.length > 0 && (
                  <>
                    <SelectSeparator />
                    <SelectGroup>
                      <SelectLabel>{t('profilesGroup')}</SelectLabel>
                      {enabledProfiles.map((p) => (
                        <SelectItem key={p.id} value={`profile:${p.id}`}>
                          <span className="flex items-center gap-2">
                            {renderBuiltinIcon(p.baseProvider === 'custom' ? 'terminal' : p.baseProvider)}
                            <span>{p.name}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </>
                )}
              </SelectContent>
            </Select>
            {selectedProfile && (
              <p className="truncate rounded bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground">
                {selectedProfile.baseProvider === 'custom'
                  ? selectedProfile.command
                  : `${tsProfiles(`providers.${selectedProfile.baseProvider}`)}${selectedProfile.command ? ` ${selectedProfile.command}` : ''}`}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={promptTextareaId} className="block text-xs font-medium text-foreground">
              {t('promptLabel')}
            </label>
            <Textarea
              id={promptTextareaId}
              name="initialPrompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder={t('promptPlaceholder')}
            />
          </div>

          <fieldset className="space-y-3 rounded-lg border p-3">
            <legend className="px-1 text-xs font-medium text-foreground">{t('worktreeLegend')}</legend>

            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <Label htmlFor={worktreeToggleId} className="text-xs font-medium">
                  {t('worktreeToggle')}
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  {repoLoading
                    ? t('checkingGitRepo')
                    : repoInfo?.isGitRepo
                      ? t('worktreeHint')
                      : t('notGitRepo')}
                </p>
              </div>
              <Switch
                id={worktreeToggleId}
                checked={useWorktree}
                disabled={repoLoading || !repoInfo?.isGitRepo}
                onCheckedChange={(checked) => {
                  setUseWorktree(checked);
                  if (checked && !branchName.trim() && prompt.trim()) {
                    setBranchName(suggestBranchNameFromPrompt(prompt));
                  }
                }}
              />
            </div>

            {useWorktree && repoInfo?.isGitRepo && (
              <div className="space-y-3 border-t pt-3">
                <div className="space-y-1.5">
                  <label htmlFor={baseBranchId} className="block text-xs font-medium text-foreground">
                    {t('baseBranchLabel')}
                  </label>
                  <Select
                    items={branchOptions}
                    value={baseBranch}
                    onValueChange={(v) => v && setBaseBranch(v)}
                  >
                    <SelectTrigger id={baseBranchId} className="w-full font-mono text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {branchOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value} className="font-mono text-xs">
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={branchInputId} className="block text-xs font-medium text-foreground">
                      {t('branchNameLabel')} <span aria-hidden="true" className="text-destructive">*</span>
                    </label>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                      onClick={handleSuggestBranch}
                    >
                      <Sparkles className="h-3 w-3" />
                      {t('generateBranch')}
                    </button>
                  </div>
                  <p id={branchHintId} className="text-[11px] text-muted-foreground">
                    {t('branchHint')}
                  </p>
                  <Input
                    ref={branchInputRef}
                    id={branchInputId}
                    name="branchName"
                    required
                    value={branchName}
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className="font-mono text-xs"
                    aria-invalid={showBranchError ? 'true' : 'false'}
                    aria-describedby={showBranchError ? `${branchHintId} ${branchErrorId}` : branchHintId}
                    onChange={(e) => setBranchName(e.target.value)}
                    onBlur={() => setBranchTouched(true)}
                    placeholder="feat/my-task"
                  />
                  {showBranchError && (
                    <p id={branchErrorId} className="flex items-center gap-1.5 text-xs text-destructive">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{branchError}</span>
                    </p>
                  )}
                  {branchAlreadyExists && !showBranchError && (
                    <div className="flex items-center gap-2 pt-1">
                      <Checkbox
                        id={useExistingId}
                        checked={useExistingBranch}
                        onCheckedChange={(checked) => setUseExistingBranch(checked === true)}
                      />
                      <Label htmlFor={useExistingId} className="text-xs font-normal text-muted-foreground">
                        {t('useExistingBranch')}
                      </Label>
                    </div>
                  )}
                </div>
              </div>
            )}
          </fieldset>

          <div className="space-y-1.5">
            <label htmlFor={tabNameId} className="block text-xs font-medium text-foreground">
              {t('tabNameLabel')}
            </label>
            <Input
              id={tabNameId}
              name="tabName"
              value={tabName}
              onChange={(e) => setTabName(e.target.value)}
              placeholder={useWorktree && branchName.trim() ? branchName.trim() : t('tabNamePlaceholder')}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {tc('cancel')}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? t('launching') : t('launchButton')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default LaunchSessionDialog;
