import { useProviderSessions } from '@/hooks/use-provider-sessions';
import type { IAgySessionEntry } from '@/lib/agy-session-list';

export const useAgySessions = (cwd: string | null | undefined, enabled: boolean) =>
  useProviderSessions<IAgySessionEntry>('/api/agy/sessions', cwd, enabled);
