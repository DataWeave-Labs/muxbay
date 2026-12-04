import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { createLogger } from '@/lib/logger';
import { ensureAgyHooksConfig } from '@/lib/providers/agy/hook-config';
import { STATUSLINE_SCRIPT_PATH, STATUSLINE_SCRIPT_CONTENT } from '@/lib/statusline-script';

const log = createLogger('hooks');
const codexLog = createLogger('codex-hook');

const BASE_DIR = path.join(os.homedir(), '.purplemux');
const HOOKS_FILE = path.join(BASE_DIR, 'hooks.json');
const PORT_FILE = path.join(BASE_DIR, 'port');
const HOOK_SCRIPT = path.join(BASE_DIR, 'status-hook.sh');
const CODEX_HOOK_SCRIPT = path.join(BASE_DIR, 'codex-hook.sh');

export const HOOK_SETTINGS_PATH = HOOKS_FILE;
export const CODEX_HOOK_SCRIPT_PATH = CODEX_HOOK_SCRIPT;

const HOOK_SCRIPT_CONTENT = `#!/bin/sh
EVENT="\${1:-poll}"
if [ ! -t 0 ]; then
  PAYLOAD=$(cat)
else
  PAYLOAD="{}"
fi
[ -n "$PAYLOAD" ] || PAYLOAD="{}"
PORT_FILE="$HOME/.purplemux/port"
TOKEN_FILE="$HOME/.purplemux/cli-token"
[ -f "$PORT_FILE" ] || exit 0
[ -f "$TOKEN_FILE" ] || exit 0
PORT=$(cat "$PORT_FILE")
TOKEN=$(cat "$TOKEN_FILE")
SESSION=$(tmux display-message -p '#{session_name}' 2>/dev/null) || SESSION=""
[ -n "$SESSION" ] || exit 0
printf '%s' "$PAYLOAD" | curl -sS --max-time 2 -X POST -o /dev/null \\
  -H 'Content-Type: application/json' \\
  -H "x-pmux-token: \${TOKEN}" \\
  --data-binary @- \\
  "http://127.0.0.1:\${PORT}/api/status/hook?provider=claude&event=\${EVENT}&tmuxSession=\${SESSION}" 2>/dev/null || true
exit 0
`;

const CODEX_HOOK_SCRIPT_CONTENT = `#!/usr/bin/env bash
set -u
PORT_FILE="$HOME/.purplemux/port"
TOKEN_FILE="$HOME/.purplemux/cli-token"
[ -f "$PORT_FILE" ] || exit 0
[ -f "$TOKEN_FILE" ] || exit 0
PORT=$(cat "$PORT_FILE")
TOKEN=$(cat "$TOKEN_FILE")
SESSION=$(tmux display-message -p '#{session_name}' 2>/dev/null) || SESSION=""

curl -sS -X POST -o /dev/null \\
  -H "x-pmux-token: \${TOKEN}" \\
  -H "Content-Type: application/json" \\
  --data-binary @- \\
  "http://127.0.0.1:\${PORT}/api/status/hook?provider=codex&tmuxSession=\${SESSION}" 2>/dev/null || true
exit 0
`;

const hookEntry = (event: string, matcher = '', timeout = 3) => [
  {
    matcher,
    hooks: [
      {
        type: 'command',
        command: `sh "${HOOK_SCRIPT}" ${event}`,
        timeout,
      },
    ],
  },
];

const buildHookSettings = () => ({
  hooks: {
    SessionStart: hookEntry('session-start'),
    UserPromptSubmit: hookEntry('prompt-submit'),
    PreToolUse: hookEntry('pre-tool-use', 'AskUserQuestion|ExitPlanMode'),
    PostToolUse: hookEntry('post-tool-use'),
    PostToolUseFailure: hookEntry('post-tool-use'),
    PermissionRequest: hookEntry('permission-request'),
    Notification: hookEntry('notification'),
    Stop: hookEntry('stop'),
    StopFailure: hookEntry('stop'),
    PreCompact: hookEntry('pre-compact'),
    PostCompact: hookEntry('post-compact'),
  },
  statusLine: {
    type: 'command' as const,
    command: `sh "${STATUSLINE_SCRIPT_PATH}"`,
  },
});

const writeManagedScript = async (target: string, body: string, mode: number): Promise<void> => {
  try {
    const existing = await fs.readFile(target, 'utf-8');
    if (existing !== body) {
      await fs.writeFile(target, body, { mode });
    }
  } catch {
    await fs.writeFile(target, body, { mode });
  }
  await fs.chmod(target, mode);
};

export interface IEnsureHookSettingsResult {
  codexHookInstallFailed: boolean;
}

export const ensureHookSettings = async (port: number): Promise<IEnsureHookSettingsResult> => {
  await fs.mkdir(BASE_DIR, { recursive: true, mode: 0o700 });

  await fs.writeFile(PORT_FILE, String(port), { mode: 0o600 });

  await writeManagedScript(HOOK_SCRIPT, HOOK_SCRIPT_CONTENT, 0o700);
  await writeManagedScript(STATUSLINE_SCRIPT_PATH, STATUSLINE_SCRIPT_CONTENT, 0o700);

  let codexHookInstallFailed = false;
  try {
    await writeManagedScript(CODEX_HOOK_SCRIPT, CODEX_HOOK_SCRIPT_CONTENT, 0o700);
  } catch (err) {
    codexHookInstallFailed = true;
    codexLog.error({ err }, 'codex-hook script write failed');
  }

  try {
    await ensureAgyHooksConfig();
  } catch (err) {
    log.warn({ err }, 'agy hooks config install failed');
  }

  const settings = buildHookSettings();
  const content = JSON.stringify(settings, null, 2) + '\n';

  try {
    const existing = await fs.readFile(HOOKS_FILE, 'utf-8');
    if (existing === content) return { codexHookInstallFailed };
  } catch {
    // file doesn't exist yet
  }

  await fs.writeFile(HOOKS_FILE, content, { mode: 0o600 });
  log.debug(`${HOOKS_FILE} created`);
  return { codexHookInstallFailed };
};

export const removePortFile = async (): Promise<void> => {
  try {
    await fs.unlink(PORT_FILE);
  } catch {
    // already removed
  }
};
