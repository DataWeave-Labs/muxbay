import type { TPanelType } from '@/types/terminal';

export type THandoffPanelType = 'claude-code' | 'codex-cli' | 'agy-cli' | 'pi-cli';
export type THandoffBaseProvider = 'claude' | 'codex' | 'agy' | 'pi';

export interface IHandoffTarget {
  panelType: THandoffPanelType;
  baseProvider: THandoffBaseProvider;
  label: string;
}

export const HANDOFF_TARGETS: readonly IHandoffTarget[] = [
  { panelType: 'claude-code', baseProvider: 'claude', label: 'Claude Code' },
  { panelType: 'codex-cli', baseProvider: 'codex', label: 'Codex CLI' },
  { panelType: 'agy-cli', baseProvider: 'agy', label: 'Gemini CLI' },
  { panelType: 'pi-cli', baseProvider: 'pi', label: 'Pi' },
] as const;

export interface IHandoffContextInput {
  sourceLabel?: string;
  targetLabel?: string;
  cwd?: string | null;
  branch?: string | null;
  gitStatus?: string | null;
  gitDiffStat?: string | null;
  recentOutput?: string | null;
}

const ANSI_CSI_RE = /\x1B\[[0-?]*[ -/]*[@-~]/g;
const ANSI_OSC_RE = /\x1B\][^\x07\x1B]*(?:\x07|\x1B\\)/g;
const ANSI_SINGLE_RE = /\x1B[@-Z\\-_]/g;

export const stripAnsiCodes = (input: string): string =>
  input
    .replace(ANSI_OSC_RE, '')
    .replace(ANSI_CSI_RE, '')
    .replace(ANSI_SINGLE_RE, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '');

export const trimRecentOutput = (raw: string, maxLines = 80, maxChars = 6000): string => {
  const cleaned = stripAnsiCodes(raw).trimEnd();
  if (!cleaned) return '';

  const lines = cleaned.split('\n');
  const tail = lines.slice(-Math.max(1, maxLines)).join('\n').trim();
  if (tail.length <= maxChars) return tail;

  return `…[truncated]\n${tail.slice(tail.length - maxChars).trimStart()}`;
};

export const canHandoffPanelType = (panelType?: TPanelType): boolean =>
  panelType !== 'web-browser' && panelType !== 'diff' && panelType !== 'agent-sessions';

export const buildHandoffPrompt = (input: IHandoffContextInput): string => {
  const cleanField = (val?: string | null): string =>
    val ? stripAnsiCodes(val).trim() : '';

  const headerSource = cleanField(input.sourceLabel) || 'previous session';
  const sections: string[] = [
    `Handoff from ${headerSource}. Continue working in this repository using the context below.`,
  ];

  const metaLines: string[] = [];
  const cwd = cleanField(input.cwd);
  const branch = cleanField(input.branch);
  if (cwd) metaLines.push(`- Working directory: ${cwd}`);
  if (branch) metaLines.push(`- Git branch: ${branch}`);
  if (metaLines.length > 0) {
    sections.push(metaLines.join('\n'));
  }

  const gitStatus = cleanField(input.gitStatus);
  if (gitStatus) {
    sections.push(`Git status:\n\`\`\`\n${gitStatus}\n\`\`\``);
  }

  const gitDiffStat = cleanField(input.gitDiffStat);
  if (gitDiffStat) {
    sections.push(`Git diff summary:\n\`\`\`\n${gitDiffStat}\n\`\`\``);
  }

  const recentOutput = input.recentOutput ? trimRecentOutput(input.recentOutput) : '';
  if (recentOutput) {
    sections.push(`Recent session output:\n\`\`\`\n${recentOutput}\n\`\`\``);
  }

  sections.push('Pick up smoothly from here. Inspect files as needed before making edits.');
  return sections.join('\n\n');
};
