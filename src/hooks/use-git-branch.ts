import { useState, useEffect, useRef, useCallback } from 'react';

const POLL_INTERVAL_MS = 30_000;

interface IUseGitBranchReturn {
  branch: string | null;
  isLoading: boolean;
}

const useGitBranch = (tmuxSession: string): IUseGitBranchReturn => {
  const [branch, setBranch] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchBranch = useCallback(async () => {
    if (typeof document !== 'undefined' && document.hidden) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch(
        `/api/git/branch?tmuxSession=${encodeURIComponent(tmuxSession)}`,
        { signal: controller.signal },
      );
      if (controller.signal.aborted) return;
      if (!res.ok) {
        setBranch(null);
        return;
      }
      const data = await res.json();
      if (!controller.signal.aborted) {
        setBranch(data.branch ?? null);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setBranch(null);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [tmuxSession]);

  useEffect(() => {
    if (!tmuxSession) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    fetchBranch();

    intervalRef.current = setInterval(fetchBranch, POLL_INTERVAL_MS);
    const onVisibilityChange = () => {
      if (!document.hidden) void fetchBranch();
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
  }, [tmuxSession, fetchBranch]);

  return { branch, isLoading };
};

export default useGitBranch;
