import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { nanoid } from 'nanoid';
import { atomicWriteJson, createGlobalLock } from '@/lib/atomic-fs';
import { extractLocalFileLabel, isSafeBrowserUrl, isSafeLocalFileUrl } from '@/lib/url-safety';

export const MAX_BOOKMARKS = 200;
export const MAX_HISTORY = 100;

export interface IBrowserBookmark {
  id: string;
  title: string;
  url: string;
  createdAt: number;
}

export interface IBrowserHistoryEntry {
  url: string;
  title: string;
  visitedAt: number;
  visitCount: number;
}

export interface IBrowserData {
  bookmarks: IBrowserBookmark[];
  history: IBrowserHistoryEntry[];
}

const getFilePath = (): string => path.join(os.homedir(), '.purplemux', 'browser-data.json');

const withLock = createGlobalLock('__ptBrowserDataLock');

export const deriveTitleFromUrl = (url: string): string => {
  if (isSafeLocalFileUrl(url)) {
    return extractLocalFileLabel(url);
  }
  try {
    const parsed = new URL(url);
    const shortPath = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '';
    const candidate = `${parsed.hostname}${shortPath}`;
    return candidate.length > 80 ? `${candidate.slice(0, 77)}...` : candidate || url;
  } catch {
    return url;
  }
};

const sanitizeBrowserData = (raw: unknown): IBrowserData => {
  if (!raw || typeof raw !== 'object') {
    return { bookmarks: [], history: [] };
  }
  const obj = raw as { bookmarks?: unknown; history?: unknown };

  const bookmarks: IBrowserBookmark[] = Array.isArray(obj.bookmarks)
    ? obj.bookmarks
        .filter(
          (item): item is IBrowserBookmark =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as IBrowserBookmark).id === 'string' &&
            typeof (item as IBrowserBookmark).url === 'string' &&
            isSafeBrowserUrl((item as IBrowserBookmark).url) &&
            typeof (item as IBrowserBookmark).title === 'string' &&
            typeof (item as IBrowserBookmark).createdAt === 'number',
        )
        .slice(0, MAX_BOOKMARKS)
    : [];

  const history: IBrowserHistoryEntry[] = Array.isArray(obj.history)
    ? obj.history
        .filter(
          (item): item is IBrowserHistoryEntry =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as IBrowserHistoryEntry).url === 'string' &&
            isSafeBrowserUrl((item as IBrowserHistoryEntry).url) &&
            typeof (item as IBrowserHistoryEntry).title === 'string' &&
            typeof (item as IBrowserHistoryEntry).visitedAt === 'number' &&
            typeof (item as IBrowserHistoryEntry).visitCount === 'number',
        )
        .slice(0, MAX_HISTORY)
    : [];

  return { bookmarks, history };
};

const readRawUnsafe = async (): Promise<IBrowserData> => {
  try {
    const raw = await fs.readFile(getFilePath(), 'utf-8');
    return sanitizeBrowserData(JSON.parse(raw));
  } catch {
    return { bookmarks: [], history: [] };
  }
};

const writeRawUnsafe = async (data: IBrowserData): Promise<void> => {
  await atomicWriteJson(getFilePath(), data, { mode: 0o600, pretty: true });
};

export const readBrowserData = async (): Promise<IBrowserData> =>
  withLock(() => readRawUnsafe());

export const addBookmark = async (url: string, title?: string): Promise<IBrowserData> => {
  const normalizedUrl = url.trim();
  if (!isSafeBrowserUrl(normalizedUrl)) {
    throw new Error('Invalid browser URL');
  }
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';

  return withLock(async () => {
    const data = await readRawUnsafe();
    const existingIdx = data.bookmarks.findIndex((b) => b.url === normalizedUrl);
    if (existingIdx !== -1) {
      const existing = data.bookmarks[existingIdx]!;
      const updated: IBrowserBookmark = {
        ...existing,
        title: trimmedTitle || existing.title || deriveTitleFromUrl(normalizedUrl),
      };
      data.bookmarks[existingIdx] = updated;
    } else {
      const next: IBrowserBookmark = {
        id: nanoid(10),
        title: trimmedTitle || deriveTitleFromUrl(normalizedUrl),
        url: normalizedUrl,
        createdAt: Date.now(),
      };
      data.bookmarks = [next, ...data.bookmarks].slice(0, MAX_BOOKMARKS);
    }
    await writeRawUnsafe(data);
    return data;
  });
};

export const removeBookmark = async (opts: { id?: string; url?: string }): Promise<IBrowserData> =>
  withLock(async () => {
    const data = await readRawUnsafe();
    data.bookmarks = data.bookmarks.filter((b) => {
      if (opts.id && b.id === opts.id) return false;
      if (opts.url && b.url === opts.url) return false;
      return true;
    });
    await writeRawUnsafe(data);
    return data;
  });

export const renameBookmark = async (id: string, title: string): Promise<IBrowserData> => {
  const trimmed = title.trim();
  if (!trimmed) {
    throw new Error('Bookmark title must not be empty');
  }
  return withLock(async () => {
    const data = await readRawUnsafe();
    data.bookmarks = data.bookmarks.map((b) => (b.id === id ? { ...b, title: trimmed } : b));
    await writeRawUnsafe(data);
    return data;
  });
};

export const recordHistory = async (url: string, title?: string): Promise<IBrowserData> => {
  const normalizedUrl = url.trim();
  if (!isSafeBrowserUrl(normalizedUrl)) {
    throw new Error('Invalid browser URL');
  }
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';

  return withLock(async () => {
    const data = await readRawUnsafe();
    const existing = data.history.find((h) => h.url === normalizedUrl);
    const prevCount = existing ? existing.visitCount : 0;
    const resolvedTitle = trimmedTitle || existing?.title || deriveTitleFromUrl(normalizedUrl);

    const entry: IBrowserHistoryEntry = {
      url: normalizedUrl,
      title: resolvedTitle,
      visitedAt: Date.now(),
      visitCount: prevCount + 1,
    };

    data.history = [entry, ...data.history.filter((h) => h.url !== normalizedUrl)].slice(
      0,
      MAX_HISTORY,
    );
    await writeRawUnsafe(data);
    return data;
  });
};

export const removeHistoryItem = async (url: string): Promise<IBrowserData> =>
  withLock(async () => {
    const data = await readRawUnsafe();
    data.history = data.history.filter((h) => h.url !== url);
    await writeRawUnsafe(data);
    return data;
  });

export const clearHistory = async (): Promise<IBrowserData> =>
  withLock(async () => {
    const data = await readRawUnsafe();
    data.history = [];
    await writeRawUnsafe(data);
    return data;
  });
