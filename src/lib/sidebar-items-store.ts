import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { atomicWriteJson, createGlobalLock } from '@/lib/atomic-fs';

interface ISidebarItem {
  id: string;
  name: string;
  icon: string;
  url: string;
  enabled: boolean;
}

interface ISidebarItemsFile {
  custom: ISidebarItem[];
  disabledBuiltinIds: string[];
  order: string[];
}

interface ISidebarItemsData {
  builtins: ISidebarItem[];
  custom: ISidebarItem[];
  order: string[];
}

const BASE_DIR = path.join(os.homedir(), '.purplemux');
const FILE_PATH = path.join(BASE_DIR, 'sidebar-items.json');

const BUILTIN_ITEMS: ISidebarItem[] = [
  { id: 'builtin-notes', name: 'Notes', icon: 'FileText', url: '/reports', enabled: true },
  { id: 'builtin-stats', name: 'Stats', icon: 'BarChart3', url: '/stats', enabled: true },
];

const readSidebarItems = async (): Promise<ISidebarItemsData> => {
  try {
    const raw = await fs.readFile(FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as ISidebarItemsFile;
    return buildData(parsed);
  } catch {
    return buildData({ custom: [], disabledBuiltinIds: [], order: [] });
  }
};

const buildData = (file: ISidebarItemsFile): ISidebarItemsData => {
  const disabledSet = new Set(file.disabledBuiltinIds ?? []);
  const builtins = BUILTIN_ITEMS.map((b) => ({
    ...b,
    enabled: !disabledSet.has(b.id),
  }));
  const custom = (file.custom ?? []).map((c) => ({ ...c }));
  const order = file.order ?? [];
  return { builtins, custom, order };
};

const withLock = createGlobalLock('__ptSidebarItemsLock');

const writeSidebarItems = async (data: ISidebarItemsFile): Promise<void> =>
  withLock(() => atomicWriteJson(FILE_PATH, data, { mode: 0o600, pretty: true }));

export { readSidebarItems, writeSidebarItems, BUILTIN_ITEMS };
export type { ISidebarItem, ISidebarItemsFile, ISidebarItemsData };
