import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { verifyRequestSession } from '@/lib/auth';
import { verifyCliToken } from '@/lib/cli-token';
import { isSafeBrowserUrl } from '@/lib/url-safety';
import {
  addBookmark,
  clearHistory,
  readBrowserData,
  recordHistory,
  removeBookmark,
  removeHistoryItem,
  renameBookmark,
} from '@/lib/browser-data-store';

const BrowserDataActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('add-bookmark'),
    url: z.string().min(1),
    title: z.string().max(200).optional(),
  }),
  z.object({
    action: z.literal('remove-bookmark'),
    id: z.string().optional(),
    url: z.string().optional(),
  }),
  z.object({
    action: z.literal('rename-bookmark'),
    id: z.string().min(1),
    title: z.string().trim().min(1).max(200),
  }),
  z.object({
    action: z.literal('record-history'),
    url: z.string().min(1),
    title: z.string().max(200).optional(),
  }),
  z.object({
    action: z.literal('remove-history'),
    url: z.string().min(1),
  }),
  z.object({
    action: z.literal('clear-history'),
  }),
]);

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (!(await verifyRequestSession(req.headers.cookie)) && !verifyCliToken(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    const data = await readBrowserData();
    return res.status(200).json(data);
  }

  if (req.method === 'POST') {
    const parsed = BrowserDataActionSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request body' });
    }

    const payload = parsed.data;
    switch (payload.action) {
      case 'add-bookmark': {
        if (!isSafeBrowserUrl(payload.url)) {
          return res.status(400).json({ error: 'Invalid browser URL' });
        }
        const updated = await addBookmark(payload.url, payload.title);
        return res.status(200).json(updated);
      }
      case 'remove-bookmark': {
        if (!payload.id && !payload.url) {
          return res.status(400).json({ error: 'id or url is required' });
        }
        const updated = await removeBookmark({ id: payload.id, url: payload.url });
        return res.status(200).json(updated);
      }
      case 'rename-bookmark': {
        const updated = await renameBookmark(payload.id, payload.title);
        return res.status(200).json(updated);
      }
      case 'record-history': {
        if (!isSafeBrowserUrl(payload.url)) {
          return res.status(400).json({ error: 'Invalid browser URL' });
        }
        const updated = await recordHistory(payload.url, payload.title);
        return res.status(200).json(updated);
      }
      case 'remove-history': {
        const updated = await removeHistoryItem(payload.url);
        return res.status(200).json(updated);
      }
      case 'clear-history': {
        const updated = await clearHistory();
        return res.status(200).json(updated);
      }
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;
