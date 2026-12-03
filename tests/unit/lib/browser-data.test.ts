import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { NextApiRequest, NextApiResponse } from 'next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockHome = vi.hoisted(() => ({ value: '' }));

vi.mock('os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('os')>();
  return {
    ...actual,
    default: { ...actual, homedir: () => mockHome.value },
    homedir: () => mockHome.value,
  };
});

const createMockRes = () => {
  const headers: Record<string, string | string[]> = {};
  let statusCode = 200;
  let body: unknown = null;

  const res = {
    setHeader(key: string, value: string | string[]) {
      headers[key.toLowerCase()] = value;
      return res;
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(data: unknown) {
      body = data;
      return res;
    },
  };

  return {
    res: res as unknown as NextApiResponse,
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
    headers,
  };
};

describe('browser-data-store & /api/browser-data', () => {
  const origSecret = process.env.NEXTAUTH_SECRET;
  let tmpHome = '';

  beforeEach(async () => {
    vi.resetModules();
    tmpHome = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-browser-data-test-'));
    mockHome.value = tmpHome;
    process.env.NEXTAUTH_SECRET = 'test-browser-data-secret-32-chars-min!!';
  });

  afterEach(async () => {
    process.env.NEXTAUTH_SECRET = origSecret;
    if (tmpHome) {
      await fs.rm(tmpHome, { recursive: true, force: true });
      tmpHome = '';
      mockHome.value = '';
    }
  });

  it('adds, upserts, renames, removes bookmarks and rejects unsafe URLs', async () => {
    const { addBookmark, readBrowserData, renameBookmark, removeBookmark } = await import(
      '@/lib/browser-data-store'
    );

    expect(await readBrowserData()).toEqual({ bookmarks: [], history: [] });

    await expect(addBookmark('javascript:alert(1)')).rejects.toThrow();
    await expect(addBookmark('file://remote-host/share/doc.html')).rejects.toThrow();

    const s1 = await addBookmark('https://example.com/docs', 'Docs');
    expect(s1.bookmarks).toHaveLength(1);
    expect(s1.bookmarks[0]?.title).toBe('Docs');

    // Local file bookmark with derived title
    const s2 = await addBookmark('file:///Users/alice/walkthrough%20v2.md');
    expect(s2.bookmarks).toHaveLength(2);
    expect(s2.bookmarks[0]?.title).toBe('walkthrough v2.md');

    // Upsert title for same URL
    const s3 = await addBookmark('https://example.com/docs', 'Updated Docs');
    expect(s3.bookmarks).toHaveLength(2);
    const docsId = s3.bookmarks.find((b) => b.url === 'https://example.com/docs')!.id;
    expect(s3.bookmarks.find((b) => b.id === docsId)?.title).toBe('Updated Docs');

    // Rename by id
    const s4 = await renameBookmark(docsId, 'API Docs');
    expect(s4.bookmarks.find((b) => b.id === docsId)?.title).toBe('API Docs');

    // Remove by id and by url
    const s5 = await removeBookmark({ id: docsId });
    expect(s5.bookmarks).toHaveLength(1);
    const s6 = await removeBookmark({ url: 'file:///Users/alice/walkthrough%20v2.md' });
    expect(s6.bookmarks).toHaveLength(0);
  });

  it('records deduplicated history, increments visitCount, caps at MAX_HISTORY, removes and clears', async () => {
    const { MAX_HISTORY, clearHistory, recordHistory, removeHistoryItem } = await import(
      '@/lib/browser-data-store'
    );

    await expect(recordHistory('data:text/html,hi')).rejects.toThrow();

    await recordHistory('https://one.dev', 'One');
    await recordHistory('https://two.dev', 'Two');
    const s3 = await recordHistory('https://one.dev');

    expect(s3.history.map((h) => h.url)).toEqual(['https://one.dev', 'https://two.dev']);
    expect(s3.history[0]?.visitCount).toBe(2);
    expect(s3.history[0]?.title).toBe('One');

    const s4 = await removeHistoryItem('https://two.dev');
    expect(s4.history).toHaveLength(1);

    for (let i = 0; i < MAX_HISTORY + 15; i++) {
      await recordHistory(`https://site-${i}.dev`, `Site ${i}`);
    }
    const afterCap = await recordHistory('https://newest.dev', 'Newest');
    expect(afterCap.history).toHaveLength(MAX_HISTORY);
    expect(afterCap.history[0]?.url).toBe('https://newest.dev');

    const cleared = await clearHistory();
    expect(cleared.history).toEqual([]);
  });

  it('enforces auth, method checks, and URL validation on /api/browser-data', async () => {
    const { SESSION_COOKIE, signSessionToken } = await import('@/lib/auth');
    const { default: handler } = await import('@/pages/api/browser-data');

    // 401 when unauthenticated
    const unauth = createMockRes();
    await handler(
      { method: 'GET', headers: {} } as unknown as NextApiRequest,
      unauth.res,
    );
    expect(unauth.statusCode).toBe(401);

    const token = await signSessionToken();
    const cookie = `${SESSION_COOKIE}=${token}`;

    // 405 on unsupported method
    const putRes = createMockRes();
    await handler(
      { method: 'PUT', headers: { cookie }, body: {} } as unknown as NextApiRequest,
      putRes.res,
    );
    expect(putRes.statusCode).toBe(405);

    // 400 on invalid URLs
    for (const badUrl of ['javascript:alert(1)', 'file://remote/share/x.html']) {
      const badRes = createMockRes();
      await handler(
        {
          method: 'POST',
          headers: { cookie },
          body: { action: 'add-bookmark', url: badUrl },
        } as unknown as NextApiRequest,
        badRes.res,
      );
      expect(badRes.statusCode).toBe(400);
    }

    // Valid bookmark + history lifecycle
    const addRes = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { cookie },
        body: { action: 'add-bookmark', url: 'file:///tmp/demo.html', title: 'Demo' },
      } as unknown as NextApiRequest,
      addRes.res,
    );
    expect(addRes.statusCode).toBe(200);
    expect((addRes.body as { bookmarks: unknown[] }).bookmarks).toHaveLength(1);

    const histRes = createMockRes();
    await handler(
      {
        method: 'POST',
        headers: { cookie },
        body: { action: 'record-history', url: 'https://muxbay.dev', title: 'MuxBay' },
      } as unknown as NextApiRequest,
      histRes.res,
    );
    expect(histRes.statusCode).toBe(200);
    expect((histRes.body as { history: unknown[] }).history).toHaveLength(1);

    const getRes = createMockRes();
    await handler(
      { method: 'GET', headers: { cookie } } as unknown as NextApiRequest,
      getRes.res,
    );
    expect(getRes.statusCode).toBe(200);
    expect((getRes.body as { bookmarks: unknown[]; history: unknown[] }).bookmarks).toHaveLength(1);
    expect((getRes.body as { bookmarks: unknown[]; history: unknown[] }).history).toHaveLength(1);
  });
});
