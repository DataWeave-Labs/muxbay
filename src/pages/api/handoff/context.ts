import type { NextApiRequest, NextApiResponse } from 'next';
import { execFile as execFileCb } from 'node:child_process';
import { promisify } from 'node:util';
import { capturePaneContent, getSessionCwd } from '@/lib/tmux';
import { trimRecentOutput } from '@/lib/agent-handoff';

const execFile = promisify(execFileCb);
const GIT_TIMEOUT_MS = 3000;

const runGitSafe = async (cwd: string, args: string[]): Promise<string | null> => {
  try {
    const { stdout } = await execFile('git', ['-C', cwd, ...args], {
      timeout: GIT_TIMEOUT_MS,
      maxBuffer: 256 * 1024,
    });
    const trimmed = stdout.trim();
    return trimmed.length > 0 ? trimmed : null;
  } catch {
    return null;
  }
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = (req.body ?? {}) as { sessionName?: unknown; cwd?: unknown };
  const sessionName = typeof body.sessionName === 'string' ? body.sessionName.trim() : '';
  const explicitCwd = typeof body.cwd === 'string' ? body.cwd.trim() : '';

  const [rawCapture, sessionCwd] = await Promise.all([
    sessionName ? capturePaneContent(sessionName).catch(() => null) : Promise.resolve(null),
    sessionName && !explicitCwd ? getSessionCwd(sessionName).catch(() => null) : Promise.resolve(null),
  ]);

  const resolvedCwd = explicitCwd || sessionCwd || null;
  const recentOutput = rawCapture ? trimRecentOutput(rawCapture, 80, 6000) : '';

  let branch: string | null = null;
  let gitStatus: string | null = null;
  let gitDiffStat: string | null = null;

  if (resolvedCwd) {
    const isGit = await runGitSafe(resolvedCwd, ['rev-parse', '--is-inside-work-tree']);
    if (isGit === 'true') {
      [branch, gitStatus, gitDiffStat] = await Promise.all([
        runGitSafe(resolvedCwd, ['rev-parse', '--abbrev-ref', 'HEAD']),
        runGitSafe(resolvedCwd, ['status', '--short']),
        runGitSafe(resolvedCwd, ['diff', '--stat', 'HEAD']),
      ]);
    }
  }

  return res.status(200).json({
    cwd: resolvedCwd,
    branch,
    gitStatus,
    gitDiffStat,
    recentOutput,
  });
};

export default handler;
