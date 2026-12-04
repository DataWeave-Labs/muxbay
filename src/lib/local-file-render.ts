import { realpathSync } from 'fs';
import path from 'path';
import React, { type AnchorHTMLAttributes, type ImgHTMLAttributes } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { encodeLocalFsPath, isPathInsideDir } from '@/lib/local-file';
import { isSafeHttpUrl, isSafeLocalFileUrl, markdownUrlTransform } from '@/lib/url-safety';

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const parseLocalRef = (
  raw: string,
): { fsPath: string; search: string; hash: string } | null => {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('\0')) return null;

  if (/^file:\/\//i.test(trimmed)) {
    if (!isSafeLocalFileUrl(trimmed)) return null;
    try {
      const parsed = new URL(trimmed);
      const fsPath = decodeURIComponent(parsed.pathname);
      if (!fsPath || fsPath.includes('\0')) return null;
      return { fsPath, search: parsed.search, hash: parsed.hash };
    } catch {
      return null;
    }
  }

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    const hashIdx = trimmed.indexOf('#');
    const preHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
    const hash = hashIdx >= 0 ? trimmed.slice(hashIdx) : '';
    const queryIdx = preHash.indexOf('?');
    const fsPath = queryIdx >= 0 ? preHash.slice(0, queryIdx) : preHash;
    const search = queryIdx >= 0 ? preHash.slice(queryIdx) : '';
    if (!fsPath || fsPath.includes('\0')) return null;
    return { fsPath, search, hash };
  }

  return null;
};

const resolveRealSafe = (fsPath: string): string => {
  const normalized = path.resolve(fsPath);
  try {
    return realpathSync(normalized);
  } catch {
    return normalized;
  }
};

const rewriteLocalRef = (
  raw: string,
  allowedDir: string,
  token: string,
): { rewritten: string; isOutOfDirLocal: boolean } | null => {
  const parsed = parseLocalRef(raw);
  if (!parsed) return null;

  const resolved = resolveRealSafe(parsed.fsPath);
  const encoded = encodeLocalFsPath(resolved);
  if (isPathInsideDir(resolved, allowedDir)) {
    return {
      rewritten: `/api/local-file/t/${token}/${encoded}${parsed.search}${parsed.hash}`,
      isOutOfDirLocal: false,
    };
  }

  return {
    rewritten: `file:///${encoded}${parsed.search}${parsed.hash}`,
    isOutOfDirLocal: true,
  };
};

const DOCUMENT_CSS = `
:root {
  color-scheme: light dark;
  --bg: #f8fafc;
  --surface: #ffffff;
  --surface-muted: #f1f5f9;
  --border: #e2e8f0;
  --text: #0f172a;
  --muted: #64748b;
  --accent: #0284c7;
  --code-bg: #f1f5f9;
  --pre-bg: #0f172a;
  --pre-text: #e2e8f0;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #070d18;
    --surface: #0b1424;
    --surface-muted: #111d32;
    --border: #1e293b;
    --text: #e2e8f0;
    --muted: #94a3b8;
    --accent: #38bdf8;
    --code-bg: #152238;
    --pre-bg: #09111e;
    --pre-text: #e2e8f0;
  }
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 20px;
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
  font-size: 12px;
}
.topbar-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.topbar-title {
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}
.topbar-path {
  color: var(--muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.topbar-btn {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--surface-muted);
  color: var(--text);
  text-decoration: none;
  font-weight: 500;
}
.topbar-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}
main {
  max-width: 880px;
  margin: 24px auto 48px;
  padding: 28px 32px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
}
@media (max-width: 640px) {
  main {
    margin: 0;
    padding: 20px 16px;
    border-left: none;
    border-right: none;
    border-radius: 0;
  }
}
h1, h2, h3, h4, h5, h6 {
  line-height: 1.3;
  margin-top: 1.5em;
  margin-bottom: 0.6em;
  font-weight: 650;
}
h1:first-child, h2:first-child { margin-top: 0; }
h1 { font-size: 1.75rem; border-bottom: 1px solid var(--border); padding-bottom: 0.35em; }
h2 { font-size: 1.35rem; border-bottom: 1px solid var(--border); padding-bottom: 0.25em; }
h3 { font-size: 1.12rem; }
p, ul, ol, blockquote, table, pre { margin: 0 0 1em; }
ul, ol { padding-left: 1.5em; }
li + li { margin-top: 0.25em; }
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
blockquote {
  margin-left: 0;
  padding: 4px 16px;
  border-left: 3px solid var(--accent);
  color: var(--muted);
  background: var(--surface-muted);
  border-radius: 0 6px 6px 0;
}
code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.88em;
  background: var(--code-bg);
  padding: 0.15em 0.4em;
  border-radius: 4px;
}
pre {
  background: var(--pre-bg);
  color: var(--pre-text);
  padding: 14px 16px;
  border-radius: 8px;
  overflow-x: auto;
  border: 1px solid var(--border);
}
pre code {
  background: transparent;
  padding: 0;
  font-size: 0.85rem;
  color: inherit;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}
th, td {
  border: 1px solid var(--border);
  padding: 8px 12px;
  text-align: left;
}
th {
  background: var(--surface-muted);
  font-weight: 600;
}
img {
  max-width: 100%;
  height: auto;
  border-radius: 6px;
}
hr {
  border: none;
  border-top: 1px solid var(--border);
  margin: 1.5em 0;
}
input[type="checkbox"] {
  margin-right: 0.45em;
  accent-color: var(--accent);
}
.hljs-comment, .hljs-quote { color: #64748b; font-style: italic; }
.hljs-keyword, .hljs-selector-tag, .hljs-subst { color: #c084fc; }
.hljs-string, .hljs-doctag, .hljs-regexp { color: #34d399; }
.hljs-title, .hljs-section, .hljs-selector-id { color: #38bdf8; }
.hljs-number, .hljs-literal, .hljs-variable, .hljs-template-variable { color: #fbbf24; }
.hljs-type, .hljs-built_in { color: #60a5fa; }
.hljs-attr, .hljs-attribute { color: #93c5fd; }
`;

