import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { atomicWriteJson, createGlobalLock } from '@/lib/atomic-fs';

export type TKeybindingOverride = string | null;

export interface IKeybindingsFile {
  overrides: Record<string, TKeybindingOverride>;
}

const BASE_DIR = path.join(os.homedir(), '.purplemux');
const FILE_PATH = path.join(BASE_DIR, 'keybindings.json');
const withLock = createGlobalLock('__ptKeybindingsLock');

const EMPTY: IKeybindingsFile = { overrides: {} };

const sanitize = (raw: unknown): IKeybindingsFile => {
  if (!raw || typeof raw !== 'object') return EMPTY;
  const src = (raw as { overrides?: unknown }).overrides;
  if (!src || typeof src !== 'object') return EMPTY;
  const overrides: Record<string, TKeybindingOverride> = {};
  for (const [k, v] of Object.entries(src)) {
    if (typeof k !== 'string') continue;
    if (v === null || typeof v === 'string') overrides[k] = v;
  }
  return { overrides };
};

export const readKeybindings = async (): Promise<IKeybindingsFile> => {
  try {
    const raw = await fs.readFile(FILE_PATH, 'utf-8');
    return sanitize(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
};

const writeKeybindingsUnlocked = async (data: IKeybindingsFile): Promise<void> => {
  await atomicWriteJson(FILE_PATH, sanitize(data), { mode: 0o600, pretty: true });
};

export const writeKeybindings = async (data: IKeybindingsFile): Promise<void> =>
  withLock(() => writeKeybindingsUnlocked(data));

export const setKeybinding = async (
  id: string,
  key: TKeybindingOverride,
): Promise<IKeybindingsFile> =>
  withLock(async () => {
    const data = await readKeybindings();
    data.overrides[id] = key;
    await writeKeybindingsUnlocked(data);
    return data;
  });

export const resetKeybinding = async (
  id: string,
): Promise<IKeybindingsFile> =>
  withLock(async () => {
    const data = await readKeybindings();
    delete data.overrides[id];
    await writeKeybindingsUnlocked(data);
    return data;
  });

export const resetAllKeybindings = async (): Promise<IKeybindingsFile> =>
  withLock(async () => {
    await writeKeybindingsUnlocked(EMPTY);
    return EMPTY;
  });
