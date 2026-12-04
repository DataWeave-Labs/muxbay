import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Globe,
  FileText,
  AlertTriangle,
  Smartphone,
  Monitor,
  RotateCcw,
  ChevronDown,
  Star,
  Bookmark,
  History,
  Copy,
  Check,
  ExternalLink,
  Search,
  Pencil,
  Trash2,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import isElectron from '@/hooks/use-is-electron';
import useBrowserDataStore from '@/hooks/use-browser-data';
import { copyToClipboard } from '@/lib/clipboard';
import {
  extractLocalFileLabel,
  isSafeBrowserUrl,
  isSafeHttpUrl,
  isSafeLocalFileUrl,
  normalizeBrowserInput,
  proxyUrlToDisplayFileUrl,
} from '@/lib/url-safety';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface IElectronWebview extends HTMLElement {
  loadURL(url: string): Promise<void>;
  getURL(): string;
  goBack(): void;
  goForward(): void;
  reload(): void;
  canGoBack(): boolean;
  canGoForward(): boolean;
  setUserAgent(userAgent: string): void;
  getWebContentsId(): number;
}

interface IDeviceEmulationConfig {
  width: number;
  height: number;
  deviceScaleFactor: number;
  mobile: boolean;
  userAgent?: string;
  orientation?: 'portrait' | 'landscape';
}

interface IBrowserBridgeAPI {
  registerBrowserTab?: (tabId: string, webContentsId: number) => Promise<unknown>;
  unregisterBrowserTab?: (tabId: string) => Promise<unknown>;
  setBrowserDeviceEmulation?: (tabId: string, config: IDeviceEmulationConfig | null) => Promise<unknown>;
  openExternal?: (url: string) => void;
}

const getBridgeAPI = (): IBrowserBridgeAPI | null => {
  if (typeof window === 'undefined') return null;
  return (window as unknown as { electronAPI?: IBrowserBridgeAPI }).electronAPI ?? null;
};

interface IDevicePreset {
  id: string;
  name: string;
  width: number;
  height: number;
  deviceScaleFactor: number;
  userAgent: string;
}

interface ILocalFileErrorState {
  status: number;
  code: string;
  message: string;
  target: string;
}

interface ISuggestionItem {
  kind: 'bookmark' | 'history';
  url: string;
  title: string;
}

const IOS_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const IPAD_UA =
  'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const ANDROID_PIXEL_UA =
  'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
const ANDROID_GALAXY_UA =
  'Mozilla/5.0 (Linux; Android 13; SM-G988B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

const DEVICE_PRESETS: IDevicePreset[] = [
  { id: 'iphone-se', name: 'iPhone SE', width: 375, height: 667, deviceScaleFactor: 2, userAgent: IOS_UA },
  { id: 'iphone-14-pro', name: 'iPhone 14 Pro', width: 393, height: 852, deviceScaleFactor: 3, userAgent: IOS_UA },
  { id: 'iphone-14-pro-max', name: 'iPhone 14 Pro Max', width: 430, height: 932, deviceScaleFactor: 3, userAgent: IOS_UA },
  { id: 'pixel-7', name: 'Pixel 7', width: 412, height: 915, deviceScaleFactor: 2.625, userAgent: ANDROID_PIXEL_UA },
  { id: 'galaxy-s20-ultra', name: 'Galaxy S20 Ultra', width: 412, height: 915, deviceScaleFactor: 3.5, userAgent: ANDROID_GALAXY_UA },
  { id: 'ipad-mini', name: 'iPad Mini', width: 768, height: 1024, deviceScaleFactor: 2, userAgent: IPAD_UA },
  { id: 'ipad-pro', name: 'iPad Pro 12.9"', width: 1024, height: 1366, deviceScaleFactor: 2, userAgent: IPAD_UA },
];

const DEFAULT_DEVICE_ID = 'iphone-14-pro';

type TZoomValue = 'fit' | number;
const ZOOM_OPTIONS: TZoomValue[] = ['fit', 0.5, 0.75, 1, 1.25, 1.5];

const formatZoomLabel = (z: TZoomValue, fitLabel: string): string =>
  z === 'fit' ? fitLabel : `${Math.round(z * 100)}%`;

const deriveDisplayTitle = (url: string): string => {
  if (!url) return '';
  if (isSafeLocalFileUrl(url)) return extractLocalFileLabel(url);
  try {
    const parsed = new URL(url);
    return parsed.hostname || url;
  } catch {
    return url;
  }
};