export const renderMarkdownDocumentHtml = async (opts: {
  markdown: string;
  filePath: string;
  allowedDir: string;
  token: string;
  rawUrl: string;
  postMessageNonce?: string;
}): Promise<string> => {
  const [{ default: ReactMarkdown }, { default: remarkGfm }, { default: rehypeHighlight }] =
    await Promise.all([
      import('react-markdown'),
      import('remark-gfm'),
      import('rehype-highlight'),
    ]);

  const urlTransform = (rawUrl: string): string => {
    if (parseLocalRef(rawUrl)) return rawUrl.trim();
    return markdownUrlTransform(rawUrl);
  };

  type TMarkdownExtraProps = { node?: unknown };
  const components = {
    a: ({ href, children, node: _node, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & TMarkdownExtraProps) => {
      void _node;
      if (typeof href === 'string') {
        const local = rewriteLocalRef(href, opts.allowedDir, opts.token);
        if (local) {
          if (local.isOutOfDirLocal) {
            return React.createElement(
              'a',
              {
                ...rest,
                href: local.rewritten,
                'data-muxbay-local': '1',
                title: local.rewritten,
              },
              children,
            );
          }
          return React.createElement('a', { ...rest, href: local.rewritten }, children);
        }
        if (isSafeHttpUrl(href)) {
          return React.createElement(
            'a',
            { ...rest, href, target: '_blank', rel: 'noopener noreferrer' },
            children,
          );
        }
      }
      return React.createElement('a', { ...rest, href }, children);
    },
    img: ({ src, alt, node: _node, ...rest }: ImgHTMLAttributes<HTMLImageElement> & TMarkdownExtraProps) => {
      void _node;
      let resolvedSrc = typeof src === 'string' && src.trim() ? src : undefined;
      if (resolvedSrc) {
        const local = rewriteLocalRef(resolvedSrc, opts.allowedDir, opts.token);
        if (local) {
          resolvedSrc = local.isOutOfDirLocal ? undefined : local.rewritten;
        }
      }
      return React.createElement('img', { ...rest, src: resolvedSrc, alt: alt ?? '' });
    },
  };

  const bodyMarkup = renderToStaticMarkup(
    React.createElement(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeHighlight],
        urlTransform,
        components,
      },
      opts.markdown,
    ),
  );

  const fileName = escapeHtml(path.basename(opts.filePath));
  const fullPath = escapeHtml(opts.filePath);
  const escapedRawUrl = escapeHtml(opts.rawUrl);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${fileName}</title>
<style>${DOCUMENT_CSS}</style>
</head>
<body>
<header class="topbar">
  <div class="topbar-meta">
    <span class="topbar-title">${fileName}</span>
    <span class="topbar-path" title="${fullPath}">${fullPath}</span>
  </div>
  <a class="topbar-btn" href="${escapedRawUrl}">Raw</a>
