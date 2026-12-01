import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { atomicWriteFile, atomicWriteJson, createGlobalLock } from '@/lib/atomic-fs';

describe('atomic-fs helpers', () => {
  it('writes files atomically with custom mode and leaves no temp files behind', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-atomic-fs-'));
    try {
      const target = path.join(dir, 'nested', 'secret.txt');
      await atomicWriteFile(target, 'hello atomic', { mode: 0o600 });

      const content = await fs.readFile(target, 'utf8');
      expect(content).toBe('hello atomic');

      const entries = await fs.readdir(path.dirname(target));
      expect(entries).toEqual(['secret.txt']);

      if (process.platform !== 'win32') {
        const stat = await fs.stat(target);
        expect(stat.mode & 0o777).toBe(0o600);
      }
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('writes JSON compactly or pretty-printed via atomicWriteJson', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-atomic-json-'));
    try {
      const compactPath = path.join(dir, 'compact.json');
      const prettyPath = path.join(dir, 'pretty.json');

      await atomicWriteJson(compactPath, { a: 1, b: 'two' });
      await atomicWriteJson(prettyPath, { a: 1 }, { pretty: true });

      expect(await fs.readFile(compactPath, 'utf8')).toBe('{"a":1,"b":"two"}');
      expect(await fs.readFile(prettyPath, 'utf8')).toBe('{\n  "a": 1\n}');
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('cleans temp file if rename fails', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-atomic-fail-'));
    try {
      // Target is an existing directory, so rename() rejects with EISDIR/ENOTEMPTY
      const targetDir = path.join(dir, 'existing-dir');
      await fs.mkdir(targetDir);

      await expect(atomicWriteFile(targetDir, 'data')).rejects.toThrow();

      const entries = await fs.readdir(dir);
      expect(entries).toEqual(['existing-dir']);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('serializes concurrent critical sections via createGlobalLock and recovers from errors', async () => {
    const key = `__testGlobalLock_${Date.now()}_${Math.random()}`;
    try {
      const withLock = createGlobalLock(key);
      const trace: string[] = [];

      const t1 = withLock(async () => {
        trace.push('t1-start');
        await new Promise((r) => setTimeout(r, 25));
        trace.push('t1-end');
        return 1;
      });

      const t2 = withLock(async () => {
        trace.push('t2-boom');
        throw new Error('boom');
      });

      const t3 = withLock(async () => {
        trace.push('t3-start');
        trace.push('t3-end');
        return 3;
      });

      expect(await t1).toBe(1);
      await expect(t2).rejects.toThrow('boom');
      expect(await t3).toBe(3);

      expect(trace).toEqual(['t1-start', 't1-end', 't2-boom', 't3-start', 't3-end']);
    } finally {
      delete (globalThis as Record<string, unknown>)[key];
    }
  });
});
