import { useProviderSessions, useProviderSessionsPrefetch } from '@/hooks/use-provider-sessions';
import type { ICodexSessionEntry } from '@/lib/codex-session-list';

export const useCodexSessions = (
  cwd: string | null | undefined,
  enabled: boolean,
) => useProviderSessions<ICodexSessionEntry>('/api/codex/sessions', cwd, enabled);

export const useCodexSessionsPrefetch = () =>
  useProviderSessionsPrefetch<ICodexSessionEntry>('/api/codex/sessions');
