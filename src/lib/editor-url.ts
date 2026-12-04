import { isSafeHttpUrl } from '@/lib/url-safety';

export type TEditorPreset =
  | 'code-server'
  | 'vscode'
  | 'vscode-insiders'
  | 'cursor'
  | 'windsurf'
  | 'zed'
  | 'custom'
  | 'off';

export const EDITOR_PRESETS: readonly TEditorPreset[] = [
  'code-server',
  'vscode',
  'vscode-insiders',
  'cursor',
  'windsurf',
  'zed',
  'custom',
  'off',
] as const;

export const ALLOWED_EDITOR_SCHEMES = new Set([
  'http:',
  'https:',
  'vscode:',
  'vscode-insiders:',
  'cursor:',
  'windsurf:',
  'zed:',
  'jetbrains:',
  'idea:',
  'webstorm:',
  'pycharm:',
  'phpstorm:',
  'goland:',
  'clion:',
  'rider:',
  'rubymine:',
  'fleet:',
  'subl:',
  'sublime:',
  'emacs:',
  'nvim:',
  'mvim:',
  'hx:',
  'helix:',
  'nova:',
  'bbedit:',
  'txmt:',
  'trae:',
  'kiro:',
  'codium:',
  'vscodium:',
  'positron:',
  'antigravity:',
]);

export const isValidEditorPreset = (value: unknown): value is TEditorPreset =>
  typeof value === 'string' && (EDITOR_PRESETS as readonly string[]).includes(value);

const ensureLeadingSlash = (folder: string): string =>
  folder.startsWith('/') ? folder : `/${folder}`;

const encodePathSegments = (folderPath: string): string => {
  const trailingSlash = folderPath.length > 1 && folderPath.endsWith('/');
  const encoded = folderPath
    .split('/')
    .map((segment) => (segment ? encodeURIComponent(segment) : ''))
    .join('/');
  if (trailingSlash && !encoded.endsWith('/')) {
    return `${encoded}/`;
  }
  return encoded || '/';
};

export const buildEditorUrl = (
  preset: TEditorPreset,
  url: string,
  folder: string,
): string | null => {
  const path = ensureLeadingSlash(folder || '/');
  const folderPath = path.endsWith('/') ? path : `${path}/`;
  const encodedPath = encodePathSegments(path);
  const encodedFolderPath = encodePathSegments(folderPath);
  const encoded = encodeURIComponent(path);

  switch (preset) {
    case 'code-server': {
      const base = url.trim();
      if (!base || !isSafeHttpUrl(base)) return null;
      const separator = base.includes('?') ? '&' : '?';
      return `${base}${separator}folder=${encoded}`;
    }
    case 'vscode':
      return `vscode://file${encodedFolderPath}?windowId=_blank`;
    case 'vscode-insiders':
      return `vscode-insiders://file${encodedFolderPath}?windowId=_blank`;
    case 'cursor':
      return `cursor://file${encodedFolderPath}?windowId=_blank`;
    case 'windsurf':
      return `windsurf://file${encodedFolderPath}?windowId=_blank`;
    case 'zed':
      return `zed://file${encodedPath}`;
    case 'custom': {
      const template = url.trim();
      if (!template) return null;
      return template
        .replace(/\{folderEncoded\}/g, encoded)
        .replace(/\{folder\}/g, encodedPath);
    }
    case 'off':
      return null;
    default:
      return null;
  }
};

export const isWebEditorUrl = (target: string): boolean =>
  /^https?:\/\//i.test(target);

export const isSafeEditorTarget = (target: string): boolean => {
  if (typeof target !== 'string') return false;
  const trimmed = target.trim();
  if (!trimmed || /[\x00-\x1f\x7f]/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    const scheme = parsed.protocol.toLowerCase();
    if (!ALLOWED_EDITOR_SCHEMES.has(scheme)) return false;
    if (scheme === 'http:' || scheme === 'https:') {
      return Boolean(parsed.hostname);
    }
    return true;
  } catch {
    return false;
  }
};

export const isValidEditorUrlTemplate = (value: string): boolean => {
  if (typeof value !== 'string') return false;
  if (value === '') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.length > 2048 || /[\x00-\x1f\x7f]/.test(trimmed)) return false;
  const sample = trimmed
    .replace(/\{folderEncoded\}/g, '%2Ftmp')
    .replace(/\{folder\}/g, '/tmp');
  return isSafeEditorTarget(sample);
};
