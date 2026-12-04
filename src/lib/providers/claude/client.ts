// Hook settings path mirrors HOOK_SETTINGS_PATH (lib/hook-settings.ts) and
// the workspace prompt path mirrors getClaudePromptPath (lib/claude-prompt.ts).
// Kept literal here because this module runs in the browser and cannot import
// node-only modules. Update both sides together if those paths move.

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WORKSPACE_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;

interface IBuildClaudeLaunchCommandOptions {
  workspaceId?: string | null;
  dangerouslySkipPermissions?: boolean;
  resumeSessionId?: string | null;
}

export const buildClaudeLaunchCommand = ({
  workspaceId,
  dangerouslySkipPermissions,
  resumeSessionId,
}: IBuildClaudeLaunchCommandOptions): string => {
  const parts: string[] = [];
  if (resumeSessionId && UUID_RE.test(resumeSessionId)) {
    parts.push(`--resume ${resumeSessionId}`);
  }
  parts.push('--settings ~/.purplemux/hooks.json');
  if (workspaceId && WORKSPACE_ID_RE.test(workspaceId)) {
    parts.push(`--append-system-prompt-file ~/.purplemux/workspaces/${workspaceId}/claude-prompt.md`);
  }
  if (dangerouslySkipPermissions) parts.push('--dangerously-skip-permissions');
  return `claude ${parts.join(' ')}`;
};
