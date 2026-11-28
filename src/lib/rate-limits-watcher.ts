import fs from 'fs';
import fsPromises from 'fs/promises';
import path from 'path';
import { createLogger } from '@/lib/logger';
import { RATE_LIMITS_FILE } from '@/lib/statusline-script';
import { AGY_QUOTA_CACHE_DIR, AGY_QUOTA_CACHE_FILE, readAgyRateLimitsFromQuotaCache } from '@/lib/agy-rate-limits-cache';
import type { IRateLimitsCache, IRateLimitsData } from '@/types/status';

const log = createLogger('rate-limits');

const DEBOUNCE_MS = 500;
const RETRY_DELAY_MS = 5_000;
const POLL_INTERVAL_MS = 30_000;

export type TRateLimitsCallback = (data: IRateLimitsCache) => void;

type TRawRateLimitsFile = Partial<IRateLimitsCache> & {
  five_hour?: IRateLimitsData['five_hour'];
  seven_day?: IRateLimitsData['seven_day'];
};

export const createRateLimitsWatcher = (onChange: TRateLimitsCallback) => {
  let primaryWatcher: fs.FSWatcher | null = null;
  let agyWatcher: fs.FSWatcher | null = null;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let retryPrimaryTimer: ReturnType<typeof setTimeout> | null = null;
  let pollTimer: ReturnType<typeof setInterval> | null = null;
  let stopped = false;
  let lastSignature = '';

  const watchDir = path.dirname(RATE_LIMITS_FILE);
  const watchFilename = path.basename(RATE_LIMITS_FILE);
  const agyFilename = path.basename(AGY_QUOTA_CACHE_FILE);

  const readPrimaryFile = async (): Promise<TRawRateLimitsFile | null> => {
    try {
      const raw = await fsPromises.readFile(RATE_LIMITS_FILE, 'utf-8');
      return JSON.parse(raw) as TRawRateLimitsFile;
    } catch {
      return null;
    }
  };

  const readAndNotify = async () => {
    if (stopped) return;
    const [parsed, liveAgy] = await Promise.all([
      readPrimaryFile(),
      readAgyRateLimitsFromQuotaCache(),
    ]);

    const legacyClaude: IRateLimitsData | null =
      !parsed?.claude && (parsed?.five_hour || parsed?.seven_day)
        ? {
            ts: parsed.ts ?? Math.floor(Date.now() / 1000),
            five_hour: parsed.five_hour ?? null,
            seven_day: parsed.seven_day ?? null,
          }
        : null;

    const claude = parsed?.claude ?? legacyClaude ?? null;
    const codex = parsed?.codex ?? null;
    const agy = liveAgy ?? parsed?.agy ?? null;

    if (!claude && !codex && !agy) return;

    const ts = Math.max(parsed?.ts ?? 0, claude?.ts ?? 0, codex?.ts ?? 0, agy?.ts ?? 0);
    const merged: IRateLimitsCache = {
      ts,
      ...(claude ? { claude } : {}),
      ...(codex ? { codex } : {}),
      ...(agy ? { agy } : {}),
    };

    const signature = JSON.stringify({
      claude: merged.claude ?? null,
      codex: merged.codex ?? null,
      agy: merged.agy ?? null,
    });
    if (signature !== lastSignature) {
      lastSignature = signature;
      onChange(merged);
    }
  };

  const scheduleNotify = () => {
    if (stopped) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      void readAndNotify();
    }, DEBOUNCE_MS);
  };

  const startPrimaryWatcher = () => {
    if (stopped) return;
    try {
      primaryWatcher = fs.watch(watchDir, (_eventType, filename) => {
        if (filename && filename !== watchFilename) return;
        scheduleNotify();
      });

      primaryWatcher.on('error', () => {
        log.debug(`${watchDir} watch error, retrying...`);
        if (primaryWatcher) {
          primaryWatcher.close();
          primaryWatcher = null;
        }
        if (!stopped && !retryPrimaryTimer) {
          retryPrimaryTimer = setTimeout(() => {
            retryPrimaryTimer = null;
            startPrimaryWatcher();
          }, RETRY_DELAY_MS);
        }
      });
    } catch {
      log.debug(`${watchDir} not available yet, retrying...`);
      if (!stopped && !retryPrimaryTimer) {
        retryPrimaryTimer = setTimeout(() => {
          retryPrimaryTimer = null;
          startPrimaryWatcher();
        }, RETRY_DELAY_MS);
      }
    }
  };

  const startAgyWatcher = () => {
    if (stopped || agyWatcher) return;
    try {
      agyWatcher = fs.watch(AGY_QUOTA_CACHE_DIR, (_eventType, filename) => {
        if (filename && filename !== agyFilename) return;
        scheduleNotify();
      });
      agyWatcher.on('error', () => {
        if (agyWatcher) {
          agyWatcher.close();
          agyWatcher = null;
        }
      });
    } catch {
      // Directory may not exist yet; poll interval will pick it up when created
    }
  };

  const start = () => {
    stopped = false;
    void readAndNotify();
    startPrimaryWatcher();
    startAgyWatcher();
    pollTimer = setInterval(() => {
      if (!agyWatcher) startAgyWatcher();
      void readAndNotify();
    }, POLL_INTERVAL_MS);
    pollTimer.unref?.();
  };

  const stop = () => {
    stopped = true;
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (retryPrimaryTimer) {
      clearTimeout(retryPrimaryTimer);
      retryPrimaryTimer = null;
    }
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (primaryWatcher) {
      primaryWatcher.close();
      primaryWatcher = null;
    }
    if (agyWatcher) {
      agyWatcher.close();
      agyWatcher = null;
    }
  };

  return { start, stop };
};
