import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { readSidebarItems, writeSidebarItems } from '@/lib/sidebar-items-store';
import { isSafeHttpUrl, sanitizeRelativeRedirectPath } from '@/lib/url-safety';

const isValidSidebarUrl = (url: string): boolean =>
  (url.startsWith('/') && sanitizeRelativeRedirectPath(url, '') === url) || isSafeHttpUrl(url);

const SidebarItemsSchema = z.object({
  custom: z.array(z.object({
    id: z.string(),
    name: z.string(),
    icon: z.string(),
    url: z.string().refine(isValidSidebarUrl, { message: 'Invalid URL' }),
    enabled: z.boolean(),
  })),
  disabledBuiltinIds: z.array(z.string()),
  order: z.array(z.string()),
});

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'GET') {
    const data = await readSidebarItems();
    return res.status(200).json(data);
  }

  if (req.method === 'PUT') {
    const parsed = SidebarItemsSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid format' });
    }
    await writeSidebarItems(parsed.data);
    return res.status(200).json({ success: true });
  }

  res.setHeader('Allow', 'GET, PUT');
  return res.status(405).json({ error: 'Method not allowed' });
};

export default handler;
