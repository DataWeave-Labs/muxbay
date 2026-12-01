import type { ISessionMeta } from '@/types/timeline';

export type TMetaCacheProviderId = 'claude' | 'codex' | 'pi' | 'agy';

interface ICacheEntry {
  meta: ISessionMeta;
  mtime: number;
  cachedAt: number;
}

const CACHE_TTL = 30_000;
const DEFAULT_MAX_CACHE_SIZE = 500;

export const setBoundedMap = <K, V>(
  map: Map<K, V>,
  key: K,
  value: V,
  maxSize = DEFAULT_MAX_CACHE_SIZE,
): void => {
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  if (map.size > maxSize) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
};

export const addBoundedSet = <T>(
  set: Set<T>,
  value: T,
  maxSize = 200,
): boolean => {
  if (set.has(value)) return false;
  if (set.size >= maxSize) {
    const oldest = set.values().next().value;
    if (oldest !== undefined) set.delete(oldest);
  }
  set.add(value);
  return true;
};

const composeKey = (providerId: TMetaCacheProviderId, sessionId: string): string =>
  `${providerId}:${sessionId}`;

export interface IMetaCache {
  get: (providerId: TMetaCacheProviderId, sessionId: string) => ISessionMeta | undefined;
  set: (providerId: TMetaCacheProviderId, sessionId: string, meta: ISessionMeta, mtime: number) => void;
  isStale: (providerId: TMetaCacheProviderId, sessionId: string, currentMtime: number) => boolean;
  clear: () => void;
}

export const createMetaCache = (): IMetaCache => {
  const store = new Map<string, ICacheEntry>();

  const get = (providerId: TMetaCacheProviderId, sessionId: string): ISessionMeta | undefined => {
    const key = composeKey(providerId, sessionId);
    const entry = store.get(key);
    if (!entry) return undefined;
    if (Date.now() - entry.cachedAt > CACHE_TTL) {
      store.delete(key);
      return undefined;
    }
    return entry.meta;
  };

  const set = (providerId: TMetaCacheProviderId, sessionId: string, meta: ISessionMeta, mtime: number) => {
    setBoundedMap(store, composeKey(providerId, sessionId), { meta, mtime, cachedAt: Date.now() });
  };

  const isStale = (providerId: TMetaCacheProviderId, sessionId: string, currentMtime: number): boolean => {
    const key = composeKey(providerId, sessionId);
    const entry = store.get(key);
    if (!entry) return true;
    if (Date.now() - entry.cachedAt > CACHE_TTL) {
      store.delete(key);
      return true;
    }
    return entry.mtime !== currentMtime;
  };

  const clear = () => {
    store.clear();
  };

  return { get, set, isStale, clear };
};
