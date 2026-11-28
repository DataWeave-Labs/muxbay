import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  MAX_PERSISTED_KEYS,
  STORAGE_KEY,
  clearAgentModePromptForTab,
  isAgentModePromptSuppressed,
  resetAgentModePromptMemoryForTests,
  suppressAgentModePrompt,
} from '@/lib/agent-mode-prompt-storage';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  public throwOnSet = false;

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    if (this.throwOnSet) {
      throw new Error('QuotaExceededError');
    }
    this.store.set(key, value);
  }
}

describe('agent-mode-prompt-storage', () => {
  let originalStorageDescriptor: PropertyDescriptor | undefined;
  let mockStorage: MemoryStorage;

  beforeEach(() => {
    originalStorageDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    mockStorage = new MemoryStorage();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      writable: true,
      value: mockStorage,
    });
    resetAgentModePromptMemoryForTests();
  });

  afterEach(() => {
    resetAgentModePromptMemoryForTests();
    if (originalStorageDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', originalStorageDescriptor);
    } else {
      delete (globalThis as Record<string, unknown>).localStorage;
    }
  });

  it('tracks in-memory suppression per tabId + providerId across remounts without blocking other providers', () => {
    expect(isAgentModePromptSuppressed('tab-1', 'agy')).toBe(false);

    suppressAgentModePrompt('tab-1', 'agy', false);

    expect(isAgentModePromptSuppressed('tab-1', 'agy')).toBe(true);
    expect(isAgentModePromptSuppressed('tab-1', 'claude')).toBe(false);
    expect(isAgentModePromptSuppressed('tab-2', 'agy')).toBe(false);
    expect(mockStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('persists explicit dismissal across full memory resets (page reload / tab switch)', () => {
    suppressAgentModePrompt('tab-1', 'agy', true);

    resetAgentModePromptMemoryForTests();

    expect(isAgentModePromptSuppressed('tab-1', 'agy')).toBe(true);
    expect(isAgentModePromptSuppressed('tab-1', 'codex')).toBe(false);
  });

  it('clears all provider entries for a closed tab without touching other tabs', () => {
    suppressAgentModePrompt('tab-1', 'agy', true);
    suppressAgentModePrompt('tab-1', 'claude', false);
    suppressAgentModePrompt('tab-2', 'agy', true);

    clearAgentModePromptForTab('tab-1');
    resetAgentModePromptMemoryForTests();

    expect(isAgentModePromptSuppressed('tab-1', 'agy')).toBe(false);
    expect(isAgentModePromptSuppressed('tab-1', 'claude')).toBe(false);
    expect(isAgentModePromptSuppressed('tab-2', 'agy')).toBe(true);
  });

  it('caps persisted entries at MAX_PERSISTED_KEYS by evicting oldest keys', () => {
    for (let i = 0; i < MAX_PERSISTED_KEYS + 25; i++) {
      suppressAgentModePrompt(`tab-${i}`, 'agy', true);
    }

    const stored = JSON.parse(mockStorage.getItem(STORAGE_KEY) ?? '[]') as string[];
    expect(stored).toHaveLength(MAX_PERSISTED_KEYS);
    expect(stored[0]).toBe('tab-25:agy');
    expect(stored[stored.length - 1]).toBe(`tab-${MAX_PERSISTED_KEYS + 24}:agy`);
  });

  it('degrades gracefully when localStorage is unavailable or throws QuotaExceededError', () => {
    mockStorage.throwOnSet = true;
    expect(() => suppressAgentModePrompt('tab-1', 'agy', true)).not.toThrow();
    expect(isAgentModePromptSuppressed('tab-1', 'agy')).toBe(true);

    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError');
      },
    });
    expect(() => clearAgentModePromptForTab('tab-1')).not.toThrow();
    expect(() => suppressAgentModePrompt('tab-2', 'agy', true)).not.toThrow();
    expect(isAgentModePromptSuppressed('tab-2', 'agy')).toBe(true);
  });
});
