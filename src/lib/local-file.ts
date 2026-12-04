import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { realpath, stat } from 'fs/promises';
import os from 'os';
import path from 'path';
import { getRuntimeAuthSecret } from '@/lib/auth-runtime';
import { isSafeLocalFileUrl } from '@/lib/url-safety';

const TOKEN_DOMAIN = 'muxbay-local-file-v1';
const DEFAULT_TTL_SECONDS = 4 * 60 * 60;
const NONCE_RE = /^[a-f0-9]{16,64}$/i;

interface ILocalFileTokenPayload {
  d: string;
  e: number;
  n?: string;
}

export interface IVerifiedLocalFileToken {
  allowedDir: string;
  exp: number;
  nonce?: string;
}

export type TResolveLocalPathResult =
  | {
      ok: true;
      proxyUrl: string;
      displayUrl: string;
      realPath: string;
      isDirectory: boolean;
      basename: string;
      markdownNonce: string;
    }
  | {
      ok: false;
      status: 400 | 403 | 404 | 500;
      code: 'invalid-target' | 'not-found' | 'access-denied' | 'unsupported-type' | 'server-error';
      error: string;
    };

const deriveSigningKey = (): Buffer | null => {
  const secret = getRuntimeAuthSecret();
  if (!secret) return null;
  return createHmac('sha256', secret).update(TOKEN_DOMAIN).digest();
};

export const signLocalFileToken = (
  allowedDir: string,
  ttlSeconds: number = DEFAULT_TTL_SECONDS,
  nonce?: string,
): string => {
  const key = deriveSigningKey();
  if (!key) {
    throw new Error('NEXTAUTH_SECRET is not configured');
  }
  const payload: ILocalFileTokenPayload = {
    d: allowedDir,
    e: Math.floor(Date.now() / 1000) + ttlSeconds,
    ...(nonce ? { n: nonce } : {}),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = createHmac('sha256', key).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sigB64}`;
};

export const verifyLocalFileToken = (token: string): IVerifiedLocalFileToken | null => {
  if (typeof token !== 'string' || !token) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1 || token.indexOf('.', dotIdx + 1) !== -1) {
    return null;
  }

  const key = deriveSigningKey();
  if (!key) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  if (!payloadB64 || !sigB64) return null;

  try {
    const providedSig = Buffer.from(sigB64, 'base64url');
    const expectedSig = createHmac('sha256', key).update(payloadB64).digest();
    if (providedSig.length !== expectedSig.length || !timingSafeEqual(providedSig, expectedSig)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as Partial<ILocalFileTokenPayload>;
    if (
      typeof parsed.d !== 'string' ||
      !path.isAbsolute(parsed.d) ||
      typeof parsed.e !== 'number' ||
      !Number.isFinite(parsed.e) ||
      parsed.e <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    if (parsed.n !== undefined && (typeof parsed.n !== 'string' || !NONCE_RE.test(parsed.n))) {
      return null;
    }
    return {
      allowedDir: parsed.d,
      exp: parsed.e,
      ...(parsed.n ? { nonce: parsed.n } : {}),
    };
  } catch {
    return null;
  }
};

export const isPathInsideDir = (targetReal: string, allowedDir: string): boolean => {
  if (allowedDir === path.sep) {
    return targetReal.startsWith(path.sep);
  }
  return targetReal === allowedDir || targetReal.startsWith(allowedDir + path.sep);
};

export const encodeLocalFsPath = (fsPath: string): string =>
  fsPath.split(path.sep).filter(Boolean).map(encodeURIComponent).join('/');

const expandTildePath = (fsPath: string): string => {
  const home = os.homedir();
  if (fsPath === '~' || fsPath === '/~') return home;
  if (fsPath.startsWith('~/')) return path.join(home, fsPath.slice(2));
  if (fsPath.startsWith('/~/')) return path.join(home, fsPath.slice(3));
  return fsPath;
};

const unwrapQuotes = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.length >= 2) {
    const first = trimmed[0];
    const last = trimmed[trimmed.length - 1];
    if ((first === '"' && last === '"') || (first === '\'' && last === '\'')) {
      return trimmed.slice(1, -1).trim();
    }
  }
  return trimmed;
};

export const resolveRequestedLocalPath = async (rawTarget: string): Promise<TResolveLocalPathResult> => {
  if (typeof rawTarget !== 'string') {
    return { ok: false, status: 400, code: 'invalid-target', error: 'target must be a string' };
  }

  const trimmed = unwrapQuotes(rawTarget);
  if (!trimmed || trimmed.includes('\0')) {
    return { ok: false, status: 400, code: 'invalid-target', error: 'Invalid local file target' };
  }

  let fsPath = '';
  let search = '';
  let hash = '';

  if (/^file:\/\//i.test(trimmed)) {
    if (!isSafeLocalFileUrl(trimmed)) {
      return { ok: false, status: 400, code: 'invalid-target', error: 'Invalid local file URL' };
    }
    try {
      const parsed = new URL(trimmed);
      fsPath = decodeURIComponent(parsed.pathname);
      search = parsed.search;
      hash = parsed.hash;
    } catch {
      return { ok: false, status: 400, code: 'invalid-target', error: 'Invalid local file URL encoding' };
    }
  } else if (trimmed.startsWith('/') || trimmed === '~' || trimmed.startsWith('~/')) {
    const hashIdx = trimmed.indexOf('#');
    fsPath = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
    hash = hashIdx >= 0 ? trimmed.slice(hashIdx) : '';
  } else {
    return { ok: false, status: 400, code: 'invalid-target', error: 'Target must be an absolute path, ~ path, or file:// URL' };
  }

  if (!fsPath || fsPath.includes('\0')) {
    return { ok: false, status: 400, code: 'invalid-target', error: 'Invalid local file path' };
  }

  fsPath = expandTildePath(fsPath);
  if (!path.isAbsolute(fsPath)) {
    return { ok: false, status: 400, code: 'invalid-target', error: 'Local file path must be absolute' };
  }

  let real: string;
  let info: Awaited<ReturnType<typeof stat>>;
  try {
    real = await realpath(fsPath);
    info = await stat(real);
  } catch (err) {
    const code = typeof err === 'object' && err !== null && 'code' in err ? String(err.code) : '';
    if (code === 'ENOENT' || code === 'ENOTDIR') {
      return { ok: false, status: 404, code: 'not-found', error: 'Local file or directory not found' };
    }
    if (code === 'EACCES' || code === 'EPERM') {
      return { ok: false, status: 403, code: 'access-denied', error: 'Access denied to local file or directory' };
    }
    return { ok: false, status: 400, code: 'invalid-target', error: 'Unable to access local path' };
  }

  if (!info.isFile() && !info.isDirectory()) {
    return { ok: false, status: 400, code: 'unsupported-type', error: 'Target is neither a file nor a directory' };
  }

  const markdownNonce = randomBytes(16).toString('hex');
  let token: string;
  try {
    const allowedDir = info.isDirectory() ? real : path.dirname(real);
    token = signLocalFileToken(allowedDir, DEFAULT_TTL_SECONDS, markdownNonce);
  } catch {
    return { ok: false, status: 500, code: 'server-error', error: 'Server token signing is not configured' };
  }

  const encodedPath = encodeLocalFsPath(real);
  const trailingSlash = info.isDirectory() && encodedPath ? '/' : '';
  const proxyUrl = `/api/local-file/t/${token}/${encodedPath}${trailingSlash}${search}${hash}`;
  const displayUrl = `file:///${encodedPath}${trailingSlash}${search}${hash}`;

  return {
    ok: true,
    proxyUrl,
    displayUrl,
    realPath: real,
    isDirectory: info.isDirectory(),
    basename: path.basename(real) || '/',
    markdownNonce,
  };
};

