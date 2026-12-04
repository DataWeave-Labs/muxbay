import fs from 'fs';
import os from 'os';
import path from 'path';

interface IAuthRuntimeState {
  password?: string;
  secret?: string;
  initMode?: boolean;
  configPath?: string;
  configMtimeMs?: number;
  configPassword?: string;
  configSecret?: string;
}

const g = globalThis as unknown as {
  __pmuxAuthRuntime?: IAuthRuntimeState;
};

const getState = (): IAuthRuntimeState => {
  if (!g.__pmuxAuthRuntime) {
    g.__pmuxAuthRuntime = {};
  }
  return g.__pmuxAuthRuntime;
};

const getConfigFilePath = (): string =>
  path.join(os.homedir(), '.purplemux', 'config.json');

const readConfigFallback = (): { password?: string; secret?: string } => {
  const state = getState();
  const configFile = getConfigFilePath();
  try {
    const stat = fs.statSync(configFile);
    if (state.configPath === configFile && state.configMtimeMs === stat.mtimeMs) {
      return { password: state.configPassword, secret: state.configSecret };
    }
    const parsed = JSON.parse(fs.readFileSync(configFile, 'utf-8')) as {
      authPassword?: unknown;
      authSecret?: unknown;
    };
    const password = typeof parsed.authPassword === 'string' && parsed.authPassword
      ? parsed.authPassword
      : undefined;
    const secret = typeof parsed.authSecret === 'string' && parsed.authSecret
      ? parsed.authSecret
      : undefined;
    state.configPath = configFile;
    state.configMtimeMs = stat.mtimeMs;
    state.configPassword = password;
    state.configSecret = secret;
    return { password, secret };
  } catch {
    return {};
  }
};

export const setRuntimeAuthCredentials = (creds: {
  password?: string;
  secret?: string;
  initMode?: boolean;
}): void => {
  const state = getState();
  if (creds.password !== undefined) state.password = creds.password;
  if (creds.secret !== undefined) state.secret = creds.secret;
  if (creds.initMode !== undefined) state.initMode = creds.initMode;
};

export const clearRuntimeInitMode = (): void => {
  const state = getState();
  state.initMode = false;
  delete process.env.INIT_PASSWORD;
};

export const isRuntimeInitMode = (): boolean => {
  const state = getState();
  return Boolean(state.initMode || process.env.INIT_PASSWORD);
};

export const getRuntimeAuthSecret = (): string | undefined => {
  const state = getState();
  if (state.secret) return state.secret;
  if (process.env.NEXTAUTH_SECRET) return process.env.NEXTAUTH_SECRET;
  return readConfigFallback().secret;
};

export const getRuntimeAuthPassword = (): string | undefined => {
  const state = getState();
  if (state.password) return state.password;
  if (process.env.AUTH_PASSWORD) return process.env.AUTH_PASSWORD;
  return readConfigFallback().password;
};

export const resetAuthRuntimeForTests = (): void => {
  delete g.__pmuxAuthRuntime;
};
