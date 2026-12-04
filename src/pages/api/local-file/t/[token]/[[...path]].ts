import { createReadStream } from 'fs';
import { readdir, readFile, realpath, stat } from 'fs/promises';
import path from 'path';
import { pipeline } from 'stream/promises';
import type { NextApiRequest, NextApiResponse } from 'next';
import {
  getLocalFileMime,
  isMarkdownFile,
  isPathInsideDir,
  verifyLocalFileToken,
} from '@/lib/local-file';
import {
  renderDirectoryHtml,
  renderMarkdownDocumentHtml,
  type IDirectoryListingEntry,
} from '@/lib/local-file-render';
import { createLogger } from '@/lib/logger';

const log = createLogger('local-file');

const MAX_MARKDOWN_BYTES = 5 * 1024 * 1024;
const LOCAL_FILE_SANDBOX_CSP = 'sandbox allow-scripts allow-forms allow-popups allow-modals';

const isActiveSandboxMime = (mime: string): boolean => {
  const base = mime.split(';')[0]?.trim().toLowerCase() ?? '';
  return (
    base === 'text/html' ||
    base === 'application/xhtml+xml' ||
    base === 'image/svg+xml' ||
    base === 'application/xml' ||
    base === 'text/xml' ||
    base === 'text/javascript' ||
    base === 'application/javascript'
  );
};

export const config = {
  api: {
    responseLimit: false,
  },
};

const errCodeOf = (err: unknown): string =>
  typeof err === 'object' && err !== null && 'code' in err ? String(err.code) : '';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = typeof req.query.token === 'string' ? req.query.token : '';
  const verified = verifyLocalFileToken(token);
  if (!verified) {
    return res.status(401).json({ error: 'Invalid or expired local file token' });
  }

  const rawSegments = Array.isArray(req.query.path)
    ? req.query.path
    : typeof req.query.path === 'string'
      ? [req.query.path]
      : [];

  for (const seg of rawSegments) {
    if (seg.includes('\0')) {
      return res.status(400).json({ error: 'Invalid path' });
    }
  }

  const rawPath = path.resolve('/', ...rawSegments);

  let targetReal: string;
  let info: Awaited<ReturnType<typeof stat>>;
  try {
    targetReal = await realpath(rawPath);
    info = await stat(targetReal);
  } catch (err) {
    const code = errCodeOf(err);
    if (code === 'ENOENT' || code === 'ENOTDIR') {
      return res.status(404).json({ error: 'Not found' });
    }
    if (code === 'EACCES' || code === 'EPERM') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return res.status(500).json({ error: 'Failed to inspect local path' });
  }

  if (!isPathInsideDir(targetReal, verified.allowedDir)) {
    return res.status(403).json({ error: 'Path outside allowed directory' });
  }

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  if (req.headers.origin === 'null') {
    res.setHeader('Access-Control-Allow-Origin', 'null');
    res.setHeader('Vary', 'Origin');
  }

  const reqUrl = new URL(req.url ?? '', 'http://muxbay.local');

  const serveFile = async (fileReal: string, fileInfo: Awaited<ReturnType<typeof stat>>) => {
    const accept = typeof req.headers.accept === 'string' ? req.headers.accept : '';
    const wantsRaw = req.query.raw === '1';

    if (
      isMarkdownFile(fileReal) &&
      !wantsRaw &&
      accept.includes('text/html') &&
      fileInfo.size <= MAX_MARKDOWN_BYTES
    ) {
      const markdown = await readFile(fileReal, 'utf8');
      const html = await renderMarkdownDocumentHtml({
        markdown,
        filePath: fileReal,
        allowedDir: verified.allowedDir,
        token,
        rawUrl: `${reqUrl.pathname}?raw=1`,
        postMessageNonce: verified.nonce,
      });
      res.setHeader('Content-Security-Policy', LOCAL_FILE_SANDBOX_CSP);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.status(200);
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      res.send(html);
      return;
    }

    const mime = getLocalFileMime(fileReal);
    if (isActiveSandboxMime(mime)) {
      res.setHeader('Content-Security-Policy', LOCAL_FILE_SANDBOX_CSP);
    }
    res.setHeader('Content-Type', mime);
    res.setHeader('Content-Length', String(fileInfo.size));
    if (mime === 'application/pdf') {
      res.setHeader('Content-Disposition', 'inline');
    }
    res.status(200);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    await pipeline(createReadStream(fileReal), res);
  };

  try {
    if (info.isDirectory()) {
      const wantsListing = req.query.list === '1';
      if (!wantsListing) {
        const indexPath = path.join(targetReal, 'index.html');
        try {
          const indexReal = await realpath(indexPath);
          if (isPathInsideDir(indexReal, verified.allowedDir)) {
            const indexInfo = await stat(indexReal);
            if (indexInfo.isFile()) {
              if (!reqUrl.pathname.endsWith('/')) {
                res.redirect(302, `${reqUrl.pathname}/${reqUrl.search}`);
                return;
              }
              await serveFile(indexReal, indexInfo);
              return;
            }
          }
        } catch {
          // No accessible index.html; fall through to directory listing
        }
      }

      const names = await readdir(targetReal);
      const entries: IDirectoryListingEntry[] = [];
      await Promise.all(
        names.map(async (name) => {
          try {
            const entryPath = path.join(targetReal, name);
            const entryStat = await stat(entryPath);
            entries.push({
              name,
              isDirectory: entryStat.isDirectory(),
              size: entryStat.size,
              mtimeMs: entryStat.mtimeMs,
            });
          } catch {
            // Skip broken symlinks or inaccessible entries
          }
        }),
      );

      const html = renderDirectoryHtml({
        dirPath: targetReal,
        allowedDir: verified.allowedDir,
        token,
        entries,
      });
      res.setHeader('Content-Security-Policy', LOCAL_FILE_SANDBOX_CSP);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.status(200);
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      res.send(html);
      return;
    }

    if (info.isFile()) {
      await serveFile(targetReal, info);
      return;
    }

    return res.status(400).json({ error: 'Unsupported local path type' });
  } catch (err) {
    const code = errCodeOf(err);
    if (code === 'ENOENT') return res.status(404).json({ error: 'Not found' });
    if (code === 'EACCES' || code === 'EPERM') return res.status(403).json({ error: 'Forbidden' });
    log.error(`local-file serve failed: ${err instanceof Error ? err.message : err}`);
    if (!res.headersSent) {
      return res.status(500).json({ error: 'Failed to serve local file' });
    }
  }
};

export default handler;
