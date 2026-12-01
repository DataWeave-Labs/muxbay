import fs from 'fs/promises';
import { RATE_LIMITS_FILE } from '@/lib/statusline-script';
import { atomicWriteJson, createGlobalLock } from '@/lib/atomic-fs';
import type { IRateLimitsCache, IRateLimitsData, TRateLimitsProvider } from '@/types/status';

const withWriteLock = createGlobalLock('__ptRateLimitsWriteQueue');

export const readRateLimitsCache = async (): Promise<Partial<IRateLimitsCache>> => {
  try {
    const raw = await fs.readFile(RATE_LIMITS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<IRateLimitsCache>;
    return {
      ...(parsed.claude ? { claude: parsed.claude } : {}),
      ...(parsed.codex ? { codex: parsed.codex } : {}),
      ...('agy' in parsed ? { agy: parsed.agy ?? null } : {}),
    };
  } catch {
    return {};
  }
};

export const writeProviderRateLimits = async (
  provider: TRateLimitsProvider,
  data: IRateLimitsData,
): Promise<IRateLimitsCache> =>
  withWriteLock(async () => {
    const cache = await readRateLimitsCache();
    const next: IRateLimitsCache = {
      ...cache,
      ts: data.ts,
      [provider]: data,
    };
    await atomicWriteJson(RATE_LIMITS_FILE, next, { mode: 0o600 });
    return next;
  });
