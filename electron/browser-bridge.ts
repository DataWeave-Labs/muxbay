import { ipcMain, webContents } from 'electron';
import type { WebContents } from 'electron';

const CONSOLE_RING_SIZE = 500;
const NETWORK_RING_SIZE = 500;
const BODY_CACHE_SIZE = 50;
const MAX_CACHED_BODY_BYTES = 2 * 1024 * 1024;
const MAX_TOTAL_BODY_CACHE_BYTES = 20 * 1024 * 1024;

const isHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

interface IConsoleEntry {
  level: string;
  text: string;
  ts: number;
  source?: string;
  line?: number;
  url?: string;
}

interface INetworkEntry {
  requestId: string;
  method: string;
  url: string;
  status?: number;
  mimeType?: string;
  resourceType?: string;
  error?: string;
  ts: number;
  endedAt?: number;
}

interface IBridgeEntry {
  webContentsId: number;
  hostWebContentsId: number;
  consoleRing: IConsoleEntry[];
  networkRing: INetworkEntry[];
  networkIndex: Map<string, INetworkEntry>;
  bodyCache: Map<string, string>;
  bodyCacheBytes: number;
  emulation: IDeviceEmulationConfig | null;
  detachListeners: () => void;
}

export interface IDeviceEmulationConfig {
  width: number;
  height: number;
  deviceScaleFactor: number;
  mobile: boolean;
  userAgent?: string;
  orientation?: 'portrait' | 'landscape';
}

export interface IBrowserBridge {
  register: (tabId: string, wcId: number, hostWebContentsId?: number) => void;
  unregister: (tabId: string) => void;
  list: () => Array<{ tabId: string; webContentsId: number }>;
  getUrl: (tabId: string) => string | null;
  getTitle: (tabId: string) => string | null;
  capture: (tabId: string, opts?: { fullPage?: boolean; clip?: { x: number; y: number; width: number; height: number; scale: number } }) => Promise<string>;
  evaluate: (tabId: string, expression: string) => Promise<unknown>;
  getConsole: (tabId: string, since?: number) => IConsoleEntry[];
  getNetwork: (tabId: string, since?: number) => INetworkEntry[];
  getResponseBody: (tabId: string, requestId: string) => Promise<string | null>;
  reload: (tabId: string) => void;
  navigate: (tabId: string, url: string) => Promise<void>;
  setDeviceEmulation: (tabId: string, config: IDeviceEmulationConfig | null) => Promise<void>;
}

type TGlobal = typeof globalThis & { __ptBrowserBridge?: IBrowserBridge };
const g = globalThis as TGlobal;

const pushRing = <T>(ring: T[], item: T, max: number, onEvict?: (evicted: T) => void) => {
  ring.push(item);
  if (ring.length > max) {
    const evicted = ring.shift();
    if (evicted !== undefined) onEvict?.(evicted);
  }
};

const extractArgText = (args: Array<{ value?: unknown; description?: string; type?: string }>): string =>
  args
    .map((a) => {
      if (a.value !== undefined) {
        if (typeof a.value === 'string') return a.value;
        try { return JSON.stringify(a.value); } catch { return String(a.value); }
      }
      return a.description ?? a.type ?? '';
    })
    .join(' ');