const MIME_BY_EXT: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.cjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.bmp': 'image/bmp',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.wasm': 'application/wasm',
  '.xml': 'application/xml; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.markdown': 'text/markdown; charset=utf-8',
  '.mdx': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.log': 'text/plain; charset=utf-8',
  '.ts': 'text/plain; charset=utf-8',
  '.tsx': 'text/plain; charset=utf-8',
  '.jsx': 'text/plain; charset=utf-8',
  '.py': 'text/plain; charset=utf-8',
  '.sh': 'text/plain; charset=utf-8',
  '.zsh': 'text/plain; charset=utf-8',
  '.bash': 'text/plain; charset=utf-8',
  '.yaml': 'text/plain; charset=utf-8',
  '.yml': 'text/plain; charset=utf-8',
  '.toml': 'text/plain; charset=utf-8',
  '.ini': 'text/plain; charset=utf-8',
  '.sql': 'text/plain; charset=utf-8',
  '.rs': 'text/plain; charset=utf-8',
  '.go': 'text/plain; charset=utf-8',
  '.java': 'text/plain; charset=utf-8',
  '.c': 'text/plain; charset=utf-8',
  '.cpp': 'text/plain; charset=utf-8',
  '.h': 'text/plain; charset=utf-8',
  '.rb': 'text/plain; charset=utf-8',
  '.php': 'text/plain; charset=utf-8',
  '.swift': 'text/plain; charset=utf-8',
  '.kt': 'text/plain; charset=utf-8',
  '.diff': 'text/plain; charset=utf-8',
  '.patch': 'text/plain; charset=utf-8',
};

export const getLocalFileMime = (filePath: string): string => {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_BY_EXT[ext] ?? 'application/octet-stream';
};

export const isMarkdownFile = (filePath: string): boolean => {
  const ext = path.extname(filePath).toLowerCase();
  return ext === '.md' || ext === '.markdown';
};
