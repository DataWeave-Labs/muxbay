import type { TCliState } from '@/types/timeline';

export interface ITabStatusTint {
  background: string;
  activeBackground: string;
  border: string;
}

const TINTS: Partial<Record<TCliState, ITabStatusTint>> = {
  busy: { background: 'bg-ui-blue/25', activeBackground: 'bg-ui-blue/40', border: 'border-b-ui-blue' },
  'needs-input': { background: 'bg-ui-amber/30', activeBackground: 'bg-ui-amber/45', border: 'border-b-ui-amber' },
  'ready-for-review': { background: 'bg-claude-active/25', activeBackground: 'bg-claude-active/40', border: 'border-b-claude-active' },
  idle: { background: 'bg-ui-green/25', activeBackground: 'bg-ui-green/40', border: 'border-b-ui-green' },
};

export const getTabStatusTint = (cliState: TCliState | undefined): ITabStatusTint | null =>
  cliState ? TINTS[cliState] ?? null : null;