const attachDebugger = (
  tabId: string,
  wc: WebContents,
  registry: Map<string, IBridgeEntry>,
  hostWebContentsId: number,
) => {
  if (!wc.debugger.isAttached()) wc.debugger.attach('1.3');

  const entry: IBridgeEntry = {
    webContentsId: wc.id,
    hostWebContentsId,
    consoleRing: [],
    networkRing: [],
    networkIndex: new Map(),
    bodyCache: new Map(),
    bodyCacheBytes: 0,
    emulation: null,
    detachListeners: () => {},
  };

  const onMessage = (_event: Electron.Event, method: string, params: Record<string, unknown>) => {
    const p = params as Record<string, unknown>;
    if (method === 'Runtime.consoleAPICalled') {
      const args = (p.args as Array<{ value?: unknown; description?: string; type?: string }>) ?? [];
      const frame = (p.stackTrace as { callFrames?: Array<{ url?: string; lineNumber?: number }> } | undefined)?.callFrames?.[0];
      pushRing(entry.consoleRing, {
        level: String(p.type ?? 'log'),
        text: extractArgText(args),
        ts: Date.now(),
        url: frame?.url,
        line: frame?.lineNumber,
      }, CONSOLE_RING_SIZE);
    } else if (method === 'Runtime.exceptionThrown') {
      const exc = p.exceptionDetails as { text?: string; exception?: { description?: string }; url?: string; lineNumber?: number } | undefined;
      pushRing(entry.consoleRing, {
        level: 'error',
        text: exc?.exception?.description ?? exc?.text ?? 'exception',
        ts: Date.now(),
        url: exc?.url,
        line: exc?.lineNumber,
      }, CONSOLE_RING_SIZE);
    } else if (method === 'Log.entryAdded') {
      const e = p.entry as { level?: string; text?: string; source?: string; url?: string; lineNumber?: number } | undefined;
      pushRing(entry.consoleRing, {
        level: e?.level ?? 'info',
        text: e?.text ?? '',
        ts: Date.now(),
        source: e?.source,
        url: e?.url,
        line: e?.lineNumber,
      }, CONSOLE_RING_SIZE);
    } else if (method === 'Network.requestWillBeSent') {
      const req = p.request as { method?: string; url?: string } | undefined;
      const rec: INetworkEntry = {
        requestId: String(p.requestId ?? ''),
        method: req?.method ?? 'GET',
        url: req?.url ?? '',
        resourceType: String(p.type ?? ''),
        ts: Date.now(),
      };
      entry.networkIndex.set(rec.requestId, rec);
      pushRing(entry.networkRing, rec, NETWORK_RING_SIZE, (evicted) => {
        entry.networkIndex.delete(evicted.requestId);
      });
    } else if (method === 'Network.responseReceived') {
      const rec = entry.networkIndex.get(String(p.requestId ?? ''));
      if (rec) {
        const resp = p.response as { status?: number; mimeType?: string } | undefined;
        rec.status = resp?.status;
        rec.mimeType = resp?.mimeType;
        rec.resourceType = String(p.type ?? rec.resourceType ?? '');
      }
    } else if (method === 'Network.loadingFinished') {
      const rec = entry.networkIndex.get(String(p.requestId ?? ''));
      if (rec) rec.endedAt = Date.now();
    } else if (method === 'Network.loadingFailed') {
      const rec = entry.networkIndex.get(String(p.requestId ?? ''));
      if (rec) {
        rec.error = String(p.errorText ?? 'failed');
        rec.endedAt = Date.now();
      }
    }
  };

  const detachListeners = () => {
    if (!wc.isDestroyed()) {
      wc.debugger.off('message', onMessage);
      wc.debugger.off('detach', cleanup);
      wc.off('destroyed', cleanup);
    }
  };
  const cleanup = () => {
    detachListeners();
    if (registry.get(tabId) === entry) {
      registry.delete(tabId);
    }
  };
  entry.detachListeners = detachListeners;
  wc.debugger.on('message', onMessage);
  wc.debugger.on('detach', cleanup);
  wc.once('destroyed', cleanup);

  wc.debugger.sendCommand('Runtime.enable').catch(() => {});
  wc.debugger.sendCommand('Log.enable').catch(() => {});
  wc.debugger.sendCommand('Network.enable').catch(() => {});
  wc.debugger.sendCommand('Page.enable').catch(() => {});

  registry.set(tabId, entry);
};

const getWc = (entry: IBridgeEntry): WebContents => {
  const wc = webContents.fromId(entry.webContentsId);
  if (!wc || wc.isDestroyed()) {
    throw new Error('webContents destroyed');
  }
  return wc;
};

