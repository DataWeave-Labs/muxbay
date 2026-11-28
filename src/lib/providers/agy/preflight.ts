import { execFile as execFileCb } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { promisify } from 'util';
import { getShellPath } from '@/lib/preflight';
import { parseSemanticVersion } from '@/lib/process-utils';
import { resolveAgyDir } from '@/lib/providers/agy/session-detection';
import type { IAgentPreflight } from '@/lib/providers/types';

const execFile = promisify(execFileCb);
const CMD_TIMEOUT = 5_000;

export const runAgyPreflight = async (): Promise<IAgentPreflight> => {
  const resolvedPath = await getShellPath();
  const env = { ...process.env, PATH: resolvedPath };
  let installed = false;
  let version: string | null = null;
  let binaryPath: string | null = null;

  try {
    const { stdout } = await execFile('agy', ['--version'], { timeout: CMD_TIMEOUT, env });
    installed = true;
    version = parseSemanticVersion(stdout);
  } catch {
    return { installed: false, version: null, binaryPath: null, loggedIn: false };
  }

  try {
    const { stdout } = await execFile('which', ['agy'], { timeout: CMD_TIMEOUT, env });
    binaryPath = stdout.trim() || null;
  } catch {
    binaryPath = null;
  }

  const agyDir = resolveAgyDir();
  let loggedIn = false;
  for (const marker of ['settings.json', 'installation_id']) {
    try {
      await fs.access(path.join(agyDir, marker));
      loggedIn = true;
      break;
    } catch {
      // Check next marker.
    }
  }

  return { installed, version, binaryPath, loggedIn };
};
