import { createHmac } from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { NextApiRequest, NextApiResponse } from 'next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockHome = vi.hoisted(() => ({ value: '' }));

vi.mock('os', async (importOriginal) => {
  const actual = await importOriginal<typeof import('os')>();
  return {
    ...actual,
    default: { ...actual, homedir: () => mockHome.value },
    homedir: () => mockHome.value,
  };
});

const createMockRes = () => {
  let body: unknown = null;
  const res = {
    json(data: unknown) {
      body = data;
      return res;
    },
  };
  return {
    res: res as unknown as NextApiResponse,
    get body() {
      return body as Record<string, unknown>;
    },
  };
};

describe('/api/health challenge proof', () => {
  beforeEach(async () => {
    vi.resetModules();
    const g = globalThis as Record<string, unknown>;
    delete g.__ptCliToken;
    mockHome.value = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-health-test-'));
  });

  afterEach(async () => {
    const g = globalThis as Record<string, unknown>;
    delete g.__ptCliToken;
    if (mockHome.value) {
      await fs.rm(mockHome.value, { recursive: true, force: true });
      mockHome.value = '';
    }
  });

  it('returns app/version without proof by default and returns HMAC proof when challenged', async () => {
    const { getCliToken } = await import('@/lib/cli-token');
    const token = getCliToken();
    const { default: handler } = await import('@/pages/api/health');

    const plainRes = createMockRes();
    handler({ headers: {} } as NextApiRequest, plainRes.res);
    expect(plainRes.body).toMatchObject({ app: 'muxbay' });
    expect(plainRes.body.proof).toBeUndefined();

    const invalidRes = createMockRes();
    handler({ headers: { 'x-pmux-health-challenge': 'short' } } as unknown as NextApiRequest, invalidRes.res);
    expect(invalidRes.body.proof).toBeUndefined();

    const challenge = '0123456789abcdef0123456789abcdef';
    const challengedRes = createMockRes();
    handler(
      { headers: { 'x-pmux-health-challenge': challenge } } as unknown as NextApiRequest,
      challengedRes.res,
    );
    const expectedProof = createHmac('sha256', token)
      .update(`muxbay-health-v1:${challenge}`)
      .digest('hex');
    expect(challengedRes.body.proof).toBe(expectedProof);
  });
});
