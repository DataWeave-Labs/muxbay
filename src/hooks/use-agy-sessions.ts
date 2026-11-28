import useSWR from 'swr';
import { useCallback } from 'react';
import type { IAgySessionEntry } from '@/lib/agy-session-list';

interface IAgySessionsResponse {
  sessions: IAgySessionEntry[];
  scannedDirs: number;
  scannedFiles: number;
}

const fetcher = async (url: string): Promise<IAgySessionsResponse> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`request-failed-${res.status}`);
  return await res.json() as IAgySessionsResponse;
};

export const useAgySessions = (cwd: string | null | undefined, enabled: boolean) => {
  const key = enabled && cwd ? `/api/agy/sessions?cwd=${encodeURIComponent(cwd)}` : null;
  const { data, error, isLoading, isValidating, mutate } = useSWR<IAgySessionsResponse, Error>(key, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 30_000,
    keepPreviousData: true,
  });
  const refresh = useCallback(async () => { await mutate(); }, [mutate]);
  return {
    sessions: data?.sessions ?? [],
    isLoading: Boolean(key) && isLoading,
    isValidating,
    error: error ?? null,
    refresh,
  };
};
