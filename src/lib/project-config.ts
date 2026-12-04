import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile as execFileCb } from 'node:child_process';
import { promisify } from 'node:util';
import { createLogger } from '@/lib/logger';
import { buildSanitizedSubprocessEnv } from '@/lib/shell-env';
import {
  isTrustedProjectCommand,
  registerPendingCommandApproval,
} from '@/lib/trusted-commands-store';

const execFile = promisify(execFileCb);
const log = createLogger('project-config');

const CONFIG_FILENAMES = ['muxbay.json', '.muxbay.json'] as const;
const POST_CREATE_TIMEOUT_MS = 60_000;

export interface IProjectWorktreeConfig {
  copyFiles?: string[];
  postCreate?: string;
}

export interface IProjectConfig {
  worktree?: IProjectWorktreeConfig;
}

export interface IProjectWorktreeHookResult {
  configPath: string | null;
  copiedFiles: string[];
  skippedFiles: string[];
  postCreateRan: boolean;
  postCreatePendingApproval?: boolean;
  postCreateError?: string;
}

export const runProjectWorktreePostCreate = async (
  worktreeDir: string,
  postCreate: string,
): Promise<{ ran: boolean; error?: string }> => {
  const shell = process.env.SHELL || '/bin/sh';
  try {
    await execFile(shell, ['-c', postCreate], {
      cwd: worktreeDir,
      timeout: POST_CREATE_TIMEOUT_MS,
      maxBuffer: 512 * 1024,
      env: buildSanitizedSubprocessEnv(),
    });
    log.info(`Executed worktree.postCreate hook in ${worktreeDir}`);
    return { ran: true };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    log.warn(`worktree.postCreate hook failed in ${worktreeDir}: ${error}`);
    return { ran: false, error };
  }
};

export const isSafeRelativeCopyPath = (relPath: string): boolean => {
  if (typeof relPath !== 'string') return false;
  const trimmed = relPath.trim();
  if (!trimmed || trimmed.includes('\0')) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('\\')) return false;
  if (/^[a-zA-Z]:/.test(trimmed)) return false;
  if (path.isAbsolute(trimmed)) return false;

  const normalized = trimmed.replace(/\\/g, '/');
  const segments = normalized.split('/').filter((seg) => seg.length > 0 && seg !== '.');
  if (segments.length === 0) return false;
  if (segments.some((seg) => seg === '..')) return false;
  if (segments[0] === '.git') return false;
  return true;
};

const isPathStrictlyInside = (candidate: string, parentDir: string): boolean => {
  const rel = path.relative(parentDir, candidate);
  return Boolean(rel) && !rel.startsWith('..') && !path.isAbsolute(rel);
};

const copySafeWithinRepo = async (
  srcPath: string,
  destPath: string,
  repoReal: string,
  worktreeReal: string,
): Promise<boolean> => {
  const stat = await fs.lstat(srcPath);
  const srcReal = stat.isSymbolicLink() ? await fs.realpath(srcPath) : srcPath;
  if (!isPathStrictlyInside(srcReal, repoReal)) {
    log.warn(`Skipping symlink pointing outside repo root: "${srcPath}"`);
    return false;
  }

  const destParentReal = await fs.realpath(path.dirname(destPath));
  if (destParentReal !== worktreeReal && !isPathStrictlyInside(destParentReal, worktreeReal)) {
    log.warn(`Skipping destination escaping worktree: "${destPath}"`);
    return false;
  }

  const realStat = await fs.stat(srcReal);
  if (realStat.isDirectory()) {
    await fs.mkdir(destPath, { recursive: true });
    const entries = await fs.readdir(srcReal);
    for (const entry of entries) {
      await copySafeWithinRepo(
        path.join(srcReal, entry),
        path.join(destPath, entry),
        repoReal,
        worktreeReal,
      );
    }
    return true;
  }

  if (realStat.isFile()) {
    await fs.copyFile(srcReal, destPath);
    return true;
  }

  return false;
};

