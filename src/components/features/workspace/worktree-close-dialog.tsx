import { useEffect, useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { AlertTriangle, GitBranch } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { ITab } from '@/types/terminal';

interface IWorktreeStatusResponse {
  exists: boolean;
  dirty: boolean;
  changedCount: number;
}

interface IWorktreeCloseDialogProps {
  tab: ITab | null;
  onOpenChange: (open: boolean) => void;
  onConfirmClose: (options: {
    removeWorktree: boolean;
    forceRemoveWorktree: boolean;
    deleteWorktreeBranch: boolean;
  }) => void | Promise<void>;
}

const WorktreeCloseDialog = ({ tab, onOpenChange, onConfirmClose }: IWorktreeCloseDialogProps) => {
  const t = useTranslations('terminal.worktree');
  const tc = useTranslations('common');
  const uid = useId();
  const [status, setStatus] = useState<IWorktreeStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [forceRemove, setForceRemove] = useState(false);
  const [deleteBranch, setDeleteBranch] = useState(false);
  const [busy, setBusy] = useState(false);

  const worktree = tab?.worktree;

  useEffect(() => {
    if (!worktree) return;
    let cancelled = false;
    setLoadingStatus(true);
    setForceRemove(false);
    setDeleteBranch(false);
    setStatus(null);

    fetch(`/api/git/worktrees?statusPath=${encodeURIComponent(worktree.path)}`)
      .then((res) => (res.ok ? res.json() as Promise<IWorktreeStatusResponse> : null))
      .then((data) => {
        if (!cancelled) setStatus(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingStatus(false);
      });

    return () => { cancelled = true; };
  }, [worktree]);

  if (!tab || !worktree) return null;

  const isDirty = Boolean(status?.dirty);
  const removeDisabled = busy || loadingStatus || (isDirty && !forceRemove);

  const handleChoice = async (removeWorktree: boolean) => {
    if (busy) return;
    setBusy(true);
    try {
      await onConfirmClose({
        removeWorktree,
        forceRemoveWorktree: forceRemove,
        deleteWorktreeBranch: removeWorktree && deleteBranch,
      });
      onOpenChange(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog open={Boolean(tab)} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-ui-purple" />
            {t('closeTitle')}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t('closeDescription', { branch: worktree.branch })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3 text-xs">
          <div className="rounded-md bg-muted/60 px-2.5 py-2 font-mono text-[11px] break-all text-muted-foreground">
            {worktree.path}
          </div>

          {loadingStatus && (
            <p className="text-muted-foreground">{t('checkingStatus')}</p>
          )}

          {!loadingStatus && isDirty && (
            <div className="flex items-start gap-2 rounded-md border border-ui-amber/40 bg-ui-amber/10 p-2.5 text-ui-amber">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{t('dirtyWarning', { count: status?.changedCount ?? 0 })}</span>
            </div>
          )}

          {isDirty && (
            <div className="flex items-center gap-2">
              <Checkbox
                id={`${uid}-force`}
                checked={forceRemove}
                onCheckedChange={(v) => setForceRemove(v === true)}
              />
              <Label htmlFor={`${uid}-force`} className="text-xs font-normal">
                {t('forceRemove')}
              </Label>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Checkbox
              id={`${uid}-delete-branch`}
              checked={deleteBranch}
              onCheckedChange={(v) => setDeleteBranch(v === true)}
            />
            <Label htmlFor={`${uid}-delete-branch`} className="text-xs font-normal">
              {t('deleteBranch', { branch: worktree.branch })}
            </Label>
          </div>
        </div>

        <AlertDialogFooter className="flex-wrap gap-2">
          <AlertDialogCancel disabled={busy}>{tc('cancel')}</AlertDialogCancel>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void handleChoice(false)}
          >
            {t('keepWorktree')}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={removeDisabled}
            onClick={() => void handleChoice(true)}
          >
            {t('removeWorktree')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default WorktreeCloseDialog;
