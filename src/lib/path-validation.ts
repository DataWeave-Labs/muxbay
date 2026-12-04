import path from 'path';
import os from 'os';
import fs from 'fs';

const CLAUDE_PROJECTS_DIR = path.join(os.homedir(), '.claude', 'projects');
const CODEX_SESSIONS_DIR = path.join(os.homedir(), '.codex', 'sessions');
const DEFAULT_PI_SESSIONS_DIR = path.join(os.homedir(), '.pi', 'agent', 'sessions');
const OMP_SESSIONS_DIR = path.join(os.homedir(), '.omp', 'agent', 'sessions');
const AGY_BRAIN_DIR = path.join(os.homedir(), '.gemini', 'antigravity-cli', 'brain');

const PI_SETTINGS_CACHE_TTL_MS = 30_000;

const g = globalThis as unknown as {
  __ptPiSettingsCache?: { dir: string; expiresAt: number };
};

const piSessionsDir = (): string => {
  if (process.env.PI_CODING_AGENT_SESSION_DIR) return process.env.PI_CODING_AGENT_SESSION_DIR;
  const now = Date.now();
  if (g.__ptPiSettingsCache && now < g.__ptPiSettingsCache.expiresAt) {
    return g.__ptPiSettingsCache.dir;
  }
  let dir = DEFAULT_PI_SESSIONS_DIR;
  try {
    const settings = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.pi', 'agent', 'settings.json'), 'utf-8')) as { sessionDir?: unknown };
    if (typeof settings.sessionDir === 'string' && settings.sessionDir.trim()) {
      dir = settings.sessionDir.replace(/^~(?=$|\/)/, os.homedir());
    }
  } catch {
    // Use Pi's default session root.
  }
  g.__ptPiSettingsCache = { dir, expiresAt: now + PI_SETTINGS_CACHE_TTL_MS };
  return dir;
};

const realpathWithFallback = (target: string): string => {
  const resolved = path.resolve(target);
  try {
    return fs.realpathSync(resolved);
  } catch {
    const parent = path.dirname(resolved);
    if (parent === resolved) return resolved;
    return path.join(realpathWithFallback(parent), path.basename(resolved));
  }
};

const isWithin = (filePath: string, root: string): boolean => {
  const resolved = realpathWithFallback(filePath);
  const resolvedRoot = realpathWithFallback(root);
  return resolved.startsWith(resolvedRoot + path.sep) && resolved.endsWith('.jsonl');
};

export const isCodexJsonlPath = (filePath: string): boolean => {
  return isWithin(filePath, CODEX_SESSIONS_DIR);
};

export const isPiJsonlPath = (filePath: string): boolean =>
  isWithin(filePath, piSessionsDir());

export const isOmpJsonlPath = (filePath: string): boolean =>
  isWithin(filePath, OMP_SESSIONS_DIR);

export const isAgyJsonlPath = (filePath: string): boolean =>
  isWithin(filePath, AGY_BRAIN_DIR);

export const isAllowedJsonlPath = (filePath: string): boolean => {
  if (!path.resolve(filePath).endsWith('.jsonl')) return false;
  return (
    isWithin(filePath, CLAUDE_PROJECTS_DIR) ||
    isWithin(filePath, CODEX_SESSIONS_DIR) ||
    isPiJsonlPath(filePath) ||
    isOmpJsonlPath(filePath) ||
    isAgyJsonlPath(filePath)
  );
};

export const sanitizeAllowedJsonlPath = (filePath: string | null | undefined): string | null =>
  typeof filePath === 'string' && filePath.trim() && isAllowedJsonlPath(filePath)
    ? filePath
    : null;
