import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { atomicWriteJson, createGlobalLock } from '@/lib/atomic-fs';
import { sanitizeCliProfiles, type ICliProfile, type ICliProfilesFile } from '@/lib/cli-profiles-utils';

const BASE_DIR = path.join(os.homedir(), '.purplemux');
const FILE_PATH = path.join(BASE_DIR, 'cli-profiles.json');
const withLock = createGlobalLock('__ptCliProfilesLock');

export const readCliProfiles = async (): Promise<ICliProfile[]> => {
  try {
    const raw = await fs.readFile(FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<ICliProfilesFile> | ICliProfile[];
    if (Array.isArray(parsed)) return sanitizeCliProfiles(parsed);
    return sanitizeCliProfiles(parsed?.profiles);
  } catch {
    return [];
  }
};

export const writeCliProfiles = async (profiles: ICliProfile[]): Promise<ICliProfile[]> =>
  withLock(async () => {
    const clean = sanitizeCliProfiles(profiles);
    const payload: ICliProfilesFile = { profiles: clean };
    await atomicWriteJson(FILE_PATH, payload, { mode: 0o600, pretty: true });
    return clean;
  });
