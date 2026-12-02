import type { TCliState } from '@/types/timeline';

export interface ITabStatusTint {
  background: string;
  activeBackground: string;
  border: string;
}

const TINTS: Partial<Record<TCliState, ITabStatusTint>> = {
  busy: { background: 'bg-ui-blue/10', activeBackground: 'bg-ui-blue/20', border: 'border-b-ui-blue' },
  'needs-input': { background: 'bg-ui-amber/15', activeBackground: 'bg-ui-amber/25', border: 'border-b-ui-amber' },
  'ready-for-review': { background: 'bg-claude-active/10', activeBackground: 'bg-claude-active/20', border: 'border-b-claude-active' },
  idle: { background: 'bg-ui-green/10', activeBackground: 'bg-ui-green/20', border: 'border-b-ui-green' },
};

export const getTabStatusTint = (cliState: TCliState | undefined): ITabStatusTint | null =>
  cliState ? TINTS[cliState] ?? null : null;
