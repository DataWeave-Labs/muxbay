import { execFile as execFileCb } from 'child_process';
import os from 'os';
import { promisify } from 'util';
import type { IRuntimePreflightResult } from '@/types/preflight';
import { buildShellEnv, defaultShell as resolveDefaultShell } from '@/lib/shell-env';
import { PRISTINE_ENV } from '@/lib/pristine-env';
import { claudeProvider } from '@/lib/providers/claude';
import { runCodexPreflight, invalidateCodexPreflight } from '@/lib/providers/codex/preflight';
import { runPiPreflight } from '@/lib/providers/pi/preflight';
import { runOmpPreflight } from '@/lib/providers/omp/preflight';
import { runAgyPreflight } from '@/lib/providers/agy/preflight';
import { parseSemanticVersion } from '@/lib/process-utils';

const execFile = promisify(execFileCb);
const CMD_TIMEOUT = 5000;
const RUNTIME_CACHE_TTL = 30_000;
const PREFLIGHT_CACHE_TTL = 1_000;

const g = globalThis as unknown as {
  __ptShellPathCache?: string | null;
  __ptShellPathPromise?: Promise<string> | null;
  __ptRuntimeCache?: { result: IRuntimePreflightResult; checkedAt: number } | null;
  __ptRuntimeInflight?: Promise<IRuntimePreflightResult> | null;
  __ptPreflightCache?: { result: IPreflightResult; checkedAt: number } | null;
  __ptPreflightInflight?: Promise<IPreflightResult> | null;
};

const defaultShell = () => os.userInfo().shell || resolveDefaultShell();

const resolveShellPathAsync = async (): Promise<string> => {
  const shell = defaultShell();
  try {
    const { stdout } = await execFile(shell, ['-ilc', 'echo -n "$PATH"'], {
      timeout: CMD_TIMEOUT,
      env: {
        ...buildShellEnv(),
        SHELL: shell,
        DISABLE_AUTO_UPDATE: 'true',
        ZSH_TMUX_AUTOSTARTED: 'true',
      },
    });
    return stdout.toString().trim();
  } catch {
    return PRISTINE_ENV.PATH || '';
  }
};

export const initShellPath = async (): Promise<void> => {
  g.__ptShellPathCache = await resolveShellPathAsync();
};

export const getShellPath = async (): Promise<string> => {
  if (g.__ptShellPathCache) return g.__ptShellPathCache;
  if (!g.__ptShellPathPromise) {
    g.__ptShellPathPromise = resolveShellPathAsync().then((result) => {
      g.__ptShellPathCache = result;
      g.__ptShellPathPromise = null;
      return result;
    });
  }
  return g.__ptShellPathPromise;
};
const MIN_TMUX_VERSION = 2.9;

interface IToolStatus {
  installed: boolean;
  version: string | null;
}

interface IPreflightResult {
  tmux: IToolStatus & { compatible: boolean };
  git: IToolStatus;
  brew?: IToolStatus;
  clt?: { installed: boolean };
}

const checkTool = async (
  cmd: string,
  args: string[],
  parseVersion: (stdout: string) => string | null,
): Promise<IToolStatus> => {
  try {
    const resolvedPath = await getShellPath();
    const { stdout } = await execFile(cmd, args, { timeout: CMD_TIMEOUT, env: { ...process.env, PATH: resolvedPath } });
    return { installed: true, version: parseVersion(stdout) };
  } catch {
    return { installed: false, version: null };
  }
};

const isTmuxCompatible = (tool: IToolStatus): boolean =>
  tool.installed && tool.version !== null && parseFloat(tool.version) >= MIN_TMUX_VERSION;

const checkClt = async (): Promise<{ installed: boolean }> => {
  try {
    await execFile('xcode-select', ['-p'], { timeout: CMD_TIMEOUT });
    return { installed: true };
  } catch {
    return { installed: false };
  }
};

export const getPreflightStatus = async (): Promise<IPreflightResult> => {
  await getShellPath();
  const [tmux, git] = await Promise.all([
    checkTool('tmux', ['-V'], parseSemanticVersion),
    checkTool('git', ['--version'], parseSemanticVersion),
  ]);

  const coreReady = isTmuxCompatible(tmux) && git.installed;

  const result: IPreflightResult = {
    tmux: { ...tmux, compatible: isTmuxCompatible(tmux) },
    git,
  };

  if (!coreReady) {
    if (process.platform === 'darwin') {
      const [brew, clt] = await Promise.all([
        checkTool('brew', ['--version'], parseSemanticVersion),
        checkClt(),
      ]);
      result.brew = brew;
      result.clt = clt;
    }
  }

  return result;
};

export const getCachedPreflightStatus = async (): Promise<IPreflightResult> => {
  if (g.__ptPreflightCache && Date.now() - g.__ptPreflightCache.checkedAt < PREFLIGHT_CACHE_TTL) {
    return g.__ptPreflightCache.result;
  }
  if (g.__ptPreflightInflight) return g.__ptPreflightInflight;

  g.__ptPreflightInflight = getPreflightStatus()
    .then((result) => {
      g.__ptPreflightCache = { result, checkedAt: Date.now() };
      g.__ptPreflightInflight = null;
      return result;
    })
    .catch((err) => {
      g.__ptPreflightInflight = null;
      throw err;
    });

  return g.__ptPreflightInflight;
};

export const getRuntimePreflightStatus = async (): Promise<IRuntimePreflightResult> => {
  await getShellPath();
  const [tmux, git, claudeFull, codex, pi, omp, agy] = await Promise.all([
    checkTool('tmux', ['-V'], parseSemanticVersion),
    checkTool('git', ['--version'], parseSemanticVersion),
    claudeProvider.preflight(),
    runCodexPreflight(),
    runPiPreflight(),
    runOmpPreflight(),
    runAgyPreflight(),
  ]);

  return {
    tmux: { ...tmux, compatible: isTmuxCompatible(tmux) },
    git,
    claude: {
      installed: claudeFull.installed,
      version: claudeFull.version,
      binaryPath: claudeFull.binaryPath,
      loggedIn: claudeFull.loggedIn,
    },
    codex: {
      installed: codex.installed,
      version: codex.version,
      binaryPath: codex.binaryPath,
    },
    pi,
    omp,
    agy,
  };
};

export const getCachedRuntimePreflight = async (): Promise<IRuntimePreflightResult> => {
  if (g.__ptRuntimeCache && Date.now() - g.__ptRuntimeCache.checkedAt < RUNTIME_CACHE_TTL) {
    return g.__ptRuntimeCache.result;
  }
  if (g.__ptRuntimeInflight) return g.__ptRuntimeInflight;

  g.__ptRuntimeInflight = getRuntimePreflightStatus()
    .then((result) => {
      g.__ptRuntimeCache = { result, checkedAt: Date.now() };
      g.__ptRuntimeInflight = null;
      return result;
    })
    .catch((err) => {
      g.__ptRuntimeInflight = null;
      throw err;
    });

  return g.__ptRuntimeInflight;
};

export const invalidateRuntimeCache = (): void => {
  g.__ptRuntimeCache = null;
  g.__ptRuntimeInflight = null;
  g.__ptShellPathCache = null;
  g.__ptShellPathPromise = null;
  invalidateCodexPreflight();
};
