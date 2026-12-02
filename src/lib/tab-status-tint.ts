import type { TCliState } from '@/types/timeline';

export type TTabStatusTone = Extract<TCliState, 'busy' | 'needs-input' | 'ready-for-review' | 'idle'>;

const TONES: ReadonlySet<TCliState> = new Set<TTabStatusTone>(['busy', 'needs-input', 'ready-for-review', 'idle']);

export const getTabStatusTone = (cliState: TCliState | undefined): TTabStatusTone | null =>
  cliState && TONES.has(cliState) ? (cliState as TTabStatusTone) : null;
