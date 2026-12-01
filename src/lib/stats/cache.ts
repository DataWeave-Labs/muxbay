interface ICacheEntry<T> {
  data: T;
  expiresAt: number;
}

const MAX_CACHE_ENTRIES = 200;
const g = globalThis as unknown as { __ptStatsMemStore?: Map<string, ICacheEntry<unknown>> };
if (!g.__ptStatsMemStore) g.__ptStatsMemStore = new Map();
const store = g.__ptStatsMemStore;

const DEFAULT_TTL = 60_000;

export const getCached = <T>(key: string): T | null => {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.data as T;
};

export const setCached = <T>(key: string, data: T, ttl: number = DEFAULT_TTL): void => {
  if (store.has(key)) store.delete(key);
  store.set(key, { data, expiresAt: Date.now() + ttl });
  if (store.size > MAX_CACHE_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }
};

export const invalidateCache = (prefix?: string): void => {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
};
