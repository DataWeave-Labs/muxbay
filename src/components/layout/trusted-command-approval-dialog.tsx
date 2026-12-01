import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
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
import useTrustedCommandStore from '@/hooks/use-trusted-command-store';
import type { IPendingCommandApproval } from '@/lib/trusted-commands-store';

interface ITrustedCommandsListResponse {
  pending?: IPendingCommandApproval[];
}

interface ITrustedCommandPostResponse {
  ok?: boolean;
  postCreateRan?: boolean;
  postCreateError?: string;
  error?: string;
}

const TrustedCommandApprovalDialog = () => {
  const t = useTranslations('settings.system');
  const tc = useTranslations('common');
  const pending = useTrustedCommandStore((s) => s.pending);
  const setPending = useTrustedCommandStore((s) => s.setPending);
  const removePending = useTrustedCommandStore((s) => s.removePending);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/trusted-commands')
      .then((res) => (res.ok ? (res.json() as Promise<ITrustedCommandsListResponse>) : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.pending)) {
          setPending(data.pending);
        }
      })
      .catch(() => {
        // ignore initial hydration errors (e.g. unauthenticated page transitions)
      });
    return () => {
      cancelled = true;
    };
  }, [setPending]);

  const current = pending[0];
  if (!current) return null;

  const submitAction = async (action: 'approve' | 'dismiss') => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/trusted-commands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, key: current.key }),
      });
      const data = (await res.json().catch(() => ({}))) as ITrustedCommandPostResponse;
      if (!res.ok) {
        toast.error(data.error || tc('error'));
        if (res.status === 404) {
          removePending(current.key);
        }
        return;
      }
      removePending(current.key);
      if (action === 'approve') {
        if (data.postCreateError) {
          toast.warning(t('commandApprovalPostCreateError', { error: data.postCreateError }));
        } else {
          toast.success(t('commandApprovalApproved'));
        }
      }
    } catch {
      toast.error(tc('error'));
    } finally {
      setSubmitting(false);
    }
  };

  const kindLabel =
    current.kind === 'worktree-post-create'
      ? t('commandApprovalWorktreeKind')
      : t('commandApprovalStatuslineKind');

  return (
    <AlertDialog open={Boolean(current)}>
      <AlertDialogContent className="sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500" />
            <span>{t('commandApprovalTitle')}</span>
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t('commandApprovalDescription')}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="rounded bg-muted px-2 py-0.5 font-medium text-foreground">
              {kindLabel}
            </span>
            {pending.length > 1 && (
              <span>{t('commandApprovalQueue', { count: pending.length - 1 })}</span>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{t('commandApprovalScope')}</p>
            <p className="break-all rounded bg-muted/60 px-2.5 py-1.5 font-mono text-xs">
              {current.scopePath}
            </p>
          </div>

          {current.worktreeDir && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">{t('commandApprovalWorktree')}</p>
              <p className="break-all rounded bg-muted/60 px-2.5 py-1.5 font-mono text-xs">
                {current.worktreeDir}
              </p>
            </div>
          )}

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{t('commandApprovalCommand')}</p>
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all rounded border bg-muted/40 p-2.5 font-mono text-xs">
              {current.command}
            </pre>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={submitting}
            onClick={() => void submitAction('dismiss')}
          >
            {t('commandApprovalDismiss')}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={submitting}
            onClick={() => void submitAction('approve')}
          >
            {t('commandApprovalApprove')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default TrustedCommandApprovalDialog;
