import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { createLogger } from '@/lib/logger';

const log = createLogger('agy-hooks');

const BASE_DIR = path.join(os.homedir(), '.purplemux');
export const AGY_HOOK_SCRIPT_PATH = path.join(BASE_DIR, 'agy-hook.sh');
const DEFAULT_AGY_HOOKS_JSON_PATH = path.join(os.homedir(), '.gemini', 'config', 'hooks.json');

export const AGY_HOOK_SCRIPT_CONTENT = `#!/bin/sh
EVENT="\${1:-}"
PAYLOAD=$(cat)
if [ "$EVENT" = "stop" ]; then
  printf '{"decision":"stop"}\\n'
elif [ "$EVENT" = "pre-tool-use" ]; then
  printf '{"decision":"allow"}\\n'
else
  printf '{}\\n'
fi
case "\${TMUX:-}" in
  *"/purple,"*) ;;
  *) exit 0 ;;
esac
PORT_FILE="$HOME/.purplemux/port"
TOKEN_FILE="$HOME/.purplemux/cli-token"
[ -f "$PORT_FILE" ] || exit 0
[ -f "$TOKEN_FILE" ] || exit 0
PORT=$(cat "$PORT_FILE")
TOKEN=$(cat "$TOKEN_FILE")
SESSION=$(tmux display-message -p '#{session_name}' 2>/dev/null) || SESSION=""
[ -n "$SESSION" ] || exit 0
printf '%s' "$PAYLOAD" | curl -sS --max-time 2 -X POST -o /dev/null \\
  -H "x-pmux-token: \${TOKEN}" \\
  -H "Content-Type: application/json" \\
  --data-binary @- \\
  "http://127.0.0.1:\${PORT}/api/status/hook?provider=agy&event=\${EVENT}&tmuxSession=\${SESSION}" 2>/dev/null || true
exit 0
`;

const writeManagedScript = async (target: string, body: string, mode: number): Promise<void> => {
  await fs.mkdir(path.dirname(target), { recursive: true });
  try {
    const existing = await fs.readFile(target, 'utf-8');
    if (existing === body) {
      await fs.chmod(target, mode).catch(() => {});
      return;
    }
  } catch {
    // Missing or unreadable; write below.
  }
  await fs.writeFile(target, body, { mode });
};

const buildPurplemuxHookSpec = (scriptPath: string) => ({
  SessionStart: [
    {
      type: 'command',
      command: `sh "${scriptPath}" session-start`,
      timeout: 3,
    },
  ],
  PreInvocation: [
    {
      type: 'command',
      command: `sh "${scriptPath}" pre-invocation`,
      timeout: 3,
    },
  ],
  PreToolUse: [
    {
      matcher: 'ask_question',
      hooks: [
        {
          type: 'command',
          command: `sh "${scriptPath}" pre-tool-use`,
          timeout: 3,
        },
      ],
    },
  ],
  PostToolUse: [
    {
      matcher: '*',
      hooks: [
        {
          type: 'command',
          command: `sh "${scriptPath}" post-tool-use`,
          timeout: 3,
        },
      ],
    },
  ],
  Stop: [
    {
      type: 'command',
      command: `sh "${scriptPath}" stop`,
      timeout: 3,
    },
  ],
});

export interface IEnsureAgyHooksOptions {
  hooksJsonPath?: string;
  scriptPath?: string;
}

export const ensureAgyHooksConfig = async (options: IEnsureAgyHooksOptions = {}): Promise<void> => {
  const scriptPath = options.scriptPath ?? AGY_HOOK_SCRIPT_PATH;
  const hooksJsonPath = options.hooksJsonPath ?? DEFAULT_AGY_HOOKS_JSON_PATH;

  await writeManagedScript(scriptPath, AGY_HOOK_SCRIPT_CONTENT, 0o700);
  await fs.mkdir(path.dirname(hooksJsonPath), { recursive: true });

  let existingRaw: string | null = null;
  let parsed: Record<string, unknown> = {};

  try {
    existingRaw = await fs.readFile(hooksJsonPath, 'utf-8');
    const rawJson = JSON.parse(existingRaw) as unknown;
    if (!rawJson || typeof rawJson !== 'object' || Array.isArray(rawJson)) {
      log.warn({ hooksJsonPath }, 'agy hooks.json is not a JSON object — skipping update');
      return;
    }
    parsed = rawJson as Record<string, unknown>;
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') {
      log.warn(
        { err: err instanceof Error ? err.message : err, hooksJsonPath },
        'failed to parse agy hooks.json — skipping update to preserve user file',
      );
      return;
    }
  }

  const nextSpec = buildPurplemuxHookSpec(scriptPath);
  const updated = { ...parsed, purplemux: nextSpec };
  const nextContent = JSON.stringify(updated, null, 2) + '\n';

  if (existingRaw === nextContent) return;
  await fs.writeFile(hooksJsonPath, nextContent, { mode: 0o600 });
};
