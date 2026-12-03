import { create } from 'zustand';
import type { IBrowserBookmark, IBrowserData, IBrowserHistoryEntry } from '@/lib/browser-data-store';
import { extractLocalFileLabel, isSafeBrowserUrl, isSafeLocalFileUrl } from '@/lib/url-safety';

const BOOKMARKS_BAR_STORAGE_KEY = 'muxbay:browser-bookmarks-bar';

const readShowBookmarksBarPref = (): boolean => {
  if (typeof window === 'undefined') return true;
  try {
    const raw = localStorage.getItem(BOOKMARKS_BAR_STORAGE_KEY);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
};

const writeShowBookmarksBarPref = (visible: boolean) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(BOOKMARKS_BAR_STORAGE_KEY, visible ? '1' : '0');
  } catch {
    // ignore storage errors
  }
};

const deriveFallbackTitle = (url: string): string => {
  if (isSafeLocalFileUrl(url)) return extractLocalFileLabel(url);
  try {
    const parsed = new URL(url);
    const shortPath = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '';
    return `${parsed.hostname}${shortPath}` || url;
  } catch {
    return url;
  }
};

let loadPromise: Promise<void> | null = null;

interface IBrowserDataStore {
  bookmarks: IBrowserBookmark[];
  history: IBrowserHistoryEntry[];
  loaded: boolean;
  showBookmarksBar: boolean;
  ensureLoaded: () => Promise<void>;
  setShowBookmarksBar: (visible: boolean) => void;
  toggleBookmark: (url: string, title?: string) => Promise<void>;
  addBookmark: (url: string, title?: string) => Promise<void>;
  renameBookmark: (id: string, title: string) => Promise<void>;
  removeBookmark: (opts: { id?: string; url?: string }) => Promise<void>;
  recordHistory: (url: string, title?: string) => Promise<void>;
  removeHistoryItem: (url: string) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const postBrowserAction = async (
  body: Record<string, unknown>,
): Promise<IBrowserData | null> => {
  try {
    const res = await fetch('/api/browser-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    return (await res.json()) as IBrowserData;
  } catch {
    return null;
  }
};

const useBrowserDataStore = create<IBrowserDataStore>((set, get) => ({
  bookmarks: [],
  history: [],
  loaded: false,
  showBookmarksBar: readShowBookmarksBarPref(),

  ensureLoaded: async () => {
    if (get().loaded) return;
    if (!loadPromise) {
      loadPromise = (async () => {
        try {
          const res = await fetch('/api/browser-data');
          if (!res.ok) return;
          const data = (await res.json()) as IBrowserData;
          set({
            bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : [],
            history: Array.isArray(data.history) ? data.history : [],
            loaded: true,
          });
        } catch {
          // keep empty state if request fails
        } finally {
          loadPromise = null;
        }
      })();
    }
    await loadPromise;
  },

  setShowBookmarksBar: (visible) => {
    writeShowBookmarksBarPref(visible);
    set({ showBookmarksBar: visible });
  },

  toggleBookmark: async (url, title) => {
    if (!isSafeBrowserUrl(url)) return;
    const isBookmarked = get().bookmarks.some((b) => b.url === url);
    if (isBookmarked) {
      await get().removeBookmark({ url });
    } else {
      await get().addBookmark(url, title);
    }
  },

  addBookmark: async (url, title) => {
    if (!isSafeBrowserUrl(url)) return;
    const trimmedTitle = title?.trim() || deriveFallbackTitle(url);

    set((state) => {
      const idx = state.bookmarks.findIndex((b) => b.url === url);
      if (idx !== -1) {
        const next = [...state.bookmarks];
        next[idx] = { ...next[idx]!, title: trimmedTitle };
        return { bookmarks: next };
      }
      return {
        bookmarks: [
          { id: `opt-${Date.now()}`, title: trimmedTitle, url, createdAt: Date.now() },
          ...state.bookmarks,
        ],
      };
    });

    const data = await postBrowserAction({ action: 'add-bookmark', url, title: trimmedTitle });
    if (data) {
      set({ bookmarks: data.bookmarks, history: data.history, loaded: true });
    }
  },

  renameBookmark: async (id, title) => {
    const trimmed = title.trim();
    if (!trimmed) return;

    set((state) => ({
      bookmarks: state.bookmarks.map((b) => (b.id === id ? { ...b, title: trimmed } : b)),
    }));

    const data = await postBrowserAction({ action: 'rename-bookmark', id, title: trimmed });
    if (data) {
      set({ bookmarks: data.bookmarks, history: data.history, loaded: true });
    }
  },

  removeBookmark: async (opts) => {
    if (!opts.id && !opts.url) return;

    set((state) => ({
      bookmarks: state.bookmarks.filter((b) => {
        if (opts.id && b.id === opts.id) return false;
        if (opts.url && b.url === opts.url) return false;
        return true;
      }),
    }));

    const data = await postBrowserAction({ action: 'remove-bookmark', ...opts });
    if (data) {
      set({ bookmarks: data.bookmarks, history: data.history, loaded: true });
    }
  },

  recordHistory: async (url, title) => {
    if (!isSafeBrowserUrl(url)) return;
    const trimmedTitle = title?.trim();

    set((state) => {
      const existing = state.history.find((h) => h.url === url);
      const entry: IBrowserHistoryEntry = {
        url,
        title: trimmedTitle || existing?.title || deriveFallbackTitle(url),
        visitedAt: Date.now(),
        visitCount: (existing?.visitCount ?? 0) + 1,
      };
      return {
        history: [entry, ...state.history.filter((h) => h.url !== url)].slice(0, 100),
      };
    });

    const data = await postBrowserAction({ action: 'record-history', url, title: trimmedTitle });
    if (data) {
      set({ bookmarks: data.bookmarks, history: data.history, loaded: true });
    }
  },

  removeHistoryItem: async (url) => {
    set((state) => ({
      history: state.history.filter((h) => h.url !== url),
    }));

    const data = await postBrowserAction({ action: 'remove-history', url });
    if (data) {
      set({ bookmarks: data.bookmarks, history: data.history, loaded: true });
    }
  },

  clearHistory: async () => {
    set({ history: [] });
    const data = await postBrowserAction({ action: 'clear-history' });
    if (data) {
      set({ bookmarks: data.bookmarks, history: data.history, loaded: true });
    }
  },
}));

export default useBrowserDataStore;
