import { useCallback, useMemo } from 'react';
import useSWR from 'swr';
import { toast } from 'sonner';
import { t } from '@/lib/i18n';
import type { IOrphanTmuxSession } from '@/lib/tmux-orphans';
import type { ITab } from '@/types/terminal';

interface ITmuxSessionsResponse {
  count: number;
  attachedCount?: number;
  orphans?: IOrphanTmuxSession[];
}

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('fetch failed');
    return res.json() as Promise<ITmuxSessionsResponse>;
  });

const EMPTY_ORPHANS: IOrphanTmuxSession[] = [];

const useOrphanTmuxSessions = () => {
  const { data, isLoading, mutate } = useSWR('/api/system/tmux-sessions', fetcher, {
    refreshInterval: 10_000,
    revalidateOnFocus: true,
  });

  const orphans = useMemo(() => data?.orphans ?? EMPTY_ORPHANS, [data]);
  const totalCount = data?.count ?? 0;

  const refresh = useCallback(() => mutate(), [mutate]);

  const killOrphan = useCallback(
    async (sessionName: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/system/tmux-sessions?session=${encodeURIComponent(sessionName)}`, {
          method: 'DELETE',
        });
        if (!res.ok) throw new Error();
        await mutate();
        toast.success(t('notification', 'orphanKilled'));
        return true;
      } catch {
        toast.error(t('notification', 'orphanActionFailed'));
        return false;
      }
    },
    [mutate],
  );

  const killAllOrphans = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/system/tmux-sessions?allOrphans=true', {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      const body = await res.json() as { killed?: number };
      await mutate();
      toast.success(t('notification', 'orphansCleaned').replace('{count}', String(body.killed ?? 0)));
      return true;
    } catch {
      toast.error(t('notification', 'orphanActionFailed'));
      return false;
    }
  }, [mutate]);

  const attachOrphan = useCallback(
    async (sessionName: string, workspaceId?: string | null): Promise<{ workspaceId: string; tab: ITab } | null> => {
      try {
        const res = await fetch('/api/system/tmux-sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'attach',
            sessionName,
            ...(workspaceId ? { workspaceId } : {}),
          }),
        });
        if (!res.ok) throw new Error();
        const result = await res.json() as { workspaceId: string; tab: ITab };
        await mutate();
        toast.success(t('notification', 'orphanAttached'));
        return result;
      } catch {
        toast.error(t('notification', 'orphanActionFailed'));
        return null;
      }
    },
    [mutate],
  );

  return {
    orphans,
    totalCount,
    isLoading,
    refresh,
    killOrphan,
    killAllOrphans,
    attachOrphan,
  };
};

export default useOrphanTmuxSessions;