const formatDisplayAddress = (url: string): string => {
  const httpTrimmed = url.replace(/^https?:\/\//i, '');
  if (isSafeLocalFileUrl(url)) {
    try {
      const parsed = new URL(url);
      return decodeURIComponent(parsed.pathname);
    } catch {
      return httpTrimmed;
    }
  }
  return httpTrimmed;
};

const formatRelativeTime = (ts: number): string => {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return `${diffSec}s`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay}d`;
  return new Date(ts).toLocaleDateString();
};

interface IWebBrowserPanelProps {
  tabId?: string;
  initialUrl?: string | null;
  onUrlChange?: (url: string) => void;
}

const checkSameOrigin = (iframe: HTMLIFrameElement): boolean => {
  try {
    const href = iframe.contentWindow?.location.href;
    return href !== undefined && href !== 'about:blank';
  } catch {
    return false;
  }
};

const appendReloadParam = (proxyUrl: string, reloadSeq: number): string => {
  if (reloadSeq <= 0) return proxyUrl;
  try {
    const parsed = new URL(proxyUrl, 'http://muxbay.local');
    parsed.searchParams.set('_r', String(reloadSeq));
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return proxyUrl;
  }
};

const isLocalFileProxySrc = (src: string): boolean => {
  if (!src) return false;
  if (src.startsWith('/api/local-file/')) return true;
  if (typeof window === 'undefined') return false;
  try {
    const parsed = new URL(src, window.location.origin);
    return parsed.origin === window.location.origin && parsed.pathname.startsWith('/api/local-file/');
  } catch {
    return false;
  }
};

const sessionUrlCache = new Map<string, string>();

const getLastViewedUrl = (configuredUrl: string): string | null => {
  const cached = sessionUrlCache.get(configuredUrl);
  if (cached) return cached;
  if (isElectron) {
    try { return localStorage.getItem(`webview-last:${configuredUrl}`); }
    catch { return null; }
  }
  return null;
};

const saveLastViewedUrl = (configuredUrl: string, currentUrl: string) => {
  sessionUrlCache.set(configuredUrl, currentUrl);
  if (isElectron) {
    try { localStorage.setItem(`webview-last:${configuredUrl}`, currentUrl); }
    catch { /* noop */ }
  }
};

const UrlKindIcon = ({ url, className }: { url: string; className?: string }) =>
  isSafeLocalFileUrl(url) ? (
    <FileText className={cn('h-3.5 w-3.5 shrink-0 text-accent-color', className)} />
  ) : (
    <Globe className={cn('h-3.5 w-3.5 shrink-0 text-muted-foreground', className)} />
  );

const WebBrowserPanel = ({ initialUrl, onUrlChange, tabId }: IWebBrowserPanelProps) => {
  const t = useTranslations('webBrowser');
  const safeInitial = initialUrl && isSafeBrowserUrl(initialUrl) ? initialUrl : '';
  const cachedUrl = safeInitial ? getLastViewedUrl(safeInitial) : null;
  const resolvedUrl = cachedUrl && isSafeBrowserUrl(cachedUrl) ? cachedUrl : safeInitial;

  const [displayUrl, setDisplayUrl] = useState(resolvedUrl);
  const [frameSrc, setFrameSrc] = useState(() =>
    resolvedUrl && !isSafeLocalFileUrl(resolvedUrl) ? resolvedUrl : '',
  );
  const [addressValue, setAddressValue] = useState(resolvedUrl);
  const [pageTitle, setPageTitle] = useState(() => deriveDisplayTitle(resolvedUrl));
  const [isLoading, setIsLoading] = useState(() => Boolean(resolvedUrl));
  const [localError, setLocalError] = useState<ILocalFileErrorState | null>(null);
  const [canNavigate, setCanNavigate] = useState(isElectron);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [mobileMode, setMobileMode] = useState(false);
  const [deviceId, setDeviceId] = useState<string>(DEFAULT_DEVICE_ID);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [zoom, setZoom] = useState<TZoomValue>('fit');
  const [devicePopoverOpen, setDevicePopoverOpen] = useState(false);
  const [zoomPopoverOpen, setZoomPopoverOpen] = useState(false);
  const [bookmarksPopoverOpen, setBookmarksPopoverOpen] = useState(false);
  const [historyPopoverOpen, setHistoryPopoverOpen] = useState(false);
  const [bookmarkSearch, setBookmarkSearch] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  const [editingBookmarkId, setEditingBookmarkId] = useState<string | null>(null);
  const [editingBookmarkTitle, setEditingBookmarkTitle] = useState('');
  const [addressFocused, setAddressFocused] = useState(false);
  const [highlightedSuggestion, setHighlightedSuggestion] = useState(-1);
  const [copied, setCopied] = useState(false);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const bookmarks = useBrowserDataStore((s) => s.bookmarks);
  const history = useBrowserDataStore((s) => s.history);
  const showBookmarksBar = useBrowserDataStore((s) => s.showBookmarksBar);
  const setShowBookmarksBar = useBrowserDataStore((s) => s.setShowBookmarksBar);
  const toggleBookmark = useBrowserDataStore((s) => s.toggleBookmark);
  const renameBookmark = useBrowserDataStore((s) => s.renameBookmark);
  const removeBookmark = useBrowserDataStore((s) => s.removeBookmark);
  const removeHistoryItem = useBrowserDataStore((s) => s.removeHistoryItem);
  const clearHistory = useBrowserDataStore((s) => s.clearHistory);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const webviewRef = useRef<IElectronWebview | null>(null);
  const webviewContainerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onUrlChangeRef = useRef(onUrlChange);
  useEffect(() => { onUrlChangeRef.current = onUrlChange; });
  const initialUrlRef = useRef(initialUrl);
  useEffect(() => { initialUrlRef.current = initialUrl; });
  const displayUrlRef = useRef(displayUrl);
  useEffect(() => { displayUrlRef.current = displayUrl; });

  const resolveSeqRef = useRef(0);
  const resolveAbortRef = useRef<AbortController | null>(null);
  const reloadSeqRef = useRef(0);
  const lastWebviewLoadedSrcRef = useRef('');
  const lastRecordedUrlRef = useRef('');
  const isLocalRef = useRef(false);
  const localMessageNonceRef = useRef('');

  const historyRef = useRef<string[]>(resolvedUrl ? [resolvedUrl] : []);
  const historyIndexRef = useRef<number>(resolvedUrl ? 0 : -1);

  useEffect(() => {
    void useBrowserDataStore.getState().ensureLoaded();
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const recordVisitIfNeeded = useCallback((url: string, title?: string) => {
    if (!url || !isSafeBrowserUrl(url)) return;
    if (lastRecordedUrlRef.current === url) return;
    lastRecordedUrlRef.current = url;
    void useBrowserDataStore.getState().recordHistory(url, title || deriveDisplayTitle(url));
  }, []);

  const syncWebHistoryButtons = useCallback(() => {
    if (isElectron) return;
    setCanGoBack(historyIndexRef.current > 0);
    setCanGoForward(
      historyIndexRef.current >= 0 && historyIndexRef.current < historyRef.current.length - 1,
    );
  }, []);

  const pushHistoryEntry = useCallback(
    (url: string) => {
      const current = historyRef.current[historyIndexRef.current];
      if (current === url) {
        syncWebHistoryButtons();
        return;
      }
      const next = historyRef.current.slice(0, historyIndexRef.current + 1);
      next.push(url);
      historyRef.current = next;
      historyIndexRef.current = next.length - 1;
      syncWebHistoryButtons();
    },
    [syncWebHistoryButtons],
  );

  const replaceCurrentHistoryEntry = useCallback(
    (url: string) => {
      if (historyIndexRef.current >= 0 && historyIndexRef.current < historyRef.current.length) {
        historyRef.current[historyIndexRef.current] = url;
      } else {
        historyRef.current = [url];
        historyIndexRef.current = 0;
      }
      syncWebHistoryButtons();
    },
    [syncWebHistoryButtons],
  );

  const loadBrowserUrl = useCallback(
    async (
      targetDisplayUrl: string,
      options: { pushHistory?: boolean; reloadBuster?: number; notifyUrlChange?: boolean } = {},
    ) => {
      const { pushHistory = true, reloadBuster = 0, notifyUrlChange = true } = options;

      if (!targetDisplayUrl || !isSafeBrowserUrl(targetDisplayUrl)) return;

      if (pushHistory && !isElectron) {
        pushHistoryEntry(targetDisplayUrl);
      }

      if (!isSafeLocalFileUrl(targetDisplayUrl)) {
        resolveAbortRef.current?.abort();
        resolveSeqRef.current += 1;
        localMessageNonceRef.current = '';
        setLocalError(null);
        setIsLoading(true);
        setDisplayUrl(targetDisplayUrl);
        setAddressValue(targetDisplayUrl);
        const fallbackTitle = deriveDisplayTitle(targetDisplayUrl);
        setPageTitle(fallbackTitle);
        setFrameSrc(targetDisplayUrl);
        if (isElectron && webviewRef.current) {
          lastWebviewLoadedSrcRef.current = targetDisplayUrl;
          webviewRef.current.loadURL(targetDisplayUrl).catch(() => {});
        }
        if (reloadBuster === 0) {
          recordVisitIfNeeded(targetDisplayUrl, fallbackTitle);
        }
        if (notifyUrlChange) {
          onUrlChangeRef.current?.(targetDisplayUrl);
        }
        return;
      }

      const seq = ++resolveSeqRef.current;
      resolveAbortRef.current?.abort();
      const controller = new AbortController();
      resolveAbortRef.current = controller;

      setLocalError(null);
      setIsLoading(true);
      if (reloadBuster === 0 && displayUrlRef.current !== targetDisplayUrl) {
        setFrameSrc('');
      }
      setDisplayUrl(targetDisplayUrl);
      setAddressValue(targetDisplayUrl);
      setPageTitle(deriveDisplayTitle(targetDisplayUrl));

      try {
        const res = await fetch('/api/local-file/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: targetDisplayUrl }),
          signal: controller.signal,
        });
        if (seq !== resolveSeqRef.current) return;

        if (!res.ok) {
          const errBody = (await res.json().catch(() => null)) as
            | { error?: string; code?: string }
            | null;
          if (seq !== resolveSeqRef.current) return;
          localMessageNonceRef.current = '';
          setIsLoading(false);
          setFrameSrc('');
          setLocalError({
            status: res.status,
            code: errBody?.code ?? 'load-failed',
            message: errBody?.error ?? '',
            target: targetDisplayUrl,
          });
          return;
        }

        const data = (await res.json()) as {
          proxyUrl: string;
          displayUrl: string;
          markdownNonce?: string;
        };
        if (seq !== resolveSeqRef.current) return;

        localMessageNonceRef.current =
          typeof data.markdownNonce === 'string' ? data.markdownNonce : '';
        const bustedProxyUrl = appendReloadParam(data.proxyUrl, reloadBuster);
        const resolvedSrc =
          isElectron && typeof window !== 'undefined'
            ? `${window.location.origin}${bustedProxyUrl}`
            : bustedProxyUrl;

        const localTitle = deriveDisplayTitle(data.displayUrl);
        setLocalError(null);
        setDisplayUrl(data.displayUrl);
        setAddressValue(data.displayUrl);
        setPageTitle(localTitle);
        if (!isElectron) {
          replaceCurrentHistoryEntry(data.displayUrl);
        }
        setFrameSrc(resolvedSrc);

        if (isElectron && webviewRef.current) {
          lastWebviewLoadedSrcRef.current = resolvedSrc;
          webviewRef.current.loadURL(resolvedSrc).catch(() => {});
        }

        if (reloadBuster === 0) {
          recordVisitIfNeeded(data.displayUrl, localTitle);
        }

        if (notifyUrlChange || data.displayUrl !== targetDisplayUrl) {
          onUrlChangeRef.current?.(data.displayUrl);
        }
      } catch (err) {
        if (controller.signal.aborted || seq !== resolveSeqRef.current) return;
        localMessageNonceRef.current = '';
        setIsLoading(false);
        setFrameSrc('');
        setLocalError({
          status: 500,
          code: 'load-failed',
          message: err instanceof Error ? err.message : '',
          target: targetDisplayUrl,
        });
      }
    },
    [pushHistoryEntry, replaceCurrentHistoryEntry, recordVisitIfNeeded],
  );

  // Resolve initial local file URL & record initial visit on mount
  useEffect(() => {
    if (resolvedUrl) {
      if (isSafeLocalFileUrl(resolvedUrl)) {
        void loadBrowserUrl(resolvedUrl, { pushHistory: false, notifyUrlChange: false });
      } else {
        recordVisitIfNeeded(resolvedUrl, deriveDisplayTitle(resolvedUrl));
      }
    }
    return () => {
      resolveAbortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external initialUrl prop changes
  const prevInitialPropRef = useRef(safeInitial);
  useEffect(() => {
    if (safeInitial === prevInitialPropRef.current) return;
    prevInitialPropRef.current = safeInitial;
    if (safeInitial && safeInitial !== displayUrlRef.current) {
      void loadBrowserUrl(safeInitial, { pushHistory: true, notifyUrlChange: false });
    }
  }, [safeInitial, loadBrowserUrl]);

  const selectedDevice = useMemo(
    () => DEVICE_PRESETS.find((d) => d.id === deviceId) ?? DEVICE_PRESETS[0],
    [deviceId],
  );

  const deviceSize = useMemo(() => {
    if (orientation === 'landscape') {
      return { width: selectedDevice.height, height: selectedDevice.width };
    }
    return { width: selectedDevice.width, height: selectedDevice.height };
  }, [selectedDevice, orientation]);

  const fitScale = useMemo(() => {
    if (stageSize.w === 0 || stageSize.h === 0) return 1;
    const padding = 32;
    const scaleX = (stageSize.w - padding) / deviceSize.width;
    const scaleY = (stageSize.h - padding) / deviceSize.height;
    return Math.min(1, scaleX, scaleY);
  }, [stageSize, deviceSize]);

  const effectiveScale = zoom === 'fit' ? fitScale : zoom;

  useEffect(() => {
    if (initialUrl && addressValue && isSafeBrowserUrl(addressValue)) {
      saveLastViewedUrl(initialUrl, addressValue);
    }
  }, [addressValue, initialUrl]);

  useEffect(() => {
    if (!isElectron || !frameSrc || !webviewContainerRef.current) return;

    const container = webviewContainerRef.current;
    let wv = container.querySelector('webview') as IElectronWebview | null;

    if (!wv) {
      wv = document.createElement('webview') as unknown as IElectronWebview;
      wv.setAttribute('partition', 'persist:web-browser');
      wv.style.width = '100%';
      wv.style.height = '100%';
      wv.style.border = 'none';
      lastWebviewLoadedSrcRef.current = frameSrc;
      wv.setAttribute('src', frameSrc);
      container.appendChild(wv);
    } else {
      if (wv.parentElement !== container) {
        container.appendChild(wv);
      }
      if (lastWebviewLoadedSrcRef.current !== frameSrc) {
        lastWebviewLoadedSrcRef.current = frameSrc;
        wv.loadURL(frameSrc).catch(() => {});
      }
    }

    webviewRef.current = wv;

    const handleNavigate = (e: Event) => {
      const detail = e as Event & { url: string };
      lastWebviewLoadedSrcRef.current = detail.url;
      const mapped = proxyUrlToDisplayFileUrl(detail.url);
      const cleanUrl = mapped ?? detail.url;
      setDisplayUrl(cleanUrl);
      setAddressValue(cleanUrl);
      setCanGoBack(wv!.canGoBack());
      setCanGoForward(wv!.canGoForward());
      recordVisitIfNeeded(cleanUrl, deriveDisplayTitle(cleanUrl));
      onUrlChangeRef.current?.(cleanUrl);
    };

    const handleNavigateInPage = (e: Event) => {
      const detail = e as Event & { url: string; isMainFrame: boolean };
      if (!detail.isMainFrame) return;
      const currentRawUrl = wv!.getURL();
      lastWebviewLoadedSrcRef.current = currentRawUrl;
      const mapped = proxyUrlToDisplayFileUrl(currentRawUrl);
      const cleanUrl = mapped ?? currentRawUrl;
      setDisplayUrl(cleanUrl);
      setAddressValue(cleanUrl);
      setCanGoBack(wv!.canGoBack());
      setCanGoForward(wv!.canGoForward());
      onUrlChangeRef.current?.(cleanUrl);
    };

    const handleStartLoading = () => setIsLoading(true);
    const handleStopLoading = () => setIsLoading(false);
    const handleTitleUpdated = (e: Event) => {
      const detail = e as Event & { title?: string };
      if (typeof detail.title === 'string' && detail.title.trim()) {
        setPageTitle(detail.title.trim());
      }
    };

    const handleDomReady = () => {
      if (!tabId) return;
      try {
        const wcId = wv!.getWebContentsId();
        getBridgeAPI()?.registerBrowserTab?.(tabId, wcId);
      } catch { /* webview not yet mounted; retry handled by subsequent dom-ready */ }
    };

    wv.addEventListener('did-navigate', handleNavigate);
    wv.addEventListener('did-navigate-in-page', handleNavigateInPage);
    wv.addEventListener('did-start-loading', handleStartLoading);
    wv.addEventListener('did-stop-loading', handleStopLoading);
    wv.addEventListener('did-fail-load', handleStopLoading);
    wv.addEventListener('page-title-updated', handleTitleUpdated);
    wv.addEventListener('dom-ready', handleDomReady);

    return () => {
      wv!.removeEventListener('did-navigate', handleNavigate);
      wv!.removeEventListener('did-navigate-in-page', handleNavigateInPage);
      wv!.removeEventListener('did-start-loading', handleStartLoading);
      wv!.removeEventListener('did-stop-loading', handleStopLoading);
      wv!.removeEventListener('did-fail-load', handleStopLoading);
      wv!.removeEventListener('page-title-updated', handleTitleUpdated);
      wv!.removeEventListener('dom-ready', handleDomReady);
    };
  }, [frameSrc, tabId, recordVisitIfNeeded]);

  useEffect(() => {
    if (!isElectron || !tabId) return;
    return () => {
      getBridgeAPI()?.unregisterBrowserTab?.(tabId);
    };
  }, [tabId]);

  const emulationUaRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isElectron || !tabId) return;
    const api = getBridgeAPI();
    if (!api?.setBrowserDeviceEmulation) return;

    const targetUa = mobileMode ? selectedDevice.userAgent : null;
    const uaChanged = emulationUaRef.current !== targetUa;
    emulationUaRef.current = targetUa;

    const config = mobileMode
      ? {
          width: deviceSize.width,
          height: deviceSize.height,
          deviceScaleFactor: selectedDevice.deviceScaleFactor,
          mobile: true,
          userAgent: selectedDevice.userAgent,
          orientation,
        }
      : null;

    api
      .setBrowserDeviceEmulation(tabId, config)
      .then(() => {
        if (uaChanged) webviewRef.current?.reload();
      })
      .catch(() => {});
  }, [tabId, mobileMode, selectedDevice, deviceSize, orientation]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => {
      setStageSize({ w: stage.clientWidth, h: stage.clientHeight });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [mobileMode]);

  useEffect(() => {
    const wv = webviewRef.current;
    if (!wv) return;
    if (mobileMode) {
      wv.style.width = `${deviceSize.width}px`;
      wv.style.height = `${deviceSize.height}px`;
      wv.style.transformOrigin = 'top left';
      wv.style.transform = `scale(${effectiveScale})`;
    } else {
      wv.style.width = '100%';
      wv.style.height = '100%';
      wv.style.transform = '';
      wv.style.transformOrigin = '';
    }
  }, [mobileMode, deviceSize, effectiveScale, frameSrc]);

  useEffect(() => {
    if (isElectron || !iframeRef.current || !frameSrc) return;
    if (iframeRef.current.getAttribute('src') !== frameSrc) {
      iframeRef.current.src = frameSrc;
    }
  }, [frameSrc]);

  const handleIframeLoad = useCallback(() => {
    setIsLoading(false);
    const iframe = iframeRef.current;
    if (!iframe) return;

    const sameOrigin = checkSameOrigin(iframe);
    setCanNavigate(sameOrigin);

    if (sameOrigin) {
      try {
        const currentHref = iframe.contentWindow?.location.href;
        const docTitle = iframe.contentDocument?.title?.trim();
        if (docTitle) {
          setPageTitle(docTitle);
        }
        if (currentHref && currentHref !== 'about:blank') {
          const mapped = proxyUrlToDisplayFileUrl(currentHref);
          const cleanUrl = mapped ?? currentHref;
          setDisplayUrl(cleanUrl);
          setAddressValue(cleanUrl);
          recordVisitIfNeeded(cleanUrl, docTitle || deriveDisplayTitle(cleanUrl));
          onUrlChangeRef.current?.(cleanUrl);
        }
      } catch { /* cross-origin */ }
    }
  }, [recordVisitIfNeeded]);

  const navigate = useCallback(
    (targetUrl: string) => {
      const full = normalizeBrowserInput(targetUrl);
      if (!full) return;
      setAddressFocused(false);
      setHighlightedSuggestion(-1);
      setBookmarksPopoverOpen(false);
      setHistoryPopoverOpen(false);
      void loadBrowserUrl(full, { pushHistory: true, notifyUrlChange: true });
    },
    [loadBrowserUrl],
  );

  // Listen for out-of-directory local file links clicked inside sandboxed rendered Markdown
  useEffect(() => {
    if (isElectron) return;
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.origin !== 'null') return;
      if (!isLocalRef.current) return;
      const expectedNonce = localMessageNonceRef.current;
      if (!expectedNonce) return;
      const data = event.data as { type?: unknown; url?: unknown; nonce?: unknown } | null;
      if (!data || typeof data !== 'object' || data.type !== 'muxbay:open-local-file') return;
      if (typeof data.nonce !== 'string' || data.nonce !== expectedNonce) return;
      if (typeof data.url !== 'string' || !isSafeLocalFileUrl(data.url)) return;
      navigate(data.url);
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [navigate]);

  const suggestions = useMemo<ISuggestionItem[]>(() => {
    const trimmed = addressValue.trim();
    const query = trimmed === displayUrl ? '' : trimmed.toLowerCase();
    const seen = new Set<string>();
    const results: ISuggestionItem[] = [];

    const pushIfMatches = (kind: 'bookmark' | 'history', url: string, title: string) => {
      if (results.length >= 8 || seen.has(url)) return;
      if (query === '' && url === displayUrl) return;
      if (
        query === '' ||
        url.toLowerCase().includes(query) ||
        title.toLowerCase().includes(query)
      ) {
        seen.add(url);
        results.push({ kind, url, title });
      }
    };

    for (const b of bookmarks) pushIfMatches('bookmark', b.url, b.title);
    for (const h of history) pushIfMatches('history', h.url, h.title);
    return results;
  }, [addressValue, displayUrl, bookmarks, history]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && suggestions.length > 0) {
      e.preventDefault();
      setAddressFocused(true);
      setHighlightedSuggestion((prev) => (prev + 1) % suggestions.length);
      return;
    }
    if (e.key === 'ArrowUp' && suggestions.length > 0) {
      e.preventDefault();
      setAddressFocused(true);
      setHighlightedSuggestion((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      return;
    }
    if (e.key === 'Escape') {
      setAddressFocused(false);
      setHighlightedSuggestion(-1);
      return;
    }
    if (e.key === 'Enter') {
      if (highlightedSuggestion >= 0 && suggestions[highlightedSuggestion]) {
        navigate(suggestions[highlightedSuggestion]!.url);
      } else {
        navigate(addressValue);
      }
    }
  };

  const handleToggleMobileMode = useCallback(() => {
    setMobileMode((prev) => !prev);
  }, []);

  const handleSelectDevice = (id: string) => {
    setDeviceId(id);
    setDevicePopoverOpen(false);
  };

  const handleToggleOrientation = () => {
    setOrientation((prev) => (prev === 'portrait' ? 'landscape' : 'portrait'));
  };

  const handleSelectZoom = (z: TZoomValue) => {
    setZoom(z);
    setZoomPopoverOpen(false);
  };

  const handleGoBack = () => {
    if (isElectron) {
      webviewRef.current?.goBack();
      return;
    }
    if (historyIndexRef.current > 0) {
      historyIndexRef.current -= 1;
      syncWebHistoryButtons();
      const target = historyRef.current[historyIndexRef.current];
      if (target) {
        void loadBrowserUrl(target, { pushHistory: false, notifyUrlChange: true });
      }
      return;
    }
    try {
      iframeRef.current?.contentWindow?.history.back();
    } catch { /* cross-origin */ }
  };

  const handleGoForward = () => {
    if (isElectron) {
      webviewRef.current?.goForward();
      return;
    }
    if (historyIndexRef.current >= 0 && historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current += 1;
      syncWebHistoryButtons();
      const target = historyRef.current[historyIndexRef.current];
      if (target) {
        void loadBrowserUrl(target, { pushHistory: false, notifyUrlChange: true });
      }
      return;
    }
    try {
      iframeRef.current?.contentWindow?.history.forward();
    } catch { /* cross-origin */ }
  };

  const handleRefresh = () => {
    if (!displayUrl) return;
    setIsLoading(true);
    if (isSafeLocalFileUrl(displayUrl)) {
      reloadSeqRef.current += 1;
      void loadBrowserUrl(displayUrl, {
        pushHistory: false,
        reloadBuster: reloadSeqRef.current,
        notifyUrlChange: false,
      });
      return;
    }
    if (isElectron) {
      webviewRef.current?.reload();
      return;
    }
    try {
      iframeRef.current?.contentWindow?.location.reload();
    } catch {
      if (iframeRef.current) {
        const currentSrc = iframeRef.current.src;
        iframeRef.current.src = '';
        iframeRef.current.src = currentSrc;
      }
    }
  };

  const handleGoHome = () => {
    resolveAbortRef.current?.abort();
    resolveSeqRef.current += 1;
    lastRecordedUrlRef.current = '';
    setIsLoading(false);
    setLocalError(null);
    setDisplayUrl('');
    setFrameSrc('');
    setAddressValue('');
    setPageTitle('');
    onUrlChangeRef.current?.('');
  };

  const handleCopyUrl = async () => {
    if (!displayUrl) return;
    const ok = await copyToClipboard(displayUrl);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleOpenExternal = () => {
    if (!isSafeHttpUrl(displayUrl)) return;
    if (isElectron) {
      getBridgeAPI()?.openExternal?.(displayUrl);
    } else {
      window.open(displayUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSaveBookmarkRename = async (id: string) => {
    const trimmed = editingBookmarkTitle.trim();
    setEditingBookmarkId(null);
    if (trimmed) {
      await renameBookmark(id, trimmed);
    }
  };

  const isLocal = isSafeLocalFileUrl(displayUrl);
  const isLocalProxyFrame = isLocal || isLocalFileProxySrc(frameSrc);
  useEffect(() => {
    isLocalRef.current = isLocal;
  }, [isLocal]);
  const isBookmarked = Boolean(displayUrl && bookmarks.some((b) => b.url === displayUrl));
  const backDisabled = isElectron ? !canGoBack : !canNavigate && !canGoBack;
  const forwardDisabled = isElectron ? !canGoForward : !canNavigate && !canGoForward;
  const showEmulatorToolbar = isElectron && mobileMode;
  const showAutocomplete = addressFocused && suggestions.length > 0;

  const filteredBookmarks = useMemo(() => {
    const q = bookmarkSearch.trim().toLowerCase();
    if (!q) return bookmarks;
    return bookmarks.filter(
      (b) => b.title.toLowerCase().includes(q) || b.url.toLowerCase().includes(q),
    );
  }, [bookmarks, bookmarkSearch]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (h) => h.title.toLowerCase().includes(q) || h.url.toLowerCase().includes(q),
    );
  }, [history, historySearch]);

  const localErrorMessage = useMemo(() => {
    if (!localError) return '';
    if (localError.code === 'not-found') return t('localFileNotFound');
    if (localError.code === 'access-denied') return t('localFileAccessDenied');
    return localError.message || t('localFileLoadFailed');
  }, [localError, t]);

  return (
    <div className="flex h-full flex-col bg-background">
      <div
        className="relative flex h-12 shrink-0 items-center gap-1 border-b border-border px-2"
        {...(isElectron ? { style: { WebkitAppRegion: 'drag' } as React.CSSProperties } : {})}
      >
        <div
          className="flex flex-1 items-center gap-1"
          {...(isElectron ? { style: { WebkitAppRegion: 'no-drag' } as React.CSSProperties } : {})}
        >
          <button
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded hover:bg-accent',
              backDisabled ? 'text-muted-foreground/40' : 'text-muted-foreground hover:text-foreground',
            )}
            onClick={handleGoBack}
            disabled={backDisabled}
            aria-label={t('back')}
            title={t('back')}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded hover:bg-accent',
              forwardDisabled ? 'text-muted-foreground/40' : 'text-muted-foreground hover:text-foreground',
            )}
            onClick={handleGoForward}
            disabled={forwardDisabled}
            aria-label={t('forward')}
            title={t('forward')}
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded hover:bg-accent',
              !displayUrl ? 'text-muted-foreground/40' : 'text-muted-foreground hover:text-foreground',
            )}
            onClick={handleRefresh}
            disabled={!displayUrl}
            aria-label={t('reload')}
            title={t('reload')}
          >
            <RotateCw className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')} />
          </button>
          <button
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded hover:bg-accent',
              !displayUrl && !localError
                ? 'text-muted-foreground/40'
                : 'text-muted-foreground hover:text-foreground',
            )}
            onClick={handleGoHome}
            disabled={!displayUrl && !localError}
            aria-label={t('home')}
            title={t('home')}
          >
            <Home className="h-3.5 w-3.5" />
          </button>

          {isElectron && (
            <button
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded hover:bg-accent',
                mobileMode ? 'text-accent-color' : 'text-muted-foreground hover:text-foreground',
              )}
              onClick={handleToggleMobileMode}
              aria-label={mobileMode ? t('switchToDesktop') : t('switchToMobile')}
              title={mobileMode ? t('mobileModeTip') : t('desktopModeTip')}
            >
              {mobileMode ? <Smartphone className="h-3.5 w-3.5" /> : <Monitor className="h-3.5 w-3.5" />}
            </button>
          )}

          <div className="relative ml-1 flex flex-1 items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 focus-within:border-ring">
            <UrlKindIcon url={displayUrl} />
            <input
              className={cn(
                'min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground/50',
                canNavigate || isLocal || !displayUrl ? 'text-foreground' : 'text-muted-foreground',
              )}
              placeholder={t('urlPlaceholder')}
              value={addressValue}
              onFocus={() => setAddressFocused(true)}
              onBlur={() => {
                setAddressFocused(false);
                setHighlightedSuggestion(-1);
              }}
              onChange={(e) => {
                setAddressValue(e.target.value);
                setAddressFocused(true);
                setHighlightedSuggestion(-1);
              }}
              onKeyDown={handleKeyDown}
              spellCheck={false}
            />

            {displayUrl && isSafeBrowserUrl(displayUrl) && (
              <>
                <button
                  type="button"
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded transition-colors hover:bg-accent',
                    isBookmarked
                      ? 'text-amber-400'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                  onClick={() => void toggleBookmark(displayUrl, pageTitle || deriveDisplayTitle(displayUrl))}
                  aria-label={isBookmarked ? t('removeBookmark') : t('addBookmark')}
                  title={isBookmarked ? t('removeBookmark') : t('addBookmark')}
                >
                  <Star className={cn('h-3.5 w-3.5', isBookmarked && 'fill-current')} />
                </button>
                <button
                  type="button"
                  className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  onClick={() => void handleCopyUrl()}
                  aria-label={copied ? t('copiedUrl') : t('copyUrl')}
                  title={copied ? t('copiedUrl') : t('copyUrl')}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                {isSafeHttpUrl(displayUrl) && (
                  <button
                    type="button"
                    className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    onClick={handleOpenExternal}
                    aria-label={t('openExternal')}
                    title={t('openExternal')}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                )}
              </>
            )}

            {showAutocomplete && (
              <div className="absolute top-full right-0 left-0 z-50 mt-1 overflow-hidden rounded-lg border border-border bg-popover p-1 shadow-lg">
                {suggestions.map((item, idx) => (
                  <button
                    key={`${item.kind}:${item.url}`}
                    type="button"
                    className={cn(
                      'flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors',
                      idx === highlightedSuggestion
                        ? 'bg-accent text-accent-foreground'
                        : 'hover:bg-accent/60',
                    )}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => navigate(item.url)}
                  >
                    {item.kind === 'bookmark' ? (
                      <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                    ) : (
                      <UrlKindIcon url={item.url} />
                    )}
                    <span className="truncate font-medium text-foreground">{item.title}</span>
                    <span className="ml-auto max-w-[45%] truncate font-mono text-[11px] text-muted-foreground">
                      {formatDisplayAddress(item.url)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Popover
            open={bookmarksPopoverOpen}
            onOpenChange={(open) => {
              setBookmarksPopoverOpen(open);
              if (!open) {
                setEditingBookmarkId(null);
                setBookmarkSearch('');
              }
            }}
          >
            <PopoverTrigger
              className="flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
              aria-label={t('bookmarks')}
              title={t('bookmarks')}
            >
              <Bookmark className={cn('h-3.5 w-3.5', bookmarks.length > 0 && 'text-accent-color')} />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <div className="flex items-center justify-between border-b border-border px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <Bookmark className="h-3.5 w-3.5 text-accent-color" />
                  <span className="text-xs font-medium text-foreground">{t('bookmarks')}</span>
                  {bookmarks.length > 0 && (
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                      {bookmarks.length}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground"
                  onClick={() => setShowBookmarksBar(!showBookmarksBar)}
                  title={showBookmarksBar ? t('hideBookmarksBar') : t('showBookmarksBar')}
                >
                  {showBookmarksBar ? (
                    <EyeOff className="h-3 w-3" />
                  ) : (
                    <Eye className="h-3 w-3" />
                  )}
                  <span>{showBookmarksBar ? t('hideBookmarksBar') : t('showBookmarksBar')}</span>
                </button>
              </div>

              {bookmarks.length > 5 && (
                <div className="border-b border-border px-2.5 py-1.5">
                  <div className="flex items-center gap-1.5 rounded border border-border bg-secondary px-2 py-1">
                    <Search className="h-3 w-3 shrink-0 text-muted-foreground" />
                    <input
                      className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground/60"
                      placeholder={t('historySearchPlaceholder')}
                      value={bookmarkSearch}
                      onChange={(e) => setBookmarkSearch(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="max-h-80 overflow-y-auto p-1">
                {filteredBookmarks.length === 0 ? (
                  <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                    {bookmarks.length === 0 ? t('bookmarksEmpty') : t('noResults')}
                  </p>
                ) : (
                  filteredBookmarks.map((b) => (
                    <div
                      key={b.id}
                      className="group flex items-center gap-1.5 rounded-md px-2 py-1.5 hover:bg-accent/60"
                    >
                      {editingBookmarkId === b.id ? (
                        <form
                          className="flex flex-1 items-center gap-1"
                          onSubmit={(e) => {
                            e.preventDefault();
                            void handleSaveBookmarkRename(b.id);
                          }}
                        >
                          <input
                            autoFocus
                            className="min-w-0 flex-1 rounded border border-border bg-background px-1.5 py-0.5 text-xs outline-none focus:border-ring"
                            value={editingBookmarkTitle}
                            onChange={(e) => setEditingBookmarkTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') setEditingBookmarkId(null);
                            }}
                          />
                          <button
                            type="submit"
                            className="flex h-6 w-6 items-center justify-center rounded text-emerald-400 hover:bg-accent"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            onClick={() => navigate(b.url)}
                          >
                            <UrlKindIcon url={b.url} />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-medium text-foreground">
                                {b.title}
                              </div>
                              <div className="truncate font-mono text-[10px] text-muted-foreground">
                                {formatDisplayAddress(b.url)}
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
                            onClick={() => {
                              setEditingBookmarkId(b.id);
                              setEditingBookmarkTitle(b.title);
                            }}
                            aria-label={t('editBookmark')}
                            title={t('editBookmark')}
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-destructive group-hover:opacity-100"
                            onClick={() => void removeBookmark({ id: b.id })}
                            aria-label={t('removeBookmark')}
                            title={t('removeBookmark')}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <Popover
            open={historyPopoverOpen}
            onOpenChange={(open) => {
              setHistoryPopoverOpen(open);
              if (!open) setHistorySearch('');
            }}
          >
            <PopoverTrigger
              className="flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
              aria-label={t('history')}
              title={t('history')}
            >
              <History className="h-3.5 w-3.5" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <div className="flex items-center justify-between border-b border-border px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <History className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-foreground">{t('history')}</span>
                </div>
                {history.length > 0 && (
                  <button
                    type="button"
                    className="rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-accent hover:text-destructive"
                    onClick={() => void clearHistory()}
                  >
                    {t('clearHistory')}
                  </button>
                )}
              </div>

              {history.length > 0 && (
                <div className="border-b border-border px-2.5 py-1.5">
                  <div className="flex items-center gap-1.5 rounded border border-border bg-secondary px-2 py-1">
                    <Search className="h-3 w-3 shrink-0 text-muted-foreground" />
                    <input
                      className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground/60"
                      placeholder={t('historySearchPlaceholder')}
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="max-h-80 overflow-y-auto p-1">
                {filteredHistory.length === 0 ? (
                  <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                    {history.length === 0 ? t('historyEmpty') : t('noResults')}
                  </p>
                ) : (
                  filteredHistory.map((h) => (
                    <div
                      key={h.url}
                      className="group flex items-center gap-1.5 rounded-md px-2 py-1.5 hover:bg-accent/60"
                    >
                      <button
                        type="button"
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        onClick={() => navigate(h.url)}
                      >
                        <UrlKindIcon url={h.url} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-medium text-foreground">
                            {h.title}
                          </div>
                          <div className="truncate font-mono text-[10px] text-muted-foreground">
                            {formatDisplayAddress(h.url)}
                          </div>
                        </div>
                        <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                          {formatRelativeTime(h.visitedAt)}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
                        onClick={() => void removeHistoryItem(h.url)}
                        aria-label={t('removeHistoryItem')}
                        title={t('removeHistoryItem')}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {isLoading && (
          <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-0.5 overflow-hidden bg-accent-color/20">
            <div className="h-full w-full animate-pulse bg-accent-color/85" />
          </div>
        )}
      </div>

      {showBookmarksBar && bookmarks.length > 0 && (
        <div className="flex h-8 shrink-0 items-center gap-1 overflow-x-auto border-b border-border bg-muted/20 px-2">
          {bookmarks.map((b) => {
            const active = b.url === displayUrl;
            return (
              <div
                key={b.id}
                className={cn(
                  'group flex max-w-[180px] shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors',
                  active
                    ? 'bg-accent text-foreground font-medium'
                    : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                )}
              >
                <button
                  type="button"
                  className="flex min-w-0 items-center gap-1.5"
                  onClick={() => navigate(b.url)}
                  title={b.url}
                >
                  <UrlKindIcon url={b.url} className="h-3 w-3" />
                  <span className="truncate">{b.title}</span>
                </button>
                <button
                  type="button"
                  className="hidden h-3.5 w-3.5 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-destructive group-hover:inline-flex"
                  onClick={() => void removeBookmark({ id: b.id })}
                  aria-label={t('removeBookmark')}
                  title={t('removeBookmark')}
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {showEmulatorToolbar && (
        <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border bg-muted/30 px-3 text-xs">
          <Popover open={devicePopoverOpen} onOpenChange={setDevicePopoverOpen}>
            <PopoverTrigger
              className="flex h-6 items-center gap-1 rounded px-2 text-foreground hover:bg-accent"
              title={t('deviceTip')}
            >
              <span className="font-medium">{selectedDevice.name}</span>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-56 p-1">
              {DEVICE_PRESETS.map((d) => (
                <button
                  key={d.id}
                  className={cn(
                    'flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs hover:bg-accent',
                    d.id === deviceId && 'bg-accent/50 font-medium',
                  )}
                  onClick={() => handleSelectDevice(d.id)}
                >
                  <span>{d.name}</span>
                  <span className="text-muted-foreground">{d.width}×{d.height}</span>
                </button>
              ))}
            </PopoverContent>
          </Popover>

          <span className="font-mono text-muted-foreground">
            {deviceSize.width} × {deviceSize.height}
          </span>

          <button
            className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
            onClick={handleToggleOrientation}
            aria-label={t('rotate')}
            title={t('rotate')}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <div className="flex-1" />

          <Popover open={zoomPopoverOpen} onOpenChange={setZoomPopoverOpen}>
            <PopoverTrigger
              className="flex h-6 items-center gap-1 rounded px-2 text-foreground hover:bg-accent"
              title={t('zoomTip')}
            >
              <span>{formatZoomLabel(zoom, t('zoomFit'))}</span>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-32 p-1">
              {ZOOM_OPTIONS.map((z) => (
                <button
                  key={String(z)}
                  className={cn(
                    'flex w-full items-center rounded px-2 py-1.5 text-left text-xs hover:bg-accent',
                    z === zoom && 'bg-accent/50 font-medium',
                  )}
                  onClick={() => handleSelectZoom(z)}
                >
                  {formatZoomLabel(z, t('zoomFit'))}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
      )}

      {localError ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="flex max-w-md flex-col items-center gap-3 rounded-xl border border-border bg-card p-6 text-center shadow-sm">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">{t('localFileErrorTitle')}</p>
              <p className="text-xs text-muted-foreground">{localErrorMessage}</p>
              <p className="break-all font-mono text-[11px] text-muted-foreground/80">
                {localError.target}
              </p>
            </div>
            <button
              className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
              onClick={handleRefresh}
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>{t('retry')}</span>
            </button>
          </div>
        </div>
      ) : frameSrc ? (
        isElectron ? (
          <div
            ref={stageRef}
            className={cn(
              'relative min-h-0 flex-1 overflow-auto',
              mobileMode ? 'flex items-center justify-center bg-muted/20 p-4' : '',
            )}
          >
            <div
              ref={webviewContainerRef}
              className={cn(
                mobileMode && 'overflow-hidden rounded-sm bg-background shadow-lg ring-1 ring-border',
              )}
              style={
                mobileMode
                  ? {
                      width: deviceSize.width * effectiveScale,
                      height: deviceSize.height * effectiveScale,
                      flexShrink: 0,
                    }
                  : { width: '100%', height: '100%' }
              }
            />
          </div>
        ) : (
          <iframe
            key={isLocalProxyFrame ? 'local' : 'remote'}
            ref={iframeRef}
            className="min-h-0 flex-1 border-0"
            sandbox={
              isLocalProxyFrame
                ? 'allow-scripts allow-forms allow-popups allow-modals'
                : 'allow-same-origin allow-scripts allow-popups allow-forms allow-modals'
            }
            allow="clipboard-read; clipboard-write"
            title="Web Browser"
            onLoad={handleIframeLoad}
          />
        )
      ) : displayUrl ? (
        <div className="flex flex-1 items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <FileText className="h-10 w-10 animate-pulse opacity-30" />
            <span className="max-w-md truncate font-mono text-xs">{displayUrl}</span>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 justify-center overflow-y-auto p-6">
          <div className="my-auto flex w-full max-w-2xl flex-col gap-6">
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-secondary/70">
                <Globe className="h-6 w-6 text-accent-color" />
              </div>
              <p className="text-sm font-medium text-foreground">{t('emptyMessage')}</p>
              <p className="font-mono text-[11px] text-muted-foreground">{t('quickHint')}</p>
            </div>

            {bookmarks.length > 0 && (
              <section className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Star className="h-3.5 w-3.5 text-amber-400" />
                  <span>{t('bookmarks')}</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {bookmarks.map((b) => (
                    <div
                      key={b.id}
                      className="group relative flex items-center gap-2.5 rounded-lg border border-border bg-card p-2.5 transition-colors hover:border-ring hover:bg-accent/40"
                    >
                      <button
                        type="button"
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        onClick={() => navigate(b.url)}
                      >
                        <UrlKindIcon url={b.url} className="h-4 w-4" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-medium text-foreground">
                            {b.title}
                          </div>
                          <div className="truncate font-mono text-[10px] text-muted-foreground">
                            {formatDisplayAddress(b.url)}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-destructive group-hover:opacity-100"
                        onClick={() => void removeBookmark({ id: b.id })}
                        aria-label={t('removeBookmark')}
                        title={t('removeBookmark')}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {history.length > 0 && (
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <History className="h-3.5 w-3.5" />
                    <span>{t('recentHistory')}</span>
                  </div>
                  <button
                    type="button"
                    className="text-[11px] text-muted-foreground hover:text-destructive"
                    onClick={() => void clearHistory()}
                  >
                    {t('clearHistory')}
                  </button>
                </div>
                <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
                  {history.slice(0, 6).map((h) => (
                    <div
                      key={h.url}
                      className="group flex items-center gap-2 px-3 py-2 transition-colors hover:bg-accent/40"
                    >
                      <button
                        type="button"
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        onClick={() => navigate(h.url)}
                      >
                        <UrlKindIcon url={h.url} />
                        <span className="truncate text-xs font-medium text-foreground">
                          {h.title}
                        </span>
                        <span className="hidden truncate font-mono text-[10px] text-muted-foreground sm:inline">
                          {formatDisplayAddress(h.url)}
                        </span>
                        <span className="ml-auto shrink-0 text-[10px] tabular-nums text-muted-foreground">
                          {formatRelativeTime(h.visitedAt)}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
                        onClick={() => void removeHistoryItem(h.url)}
                        aria-label={t('removeHistoryItem')}
                        title={t('removeHistoryItem')}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WebBrowserPanel;
