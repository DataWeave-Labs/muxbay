export const isSafeHttpUrl = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isSafeLocalFileUrl = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || !/^file:\/\//i.test(trimmed)) return false;
  if (trimmed.includes('\0')) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'file:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host !== '' && host !== 'localhost') return false;
    if (!parsed.pathname.startsWith('/')) return false;
    if (parsed.pathname.includes('\0') || /%00/i.test(parsed.pathname)) return false;
    return true;
  } catch {
    return false;
  }
};

export const isSafeBrowserUrl = (value: unknown): value is string =>
  isSafeHttpUrl(value) || isSafeLocalFileUrl(value);

const unwrapMatchingQuotes = (input: string): string => {
  if (input.length >= 2) {
    const first = input[0];
    const last = input[input.length - 1];
    if ((first === '"' && last === '"') || (first === '\'' && last === '\'')) {
      return input.slice(1, -1).trim();
    }
  }
  return input;
};

const encodeLocalPathToFileUrl = (rawPath: string): string => {
  if (rawPath.includes('\0')) return '';
  const hashIdx = rawPath.indexOf('#');
  const pathPart = hashIdx >= 0 ? rawPath.slice(0, hashIdx) : rawPath;
  const hashPart = hashIdx >= 0 ? rawPath.slice(hashIdx) : '';

  const isHome = pathPart === '~' || pathPart.startsWith('~/');
  const trailingSlash = pathPart.length > 1 && pathPart.endsWith('/');
  const rawSegments = pathPart.split('/');
  const encodedSegments: string[] = [];

  for (let i = 0; i < rawSegments.length; i++) {
    const seg = rawSegments[i]!;
    if (!seg) continue;
    if (i === 0 && isHome && seg === '~') {
      encodedSegments.push('~');
    } else {
      encodedSegments.push(encodeURIComponent(seg));
    }
  }

  const joined = encodedSegments.join('/');
  const suffix = trailingSlash && joined ? '/' : '';
  const candidate = `file:///${joined}${suffix}${hashPart}`;
  return isSafeLocalFileUrl(candidate) ? candidate : '';
};

export const normalizeBrowserInput = (input: string): string => {
  const trimmed = unwrapMatchingQuotes(input.trim());
  if (!trimmed) return '';

  if (/^file:\/\//i.test(trimmed)) {
    if (!isSafeLocalFileUrl(trimmed)) return '';
    try {
      const parsed = new URL(trimmed);
      const pathWithoutLeadingSlash = parsed.pathname.replace(/^\/+/, '');
      return `file:///${pathWithoutLeadingSlash}${parsed.search}${parsed.hash}`;
    } catch {
      return '';
    }
  }

  if (trimmed.startsWith('/') || trimmed === '~' || trimmed.startsWith('~/')) {
    return encodeLocalPathToFileUrl(trimmed);
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return isSafeHttpUrl(trimmed) ? trimmed : '';
  }

  if (/^localhost(:|\/|$)/i.test(trimmed) || /^(\d{1,3}\.){3}\d{1,3}(:|\/|$)/.test(trimmed)) {
    const candidate = `http://${trimmed}`;
    return isSafeHttpUrl(candidate) ? candidate : '';
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return '';
  }

  const candidate = `https://${trimmed}`;
  return isSafeHttpUrl(candidate) ? candidate : '';
};

export const extractLocalFileLabel = (fileUrl: string): string => {
  if (!isSafeLocalFileUrl(fileUrl)) return 'Local File';
  try {
    const parsed = new URL(fileUrl);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1];
    if (!last) return 'Local File';
    try {
      return decodeURIComponent(last);
    } catch {
      return last;
    }
  } catch {
    return 'Local File';
  }
};

const LOCAL_FILE_PROXY_RE = /^\/api\/local-file\/t\/[^/]+(\/.*)?$/;

export const proxyUrlToDisplayFileUrl = (url: string): string | null => {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim(), 'http://muxbay.local');
    const match = parsed.pathname.match(LOCAL_FILE_PROXY_RE);
    if (!match) return null;

    const restPath = match[1] ?? '/';
    const pathWithoutLeadingSlash = restPath.replace(/^\/+/, '');
    const params = new URLSearchParams(parsed.search);
    params.delete('_r');
    const qs = params.toString();
    const search = qs ? `?${qs}` : '';
    const candidate = `file:///${pathWithoutLeadingSlash}${search}${parsed.hash}`;
    return isSafeLocalFileUrl(candidate) ? candidate : null;
  } catch {
    return null;
  }
};

export const markdownUrlTransform = (url: string): string => {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  // Reject control characters that browsers strip when parsing schemes
  if (/[\x00-\x1f\x7f]/.test(trimmed)) return '';

  if (/^file:\/\//i.test(trimmed)) {
    return isSafeLocalFileUrl(trimmed) ? trimmed : '';
  }

  if (/^(https?|mailto):/i.test(trimmed)) {
    if (/^mailto:/i.test(trimmed)) return trimmed;
    return isSafeHttpUrl(trimmed) ? trimmed : '';
  }

  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('?') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('//'))
  ) {
    return trimmed;
  }

  const colonIdx = trimmed.indexOf(':');
  const slashIdx = trimmed.indexOf('/');
  const queryIdx = trimmed.indexOf('?');
  const hashIdx = trimmed.indexOf('#');
  const firstDelim = [slashIdx, queryIdx, hashIdx]
    .filter((i) => i >= 0)
    .reduce((min, i) => Math.min(min, i), Infinity);

  if (colonIdx !== -1 && colonIdx < firstDelim) {
    return '';
  }

  if (trimmed.startsWith('//')) {
    return '';
  }

  return trimmed;
};

export const sanitizeRelativeRedirectPath = (value: unknown, fallback = '/'): string => {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== 'string') return fallback;
  if (
    !raw.startsWith('/') ||
    raw.startsWith('//') ||
    raw.includes('\\') ||
    /[\x00-\x20\x7f]/.test(raw)
  ) {
    return fallback;
  }
  try {
    const parsed = new URL(raw, 'http://muxbay.invalid');
    if (parsed.origin !== 'http://muxbay.invalid' || !parsed.pathname.startsWith('/')) {
      return fallback;
    }
    return raw;
  } catch {
    return fallback;
  }
};
