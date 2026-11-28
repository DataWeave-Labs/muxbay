import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import type { IRateLimitWindow, IRateLimitsData } from '@/types/status';

export const AGY_QUOTA_CACHE_DIR = path.join(os.homedir(), '.cache', 'antigravity-quota-gauge');
export const AGY_QUOTA_CACHE_FILE = path.join(AGY_QUOTA_CACHE_DIR, 'latest.json');

interface IAgyQuotaBucket {
  remaining_fraction?: unknown;
  reset_time?: unknown;
  reset_in_seconds?: unknown;
  disabled?: unknown;
}

interface IAgyQuotaPayload {
  captured_at?: unknown;
  quota?: Record<string, unknown>;
}

const toWindow = (rawBucket: unknown, fallbackBaseSec: number): IRateLimitWindow | null => {
  if (!rawBucket || typeof rawBucket !== 'object') return null;
  const bucket = rawBucket as IAgyQuotaBucket;
  if (bucket.disabled === true) return null;

  const remaining = bucket.remaining_fraction;
  if (typeof remaining !== 'number' || !Number.isFinite(remaining)) return null;

  const clamped = Math.min(1, Math.max(0, remaining));
  const used_percentage = Math.round((1 - clamped) * 1000) / 10;

  let resetsAt: number | null = null;
  if (typeof bucket.reset_time === 'string' && bucket.reset_time.trim()) {
    const parsedMs = Date.parse(bucket.reset_time);
    // Ignore sentinel epoch 1970-01-01T00:00:00Z (parsedMs === 0)
    if (Number.isFinite(parsedMs) && parsedMs > 0) {
      resetsAt = Math.floor(parsedMs / 1000);
    }
  }
  if (resetsAt === null && typeof bucket.reset_in_seconds === 'number' && Number.isFinite(bucket.reset_in_seconds) && bucket.reset_in_seconds > 0) {
    resetsAt = Math.floor(fallbackBaseSec + bucket.reset_in_seconds);
  }
  if (resetsAt === null) {
    return null;
  }

  return { used_percentage, resets_at: resetsAt };
};

export const parseAgyQuotaPayload = (raw: unknown): IRateLimitsData | null => {
  if (!raw || typeof raw !== 'object') return null;
  const payload = raw as IAgyQuotaPayload;
  if (!payload.quota || typeof payload.quota !== 'object') return null;

  const capturedMs = typeof payload.captured_at === 'string' ? Date.parse(payload.captured_at) : NaN;
  const ts = Number.isFinite(capturedMs) && capturedMs > 0
    ? Math.floor(capturedMs / 1000)
    : Math.floor(Date.now() / 1000);

  const fiveHour = toWindow(payload.quota['gemini-5h'], ts);
  const sevenDay = toWindow(payload.quota['gemini-weekly'], ts);
  if (!fiveHour && !sevenDay) return null;

  return {
    ts,
    five_hour: fiveHour,
    seven_day: sevenDay,
  };
};

export const readAgyRateLimitsFromQuotaCache = async (
  filePath = AGY_QUOTA_CACHE_FILE,
): Promise<IRateLimitsData | null> => {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    return parseAgyQuotaPayload(parsed);
  } catch {
    return null;
  }
};
