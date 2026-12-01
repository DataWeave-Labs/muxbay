import { useProviderSessions } from '@/hooks/use-provider-sessions';
import type { IPiSessionEntry } from '@/lib/pi-session-list';

export const useOmpSessions = (cwd: string | null | undefined, enabled: boolean) =>
  useProviderSessions<IPiSessionEntry>('/api/omp/sessions', cwd, enabled);