</header>
<main>${bodyMarkup}</main>
<script>
(function () {
  var nonce = ${JSON.stringify(opts.postMessageNonce ?? '')};
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[data-muxbay-local="1"]') : null;
    if (!a) return;
    var url = a.getAttribute('href');
    if (!url) return;
    e.preventDefault();
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'muxbay:open-local-file', url: url, nonce: nonce }, '*');
    }
  });
})();
</script>
</body>
</html>`;
};

export interface IDirectoryListingEntry {
  name: string;
  isDirectory: boolean;
  size: number;
  mtimeMs: number;
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
};

const getBadgeLabel = (name: string, isDirectory: boolean): string => {
  if (isDirectory) return 'DIR';
  const ext = path.extname(name).toLowerCase();
  if (ext === '.html' || ext === '.htm') return 'HTML';
  if (ext === '.md' || ext === '.markdown' || ext === '.mdx') return 'MD';
  if (ext === '.pdf') return 'PDF';
  if (['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.avif', '.ico'].includes(ext)) return 'IMG';
  if (!ext) return 'FILE';
  return ext.slice(1).toUpperCase().slice(0, 6);
};

export const renderDirectoryHtml = (opts: {
  dirPath: string;
  allowedDir: string;
  token: string;
  entries: IDirectoryListingEntry[];
}): string => {
  const sorted = [...opts.entries].sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  });

  const parentDir = path.dirname(opts.dirPath);
  const canGoUp = opts.dirPath !== opts.allowedDir && isPathInsideDir(parentDir, opts.allowedDir);
  const parentEncoded = encodeLocalFsPath(parentDir);
  const parentHref = `/api/local-file/t/${opts.token}/${parentEncoded}${parentEncoded ? '/' : ''}`;

  const currentEncoded = encodeLocalFsPath(opts.dirPath);
  const baseHref = `/api/local-file/t/${opts.token}/${currentEncoded}${currentEncoded ? '/' : ''}`;

  const rows: string[] = [];
  if (canGoUp) {
    rows.push(
      `<li><a href="${escapeHtml(parentHref)}"><span class="badge badge-dir">DIR</span><span class="name">../</span><span class="size">—</span></a></li>`,
    );
  }

  for (const entry of sorted) {
    const badge = escapeHtml(getBadgeLabel(entry.name, entry.isDirectory));
    const displayName = escapeHtml(entry.isDirectory ? `${entry.name}/` : entry.name);
    const href = `${baseHref}${encodeURIComponent(entry.name)}${entry.isDirectory ? '/' : ''}`;
    const sizeText = entry.isDirectory ? '—' : escapeHtml(formatFileSize(entry.size));
    const badgeClass = entry.isDirectory ? 'badge badge-dir' : 'badge';
    rows.push(
      `<li><a href="${escapeHtml(href)}"><span class="${badgeClass}">${badge}</span><span class="name">${displayName}</span><span class="size">${sizeText}</span></a></li>`,
    );
  }

  const title = escapeHtml(path.basename(opts.dirPath) || '/');
  const fullPath = escapeHtml(opts.dirPath);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>${DOCUMENT_CSS}
.dir-list { list-style: none; padding: 0; margin: 0; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
.dir-list li + li { border-top: 1px solid var(--border); margin-top: 0; }
.dir-list a {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  color: var(--text);
  text-decoration: none;
}
.dir-list a:hover { background: var(--surface-muted); text-decoration: none; }
.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  padding: 2px 6px;
  border-radius: 5px;
  font-size: 11px;
  font-weight: 600;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  background: var(--surface-muted);
  color: var(--muted);
  border: 1px solid var(--border);
}
.badge-dir { color: var(--accent); border-color: color-mix(in srgb, var(--accent) 40%, var(--border)); }
.name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 13px; }
.size { color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.empty { color: var(--muted); font-size: 13px; text-align: center; padding: 24px 0; }
</style>
</head>
<body>
<header class="topbar">
  <div class="topbar-meta">
    <span class="topbar-title">${title}</span>
    <span class="topbar-path" title="${fullPath}">${fullPath}</span>
  </div>
</header>
<main>
  ${rows.length > 0 ? `<ul class="dir-list">${rows.join('')}</ul>` : '<p class="empty">Empty directory</p>'}
</main>
</body>
</html>`;
};