export const initBrowserBridge = (): void => {
  if (g.__ptBrowserBridge) return;

  const registry = new Map<string, IBridgeEntry>();

  const isValidDeviceEmulationConfig = (config: unknown): config is IDeviceEmulationConfig => {
    if (!config || typeof config !== 'object' || Array.isArray(config)) return false;
    const c = config as Record<string, unknown>;
    if (
      typeof c.width !== 'number' ||
      !Number.isFinite(c.width) ||
      c.width <= 0 ||
      c.width > 8192 ||
      typeof c.height !== 'number' ||
      !Number.isFinite(c.height) ||
      c.height <= 0 ||
      c.height > 8192 ||
      typeof c.deviceScaleFactor !== 'number' ||
      !Number.isFinite(c.deviceScaleFactor) ||
      c.deviceScaleFactor <= 0 ||
      c.deviceScaleFactor > 8 ||
      typeof c.mobile !== 'boolean'
    ) {
      return false;
    }
    if (c.userAgent !== undefined && typeof c.userAgent !== 'string') return false;
    if (c.orientation !== undefined && c.orientation !== 'portrait' && c.orientation !== 'landscape') return false;
    return true;
  };

  const bridge: IBrowserBridge = {
    register: (tabId, wcId, hostWebContentsId = 0) => {
      const existing = registry.get(tabId);
      if (existing && existing.webContentsId === wcId) {
        if (hostWebContentsId) existing.hostWebContentsId = hostWebContentsId;
        return;
      }
      if (existing) bridge.unregister(tabId);
      const wc = webContents.fromId(wcId);
      if (!wc || wc.isDestroyed()) throw new Error('webContents not found');
      attachDebugger(tabId, wc, registry, hostWebContentsId);
    },
    unregister: (tabId) => {
      const entry = registry.get(tabId);
      if (!entry) return;
      entry.detachListeners();
      const wc = webContents.fromId(entry.webContentsId);
      if (wc && !wc.isDestroyed() && wc.debugger.isAttached()) {
        try { wc.debugger.detach(); } catch {}
      }
      if (registry.get(tabId) === entry) {
        registry.delete(tabId);
      }
    },
    list: () => Array.from(registry.entries()).map(([tabId, e]) => ({ tabId, webContentsId: e.webContentsId })),
    getUrl: (tabId) => {
      const entry = registry.get(tabId);
      if (!entry) return null;
      const wc = webContents.fromId(entry.webContentsId);
      return wc && !wc.isDestroyed() ? wc.getURL() : null;
    },
    getTitle: (tabId) => {
      const entry = registry.get(tabId);
      if (!entry) return null;
      const wc = webContents.fromId(entry.webContentsId);
      return wc && !wc.isDestroyed() ? wc.getTitle() : null;
    },
    capture: async (tabId, opts = {}) => {
      const entry = registry.get(tabId);
      if (!entry) throw new Error('tab not registered');
      const wc = getWc(entry);
      const args: Record<string, unknown> = { format: 'png' };
      if (opts.fullPage) args.captureBeyondViewport = true;
      if (opts.clip) args.clip = opts.clip;
      const result = (await wc.debugger.sendCommand('Page.captureScreenshot', args)) as { data: string };
      return result.data;
    },
    evaluate: async (tabId, expression) => {
      const entry = registry.get(tabId);
      if (!entry) throw new Error('tab not registered');
      const wc = getWc(entry);
      const result = (await wc.debugger.sendCommand('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true,
        timeout: 10_000,
      })) as { result: { value: unknown }; exceptionDetails?: { text: string; exception?: { description?: string } } };
      if (result.exceptionDetails) {
        throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
      }
      return result.result.value;
    },
    getConsole: (tabId, since = 0) => {
      const entry = registry.get(tabId);
      if (!entry) return [];
      return since > 0 ? entry.consoleRing.filter((e) => e.ts > since) : [...entry.consoleRing];
    },
    getNetwork: (tabId, since = 0) => {
      const entry = registry.get(tabId);
      if (!entry) return [];
      return since > 0 ? entry.networkRing.filter((e) => e.ts > since) : [...entry.networkRing];
    },
    getResponseBody: async (tabId, requestId) => {
      const entry = registry.get(tabId);
      if (!entry) return null;
      const cached = entry.bodyCache.get(requestId);
      if (cached !== undefined) return cached;
      const wc = getWc(entry);
      try {
        const result = (await wc.debugger.sendCommand('Network.getResponseBody', { requestId })) as {
          body: string;
          base64Encoded: boolean;
        };
        const body = result.base64Encoded ? Buffer.from(result.body, 'base64').toString('utf8') : result.body;
        const bodyBytes = Buffer.byteLength(body, 'utf8');
        if (bodyBytes <= MAX_CACHED_BODY_BYTES) {
          entry.bodyCache.set(requestId, body);
          entry.bodyCacheBytes += bodyBytes;
          while (entry.bodyCache.size > BODY_CACHE_SIZE || entry.bodyCacheBytes > MAX_TOTAL_BODY_CACHE_BYTES) {
            const firstKey = entry.bodyCache.keys().next().value;
            if (firstKey === undefined) break;
            const firstVal = entry.bodyCache.get(firstKey);
            entry.bodyCache.delete(firstKey);
            if (firstVal !== undefined) {
              entry.bodyCacheBytes -= Buffer.byteLength(firstVal, 'utf8');
            }
          }
        }
        return body;
      } catch {
        return null;
      }
    },
    reload: (tabId) => {
      const entry = registry.get(tabId);
      if (!entry) return;
      const wc = webContents.fromId(entry.webContentsId);
      if (wc && !wc.isDestroyed()) wc.reload();
    },
    navigate: async (tabId, url) => {
      if (!isHttpUrl(url)) throw new Error('Only http:// and https:// URLs are allowed');
      const entry = registry.get(tabId);
      if (!entry) throw new Error('tab not registered');
      const wc = getWc(entry);
      await wc.loadURL(url);
    },
    setDeviceEmulation: async (tabId, config) => {
      const entry = registry.get(tabId);
      if (!entry) throw new Error('tab not registered');
      const wc = getWc(entry);
      if (!config) {
        entry.emulation = null;
        await Promise.all([
          wc.debugger.sendCommand('Emulation.clearDeviceMetricsOverride').catch(() => {}),
          wc.debugger.sendCommand('Emulation.setUserAgentOverride', { userAgent: '' }).catch(() => {}),
          wc.debugger.sendCommand('Emulation.setTouchEmulationEnabled', { enabled: false }).catch(() => {}),
        ]);
        return;
      }
      if (
        !Number.isFinite(config.width) || config.width < 100 || config.width > 4096 ||
        !Number.isFinite(config.height) || config.height < 100 || config.height > 4096 ||
        !Number.isFinite(config.deviceScaleFactor) || config.deviceScaleFactor < 0.5 || config.deviceScaleFactor > 8
      ) {
        throw new Error('Invalid device emulation metrics');
      }
      entry.emulation = config;
      const orientation = config.orientation ?? 'portrait';
      await wc.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
        width: Math.round(config.width),
        height: Math.round(config.height),
        deviceScaleFactor: config.deviceScaleFactor,
        mobile: config.mobile,
        screenOrientation: {
          type: orientation === 'landscape' ? 'landscapePrimary' : 'portraitPrimary',
          angle: orientation === 'landscape' ? 90 : 0,
        },
      });
      if (config.userAgent !== undefined) {
        await wc.debugger.sendCommand('Emulation.setUserAgentOverride', { userAgent: config.userAgent });
      }
      await wc.debugger.sendCommand('Emulation.setTouchEmulationEnabled', {
        enabled: config.mobile,
        maxTouchPoints: 5,
      });
    },
  };

  g.__ptBrowserBridge = bridge;

  ipcMain.handle('browser:register', (e, tabId: string, wcId: number) => {
    try {
      if (e.senderFrame !== e.sender.mainFrame) {
        throw new Error('Forbidden webContents registration');
      }
      if (typeof tabId !== 'string' || !tabId || !Number.isInteger(wcId) || wcId <= 0) {
        throw new Error('Invalid browser registration arguments');
      }
      const wc = webContents.fromId(wcId);
      if (!wc || wc.isDestroyed() || wc.getType() !== 'webview' || wc.hostWebContents !== e.sender) {
        throw new Error('Forbidden webContents registration');
      }
      bridge.register(tabId, wcId, e.sender.id);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  });

  ipcMain.handle('browser:unregister', (e, tabId: string) => {
    if (e.senderFrame !== e.sender.mainFrame || typeof tabId !== 'string' || !tabId) {
      return { ok: false, error: 'Forbidden' };
    }
    const existing = registry.get(tabId);
    if (existing && existing.hostWebContentsId !== e.sender.id) {
      return { ok: false, error: 'Forbidden' };
    }
    bridge.unregister(tabId);
    return { ok: true };
  });

  ipcMain.handle('browser:set-device-emulation', async (e, tabId: string, config: IDeviceEmulationConfig | null) => {
    try {
      if (e.senderFrame !== e.sender.mainFrame || typeof tabId !== 'string' || !tabId) {
        return { ok: false, error: 'Forbidden' };
      }
      const existing = registry.get(tabId);
      if (!existing || existing.hostWebContentsId !== e.sender.id) {
        return { ok: false, error: 'Forbidden' };
      }
      if (config !== null && !isValidDeviceEmulationConfig(config)) {
        return { ok: false, error: 'Invalid device emulation configuration' };
      }
      await bridge.setDeviceEmulation(tabId, config);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  });
};
