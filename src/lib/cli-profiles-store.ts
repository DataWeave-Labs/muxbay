import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { sanitizeCliProfiles, type ICliProfile, type ICliProfilesFile } from '@/lib/cli-profiles-utils';

const BASE_DIR = path.join(os.homedir(), '.purplemux');
const FILE_PATH = path.join(BASE_DIR, 'cli-profiles.json');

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

export const writeCliProfiles = async (profiles: ICliProfile[]): Promise<ICliProfile[]> => {
  const clean = sanitizeCliProfiles(profiles);
  await fs.mkdir(BASE_DIR, { recursive: true });
  const tmpFile = `${FILE_PATH}.tmp`;
  const payload: ICliProfilesFile = { profiles: clean };
  try {
    await fs.writeFile(tmpFile, JSON.stringify(payload, null, 2), { mode: 0o600 });
    await fs.rename(tmpFile, FILE_PATH);
  } catch (err) {
    await fs.unlink(tmpFile).catch(() => {});
    throw err;
  }
  return clean;
};
