import { getDangerouslySkipPermissions } from '@/lib/config-store';
import { HOOK_SETTINGS_PATH } from '@/lib/hook-settings';
import { getClaudePromptPath } from '@/lib/claude-prompt';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WORKSPACE_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;

const shellSingleQuote = (value: string): string => `'${value.replace(/'/g, `'\\''`)}'`;

export const isValidSessionId = (id: unknown): id is string =>
  typeof id === 'string' && UUID_RE.test(id);

export const buildClaudeFlags = async (workspaceId?: string): Promise<string> => {
  if (workspaceId !== undefined && !WORKSPACE_ID_RE.test(workspaceId)) {
    throw new Error(`Invalid workspace ID format: ${workspaceId}`);
  }
  const skipPerms = await getDangerouslySkipPermissions();
  const parts = [`--settings ${shellSingleQuote(HOOK_SETTINGS_PATH)}`];
  if (workspaceId) {
    parts.push(`--append-system-prompt-file ${shellSingleQuote(getClaudePromptPath(workspaceId))}`);
  }
  if (skipPerms) parts.push('--dangerously-skip-permissions');
  return parts.join(' ');
};

export const buildResumeCommand = async (sessionId: string, workspaceId?: string): Promise<string> => {
  if (!isValidSessionId(sessionId)) {
    throw new Error(`Invalid session ID format: ${sessionId}`);
  }
  const flags = await buildClaudeFlags(workspaceId);
  return `claude --resume ${sessionId} ${flags}`;
};
