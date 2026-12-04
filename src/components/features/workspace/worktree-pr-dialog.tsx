import { useEffect, useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { AlertTriangle, CheckCircle2, ExternalLink, GitBranch, GitPullRequest, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { stripRemotePrefix, type IWorktreeExistingPr } from '@/lib/git-worktree-utils';
import { isSafeHttpUrl } from '@/lib/url-safety';
import type { ITab } from '@/types/terminal';

interface IWorktreePrSummaryResponse {
  exists: boolean;
  dirty: boolean;
  changedCount: number;
  aheadCount: number;
  diffStat: string;
  ghAvailable: boolean;
  existingPr: IWorktreeExistingPr | null;
}

interface IWorktreePrDialogProps {
  tab: ITab | null;
  onOpenChange: (open: boolean) => void;
}

const WorktreePrDialog = ({ tab, onOpenChange }: IWorktreePrDialogProps) => {
  const t = useTranslations('terminal.worktree');
  const tc = useTranslations('common');
  const uid = useId();
  const [summary, setSummary] = useState<IWorktreePrSummaryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [draft, setDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);

  const worktree = tab?.worktree;

  useEffect(() => {
    if (!worktree) return;
    let cancelled = false;
    setLoading(true);
    setSummary(null);
    setCreatedUrl(null);
    setTitle(worktree.branch);
    setBody('');
    setDraft(false);

    const params = new URLSearchParams({
      path: worktree.path,
      repoRoot: worktree.repoRoot,
      branch: worktree.branch,
      baseBranch: worktree.baseBranch,
    });

    fetch(`/api/git/worktree-pr?${params.toString()}`)
      .then((res) => (res.ok ? res.json() as Promise<IWorktreePrSummaryResponse> : null))
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [worktree]);

  if (!tab || !worktree) return null;

  const baseShort = stripRemotePrefix(worktree.baseBranch || 'main');
  const rawPrUrl = createdUrl ?? summary?.existingPr?.url ?? null;
  const activePrUrl = isSafeHttpUrl(rawPrUrl) ? rawPrUrl : null;

  const handleAction = async (createPr: boolean) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/git/worktree-pr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          worktree,
          createPr,
          title: title.trim() || worktree.branch,
          body,
          draft,
        }),
      });
      const data = await res.json().catch(() => ({})) as { pushed?: boolean; prUrl?: string | null; error?: string };
      if (!res.ok) {
        toast.error(data.error || t('prFailedToast'));
        return;
      }
      if (data.prUrl) {
        setCreatedUrl(data.prUrl);
        toast.success(t('prCreatedToast'));
      } else {
        toast.success(t('pushedToast', { branch: worktree.branch }));
        if (!createPr) onOpenChange(false);
      }
    } catch {
      toast.error(t('prFailedToast'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={Boolean(tab)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitPullRequest className="h-4 w-4 text-ui-purple" />
            {t('prTitle')}
          </DialogTitle>
          <DialogDescription>
            {t('prDescription', { branch: worktree.branch, base: baseShort })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/40 px-2.5 py-2">
            <span className="flex items-center gap-1.5 font-mono text-[11px]">
              <GitBranch className="h-3.5 w-3.5 text-ui-purple" />
              {worktree.branch} → {baseShort}
            </span>
            <span className="text-muted-foreground">
              {loading
                ? t('prChecking')
                : summary && summary.aheadCount > 0
                  ? t('prAheadCount', { count: summary.aheadCount })
                  : t('prNoCommits')}
            </span>
          </div>

          {summary?.dirty && (
            <div className="flex items-start gap-2 rounded-md border border-ui-amber/40 bg-ui-amber/10 p-2.5 text-ui-amber">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{t('prDirtyNotice', { count: summary.changedCount })}</span>
            </div>
          )}

          {summary?.diffStat && (
            <pre className="max-h-36 overflow-auto rounded-md bg-muted/60 p-2.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
              {summary.diffStat}
            </pre>
          )}

          {activePrUrl ? (
            <div className="flex items-center justify-between gap-2 rounded-md border border-ui-green/40 bg-ui-green/10 p-2.5">
              <div className="flex min-w-0 items-center gap-2 text-ui-green">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span className="truncate font-medium">
                  {summary?.existingPr?.title || t('prExisting')}
                </span>
              </div>
              <a
                href={activePrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded bg-background px-2 py-1 font-medium text-foreground shadow-xs hover:bg-accent"
              >
                <span>{t('prOpenExisting')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <label htmlFor={`${uid}-pr-title`} className="block font-medium text-foreground">
                  {t('prTitleLabel')}
                </label>
                <Input
                  id={`${uid}-pr-title`}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('prTitlePlaceholder')}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={`${uid}-pr-body`} className="block font-medium text-foreground">
                  {t('prBodyLabel')}
                </label>
                <Textarea
                  id={`${uid}-pr-body`}
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={t('prBodyPlaceholder')}
                />
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id={`${uid}-pr-draft`}
                  checked={draft}
                  onCheckedChange={(v) => setDraft(v === true)}
                />
                <Label htmlFor={`${uid}-pr-draft`} className="text-xs font-normal">
                  {t('prDraftLabel')}
                </Label>
              </div>

              {summary && !summary.ghAvailable && (
                <p className="text-[11px] text-muted-foreground">{t('prGhMissing')}</p>
              )}
            </>
          )}
        </div>

        <DialogFooter className="flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={submitting} onClick={() => onOpenChange(false)}>
            {tc('cancel')}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={loading || submitting || !summary?.exists}
            onClick={() => void handleAction(false)}
          >
            <Upload className="mr-1.5 h-3.5 w-3.5" />
            {submitting ? t('pushing') : t('pushOnlyButton')}
          </Button>
          {!activePrUrl && (
            <Button
              type="button"
              disabled={loading || submitting || !summary?.exists || !summary.ghAvailable || !title.trim()}
              onClick={() => void handleAction(true)}
            >
              <GitPullRequest className="mr-1.5 h-3.5 w-3.5" />
              {submitting ? t('pushing') : t('pushAndCreatePrButton')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default WorktreePrDialog;