export const loadProjectConfig = async (
  repoRoot: string,
): Promise<{ config: IProjectConfig; configPath: string } | null> => {
  for (const filename of CONFIG_FILENAMES) {
    const candidate = path.join(repoRoot, filename);
    let raw: string;
    try {
      raw = await fs.readFile(candidate, 'utf8');
    } catch {
      continue;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      log.warn(`Failed to parse ${candidate}: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      log.warn(`Invalid ${candidate}: root must be a JSON object`);
      return null;
    }

    const obj = parsed as Record<string, unknown>;
    const config: IProjectConfig = {};
    if (obj.worktree && typeof obj.worktree === 'object' && !Array.isArray(obj.worktree)) {
      const wt = obj.worktree as Record<string, unknown>;
      const wtConfig: IProjectWorktreeConfig = {};
      if (Array.isArray(wt.copyFiles)) {
        wtConfig.copyFiles = wt.copyFiles.filter((item): item is string => typeof item === 'string');
      }
      if (typeof wt.postCreate === 'string' && wt.postCreate.trim()) {
        wtConfig.postCreate = wt.postCreate.trim();
      }
      config.worktree = wtConfig;
    }

    return { config, configPath: candidate };
  }

  return null;
};

export const applyProjectWorktreeHooks = async (
  repoRoot: string,
  worktreeDir: string,
): Promise<IProjectWorktreeHookResult> => {
  const loaded = await loadProjectConfig(repoRoot);
  if (!loaded) {
    return {
      configPath: null,
      copiedFiles: [],
      skippedFiles: [],
      postCreateRan: false,
    };
  }

  const { config, configPath } = loaded;
  const copiedFiles: string[] = [];
  const skippedFiles: string[] = [];
  const repoReal = await fs.realpath(repoRoot);
  const worktreeReal = await fs.realpath(worktreeDir);

  const copyList = config.worktree?.copyFiles ?? [];
  for (const rawRelPath of copyList) {
    if (!isSafeRelativeCopyPath(rawRelPath)) {
      log.warn(`Skipping unsafe copyFiles entry "${rawRelPath}" from ${configPath}`);
      skippedFiles.push(rawRelPath);
      continue;
    }

    const relPath = rawRelPath.trim();
    const srcCandidate = path.resolve(repoReal, relPath);
    const destCandidate = path.resolve(worktreeReal, relPath);

    if (!isPathStrictlyInside(srcCandidate, repoReal) || !isPathStrictlyInside(destCandidate, worktreeReal)) {
      skippedFiles.push(rawRelPath);
      continue;
    }

    let srcReal: string;
    try {
      srcReal = await fs.realpath(srcCandidate);
    } catch {
      skippedFiles.push(rawRelPath);
      continue;
    }

    if (!isPathStrictlyInside(srcReal, repoReal)) {
      log.warn(`Skipping copyFiles symlink outside repo root: "${rawRelPath}"`);
      skippedFiles.push(rawRelPath);
      continue;
    }

    try {
      await fs.mkdir(path.dirname(destCandidate), { recursive: true });
      const copied = await copySafeWithinRepo(srcReal, destCandidate, repoReal, worktreeReal);
      if (copied) {
        copiedFiles.push(relPath);
      } else {
        skippedFiles.push(rawRelPath);
      }
    } catch (err) {
      log.warn(`Failed to copy "${relPath}" to worktree: ${err instanceof Error ? err.message : String(err)}`);
      skippedFiles.push(rawRelPath);
    }
  }

  let postCreateRan = false;
  let postCreatePendingApproval = false;
  let postCreateError: string | undefined;
  const postCreate = config.worktree?.postCreate;
  if (postCreate) {
    const trusted = await isTrustedProjectCommand('worktree-post-create', repoReal, postCreate);
    if (!trusted) {
      postCreatePendingApproval = true;
      registerPendingCommandApproval({
        kind: 'worktree-post-create',
        scopePath: repoReal,
        command: postCreate,
        worktreeDir: worktreeReal,
      });
      log.warn(`Blocked untrusted worktree.postCreate hook in ${repoReal} (awaiting approval)`);
    } else {
      const execResult = await runProjectWorktreePostCreate(worktreeReal, postCreate);
      postCreateRan = execResult.ran;
      postCreateError = execResult.error;
    }
  }

  return {
    configPath,
    copiedFiles,
    skippedFiles,
    postCreateRan,
    ...(postCreatePendingApproval ? { postCreatePendingApproval: true } : {}),
    ...(postCreateError ? { postCreateError } : {}),
  };
};
