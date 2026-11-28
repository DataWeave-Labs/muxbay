import { useCallback, useMemo } from 'react';
import useSWR from 'swr';
import { toast } from 'sonner';
import { t } from '@/lib/i18n';
import type { ICliProfile } from '@/lib/cli-profiles-utils';

interface ICliProfilesResponse {
  profiles: ICliProfile[];
}

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error('fetch failed');
    return res.json() as Promise<ICliProfilesResponse>;
  });

const EMPTY: ICliProfilesResponse = { profiles: [] };

const useCliProfiles = () => {
  const { data, isLoading, mutate } = useSWR('/api/cli-profiles', fetcher, {
    revalidateOnFocus: false,
  });

  const profiles = useMemo(() => data?.profiles ?? EMPTY.profiles, [data]);
  const enabledProfiles = useMemo(
    () => profiles.filter((p) => p.enabled),
    [profiles],
  );

  const persist = useCallback(async (nextProfiles: ICliProfile[]): Promise<ICliProfile[]> => {
    const res = await fetch('/api/cli-profiles', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profiles: nextProfiles }),
    });
    if (!res.ok) throw new Error('save failed');
    const json = await res.json() as ICliProfilesResponse;
    return json.profiles;
  }, []);

  const saveProfiles = useCallback(
    async (nextProfiles: ICliProfile[]): Promise<boolean> => {
      try {
        await mutate(
          async () => {
            const saved = await persist(nextProfiles);
            return { profiles: saved };
          },
          {
            optimisticData: { profiles: nextProfiles },
            rollbackOnError: true,
            revalidate: false,
          },
        );
        return true;
      } catch {
        toast.error(t('settings', 'saveFailed'));
        return false;
      }
    },
    [mutate, persist],
  );

  const addProfile = useCallback(
    (profile: ICliProfile) => saveProfiles([...profiles, profile]),
    [profiles, saveProfiles],
  );

  const updateProfile = useCallback(
    (profile: ICliProfile) =>
      saveProfiles(profiles.map((p) => (p.id === profile.id ? profile : p))),
    [profiles, saveProfiles],
  );

  const deleteProfile = useCallback(
    (id: string) => saveProfiles(profiles.filter((p) => p.id !== id)),
    [profiles, saveProfiles],
  );

  const toggleProfile = useCallback(
    (id: string, enabled: boolean) =>
      saveProfiles(profiles.map((p) => (p.id === id ? { ...p, enabled } : p))),
    [profiles, saveProfiles],
  );

  return {
    profiles,
    enabledProfiles,
    isLoading,
    saveProfiles,
    addProfile,
    updateProfile,
    deleteProfile,
    toggleProfile,
  };
};

export default useCliProfiles;
