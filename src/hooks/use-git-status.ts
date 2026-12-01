import { useState, useEffect, useRef, useCallback } from 'react';
import type { IGitStatus } from '@/lib/git-status';

const POLL_INTERVAL_MS = 30_000;

interface IUseGitStatusReturn {
  status: IGitStatus | null;
  isLoading: boolean;
}

const useGitStatus = (tmuxSession: string, enabled = true): IUseGitStatusReturn => {
  const [status, setStatus] = useState<IGitStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchStatus = useCallback(async () => {
    if (typeof document !== 'undefined' && document.hidden) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch(
        `/api/git/status?tmuxSession=${encodeURIComponent(tmuxSession)}`,
        { signal: controller.signal },
      );
      if (controller.signal.aborted) return;
      if (!res.ok) {
        setStatus(null);
        return;
      }
      const data = await res.json();
      if (!controller.signal.aborted) {
        setStatus(data.status ?? null);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setStatus(null);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [tmuxSession]);

  useEffect(() => {
    if (!tmuxSession || !enabled) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    fetchStatus();

    intervalRef.current = setInterval(fetchStatus, POLL_INTERVAL_MS);
    const onVisibilityChange = () => {
      if (!document.hidden) void fetchStatus();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      abortRef.current?.abort();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [tmuxSession, enabled, fetchStatus]);

  return { status, isLoading };
};

export default useGitStatus;
