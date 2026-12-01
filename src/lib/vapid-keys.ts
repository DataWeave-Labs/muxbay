import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import * as _webpush from 'web-push';
const webpush = (_webpush as unknown as { default?: typeof _webpush }).default ?? _webpush;
import { atomicWriteJson, createGlobalLock } from '@/lib/atomic-fs';
import { createLogger } from '@/lib/logger';

const log = createLogger('vapid');

const BASE_DIR = path.join(os.homedir(), '.purplemux');
const VAPID_FILE = path.join(BASE_DIR, 'vapid-keys.json');

interface IVAPIDKeys {
  publicKey: string;
  privateKey: string;
}

const g = globalThis as unknown as { __ptVapidKeys?: IVAPIDKeys };
const withVapidLock = createGlobalLock('__ptVapidLock');

export const getVAPIDKeys = async (): Promise<IVAPIDKeys> => {
  if (g.__ptVapidKeys) return g.__ptVapidKeys;

  return withVapidLock(async () => {
    if (g.__ptVapidKeys) return g.__ptVapidKeys;

    try {
      const raw = await fs.readFile(VAPID_FILE, 'utf-8');
      g.__ptVapidKeys = JSON.parse(raw) as IVAPIDKeys;
      return g.__ptVapidKeys;
    } catch {
      // 키가 없으면 새로 생성
    }

    const keys = webpush.generateVAPIDKeys();
    const generated: IVAPIDKeys = { publicKey: keys.publicKey, privateKey: keys.privateKey };

    await atomicWriteJson(VAPID_FILE, generated, { mode: 0o600, pretty: true });
    g.__ptVapidKeys = generated;

    log.info('VAPID keys generated');
    return g.__ptVapidKeys;
  });
};
