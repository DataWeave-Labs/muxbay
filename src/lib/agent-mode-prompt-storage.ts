export const STORAGE_KEY = 'purplemux:dismissed-agent-mode-prompts';
export const MAX_PERSISTED_KEYS = 200;

const sessionSuppressedKeys = new Set<string>();

export const buildAgentModePromptKey = (tabId: string, providerId: string): string =>
  `${tabId}:${providerId}`;

const getStorage = (): Storage | null => {
  try {
    if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) return null;
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

const readPersistedKeys = (): string[] => {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.length > 0);
  } catch {
    return [];
  }
};

const writePersistedKeys = (keys: string[]): void => {
  const storage = getStorage();
  if (!storage) return;
  try {
    const bounded = keys.length > MAX_PERSISTED_KEYS
      ? keys.slice(keys.length - MAX_PERSISTED_KEYS)
      : keys;
    storage.setItem(STORAGE_KEY, JSON.stringify(bounded));
  } catch {
    // Ignore quota / security / unavailable storage errors
  }
};

/** Returns true if the switch-to-agent prompt was already shown or dismissed for this tab and provider. */
export const isAgentModePromptSuppressed = (tabId: string, providerId: string): boolean => {
  const key = buildAgentModePromptKey(tabId, providerId);
  if (sessionSuppressedKeys.has(key)) return true;
  const persisted = readPersistedKeys();
  if (persisted.includes(key)) {
    sessionSuppressedKeys.add(key);
    return true;
  }
  return false;
};

/** Marks a tab/provider prompt as handled in memory and optionally persists the dismissal in localStorage. */
export const suppressAgentModePrompt = (tabId: string, providerId: string, persist = false): void => {
  const key = buildAgentModePromptKey(tabId, providerId);
  sessionSuppressedKeys.add(key);
  if (!persist) return;

  const current = readPersistedKeys().filter((entry) => entry !== key);
  current.push(key);
  writePersistedKeys(current);
};

/** Clears suppression entries for a closed tab in both memory and localStorage. */
export const clearAgentModePromptForTab = (tabId: string): void => {
  const prefix = `${tabId}:`;
  for (const key of sessionSuppressedKeys) {
    if (key.startsWith(prefix)) {
      sessionSuppressedKeys.delete(key);
    }
  }
  const current = readPersistedKeys();
  if (current.length === 0) return;
  const filtered = current.filter((entry) => !entry.startsWith(prefix));
  if (filtered.length !== current.length) {
    writePersistedKeys(filtered);
  }
};

/** Resets in-memory suppression state for isolated unit tests. */
export const resetAgentModePromptMemoryForTests = (): void => {
  sessionSuppressedKeys.clear();
};
