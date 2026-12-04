import fs from 'fs/promises';
import path from 'path';
import { nanoid } from 'nanoid';

export const createGlobalLock = (globalKey: string) => {
  const g = globalThis as Record<string, unknown>;
  if (!g[globalKey]) {
    g[globalKey] = Promise.resolve();
  }
  return async <T>(fn: () => Promise<T>): Promise<T> => {
    let release: () => void;
    const next = new Promise<void>((r) => {
      release = r;
    });
    const prev = (g[globalKey] as Promise<void>) ?? Promise.resolve();
    g[globalKey] = next;
    await prev;
    try {
      return await fn();
    } finally {
      release!();
    }
  };
};

export const atomicWriteFile = async (
  filePath: string,
  content: string,
  opts?: { mode?: number },
): Promise<void> => {
  await fs.mkdir(path.dirname(filePath), { recursive: true, mode: 0o700 });
  const tmpFile = `${filePath}.${process.pid}.${nanoid(6)}.tmp`;
  try {
    await fs.writeFile(tmpFile, content, {
      ...(opts?.mode !== undefined ? { mode: opts.mode } : {}),
      flag: 'wx',
    });
    await fs.rename(tmpFile, filePath);
  } catch (err) {
    await fs.unlink(tmpFile).catch(() => {});
    throw err;
  }
};

export const atomicWriteJson = async (
  filePath: string,
  data: unknown,
  opts?: { mode?: number; pretty?: boolean },
): Promise<void> => {
  const json = opts?.pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
  await atomicWriteFile(filePath, json, { mode: opts?.mode ?? 0o600 });
};
