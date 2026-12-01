import useSWR, { useSWRConfig } from 'swr';
import { useCallback } from 'react';

export interface IProviderSessionsResponse<TSession> {
  sessions: TSession[];
  scannedDirs: number;
  scannedFiles: number;
}

export interface IUseProviderSessionsResult<TSession> {
  sessions: TSession[];
  isLoading: boolean;
  isValidating: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

const buildProviderSessionsKey = (
  endpoint: string,
  cwd: string | null | undefined,
): string | null => (cwd ? `${endpoint}?cwd=${encodeURIComponent(cwd)}` : null);

const fetchProviderSessions = async <TSession>(
  url: string,
): Promise<IProviderSessionsResponse<TSession>> => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`request-failed-${res.status}`);
  }
  return (await res.json()) as IProviderSessionsResponse<TSession>;
};

export const useProviderSessions = <TSession>(
  endpoint: string,
  cwd: string | null | undefined,
  enabled: boolean,
): IUseProviderSessionsResult<TSession> => {
  const key = enabled ? buildProviderSessionsKey(endpoint, cwd) : null;
  const { data, error, isLoading, isValidating, mutate } = useSWR<
    IProviderSessionsResponse<TSession>,
    Error
  >(
    key,
    fetchProviderSessions<TSession>,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30_000,
      keepPreviousData: true,
    },
  );

  const refresh = useCallback(async () => {
    await mutate();
  }, [mutate]);

  return {
    sessions: data?.sessions ?? [],
    isLoading: Boolean(key) && isLoading,
    isValidating,
    error: error ?? null,
    refresh,
  };
};

export const useProviderSessionsPrefetch = <TSession>(endpoint: string) => {
  const { mutate } = useSWRConfig();

  return useCallback(
    (cwd: string | null | undefined) => {
      const key = buildProviderSessionsKey(endpoint, cwd);
      if (!key) return;
      void mutate(key, fetchProviderSessions<TSession>(key), { revalidate: false });
    },
    [endpoint, mutate],
  );
};
