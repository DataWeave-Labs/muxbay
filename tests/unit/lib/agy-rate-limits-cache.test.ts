import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseAgyQuotaPayload, readAgyRateLimitsFromQuotaCache } from '@/lib/agy-rate-limits-cache';

describe('agy rate limits quota cache', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('maps gemini-5h and gemini-weekly into five_hour and seven_day', () => {
    const payload = {
      captured_at: '2026-11-28T05:43:30Z',
      quota: {
        '3p-5h': { remaining_fraction: 1, reset_time: '1970-01-01T00:00:00Z', reset_in_seconds: 0 },
        'gemini-5h': { remaining_fraction: 0.9865875, reset_time: '2026-11-28T10:23:29Z', reset_in_seconds: 16799 },
        'gemini-weekly': { remaining_fraction: 0.97691464, reset_time: '2026-12-04T20:49:50Z', reset_in_seconds: 572780 },
      },
    };

    const result = parseAgyQuotaPayload(payload);
    expect(result).toEqual({
      ts: Math.floor(Date.parse('2026-11-28T05:43:30Z') / 1000),
      five_hour: {
        used_percentage: 1.3,
        resets_at: Math.floor(Date.parse('2026-11-28T10:23:29Z') / 1000),
      },
      seven_day: {
        used_percentage: 2.3,
        resets_at: Math.floor(Date.parse('2026-12-04T20:49:50Z') / 1000),
      },
    });
  });

  it('ignores epoch reset_time when reset_in_seconds is 0 and skips disabled buckets', () => {
    const payload = {
      captured_at: '2026-11-28T05:43:30Z',
      quota: {
        'gemini-5h': { remaining_fraction: 1, reset_time: '1970-01-01T00:00:00Z', reset_in_seconds: 0 },
        'gemini-weekly': { remaining_fraction: 0.5, reset_time: '2026-12-04T20:49:50Z', disabled: true },
      },
    };

    expect(parseAgyQuotaPayload(payload)).toBeNull();
  });

  it('falls back to captured_at + reset_in_seconds when reset_time is epoch sentinel', () => {
    const payload = {
      captured_at: '2026-11-28T05:00:00Z',
      quota: {
        'gemini-5h': { remaining_fraction: 0.8, reset_time: '1970-01-01T00:00:00Z', reset_in_seconds: 3600 },
      },
    };

    const baseTs = Math.floor(Date.parse('2026-11-28T05:00:00Z') / 1000);
    expect(parseAgyQuotaPayload(payload)).toEqual({
      ts: baseTs,
      five_hour: { used_percentage: 20, resets_at: baseTs + 3600 },
      seven_day: null,
    });
  });

  it('reads from a JSON file and returns null when missing', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'purplemux-agy-quota-'));
    const filePath = path.join(dir, 'latest.json');

    await expect(readAgyRateLimitsFromQuotaCache(filePath)).resolves.toBeNull();

    await fs.writeFile(
      filePath,
      JSON.stringify({
        captured_at: '2026-11-28T06:00:00Z',
        quota: {
          'gemini-5h': { remaining_fraction: 0.75, reset_time: '2026-11-28T11:00:00Z' },
        },
      }),
    );

    const parsed = await readAgyRateLimitsFromQuotaCache(filePath);
    expect(parsed?.five_hour?.used_percentage).toBe(25);
  });
});
