import "@/styles/globals.css";
import "@/styles/pretendard.css";
import "@xterm/xterm/css/xterm.css";
import "@git-diff-view/react/styles/diff-view.css";
import type { ReactElement, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import type { NextPage } from "next";
import type { AppProps } from "next/app";
import Head from "next/head";
import { useRouter } from "next/router";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider, useTheme } from "next-themes";
import { Toaster } from "sonner";
import AppErrorBoundary from "@/components/layout/app-error-boundary";
import TrustedCommandApprovalDialog from "@/components/layout/trusted-command-approval-dialog";
import useTerminalTheme from "@/hooks/use-terminal-theme";
import useAgentStatus from "@/hooks/use-agent-status";
import useNativeNotification from "@/hooks/use-native-notification";
import useToastNotification from "@/hooks/use-toast-notification";
import useWebPush from "@/hooks/use-web-push";
import useIsMobile from "@/hooks/use-is-mobile";
import useWorkspaceStore from "@/hooks/use-workspace-store";
import useConfigStore from "@/hooks/use-config-store";
import { setMessages } from "@/lib/i18n";
import { MESSAGE_NAMESPACES } from "@/lib/message-namespaces";

dayjs.extend(relativeTime);

const DAYJS_LOCALE_LOADERS: Record<string, () => Promise<unknown>> = {
  ko: () => import("dayjs/locale/ko"),
  ja: () => import("dayjs/locale/ja"),
  "zh-CN": () => import("dayjs/locale/zh-cn"),
  es: () => import("dayjs/locale/es"),
  de: () => import("dayjs/locale/de"),
  fr: () => import("dayjs/locale/fr"),
  "pt-BR": () => import("dayjs/locale/pt-br"),
  "zh-TW": () => import("dayjs/locale/zh-tw"),
  ru: () => import("dayjs/locale/ru"),
  tr: () => import("dayjs/locale/tr"),
};

const DAYJS_LOCALE_MAP: Record<string, string> = {
  "zh-CN": "zh-cn",
  "pt-BR": "pt-br",
  "zh-TW": "zh-tw",
};

const PRE_AUTH_OR_ERROR_ROUTES = new Set(["/login", "/reset", "/tools-required", "/404", "/500", "/_error"]);
const EMPTY_MESSAGES: Record<string, Record<string, unknown>> = {};

export type TNextPageWithLayout<P = object, IP = P> = NextPage<P, IP> & {
  getLayout?: (page: ReactElement) => ReactNode;
};

type TAppPropsWithLayout = AppProps & {
  Component: TNextPageWithLayout;
};

const TerminalThemeSync = () => {
  const { theme } = useTerminalTheme();

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--terminal-bg', theme.colors.background);
    root.style.setProperty('--terminal-fg', theme.colors.foreground);
  }, [theme]);

  return null;
};

const FONT_SIZE_ROOT: Record<string, string> = {
  normal: '',
  large: '18px',
  'x-large': '20px',
};

const FontSizeSync = () => {
  const fontSize = useConfigStore((s) => s.fontSize);

  useEffect(() => {
    const root = document.documentElement;
    const value = FONT_SIZE_ROOT[fontSize] ?? '';
    root.style.fontSize = value;
  }, [fontSize]);

  return null;
};

const CustomCSSSync = () => {
  const customCSS = useConfigStore((s) => s.customCSS);

  useEffect(() => {
    const id = 'purplemux-custom-css';
    let el = document.getElementById(id) as HTMLStyleElement | null;
    if (!customCSS) {
      el?.remove();
      return;
    }
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = customCSS;
  }, [customCSS]);

  return null;
};

const UiThemePresetSync = () => {
  const uiThemePreset = useConfigStore((s) => s.uiThemePreset);

  useEffect(() => {
    const root = document.documentElement;
    if (!uiThemePreset || uiThemePreset === 'bay') {
      delete root.dataset.uiTheme;
    } else {
      root.dataset.uiTheme = uiThemePreset;
    }
  }, [uiThemePreset]);

  return null;
};

const AgentStatusProvider = () => {
  useAgentStatus();
  useNativeNotification();
  useToastNotification();
  useWebPush();
  return null;
};

const MOBILE_TOAST_OFFSET = {
  top: 'calc(env(safe-area-inset-top) + 56px)',
  bottom: 'calc(env(safe-area-inset-bottom) + 16px)',
  left: 16,
  right: 16,
};

const DESKTOP_TOAST_OFFSET = {
  top: 56,
  bottom: 24,
  left: 24,
  right: 24,
};

const ThemedToaster = () => {
  const { resolvedTheme } = useTheme();
  const isMobile = useIsMobile();
  const positionDesktop = useConfigStore((s) => s.toastPositionDesktop);
  const positionMobile = useConfigStore((s) => s.toastPositionMobile);
  const position = isMobile ? positionMobile : positionDesktop;
  return (
    <Toaster
      position={position}
      theme={resolvedTheme as 'light' | 'dark'}
      offset={isMobile ? MOBILE_TOAST_OFFSET : DESKTOP_TOAST_OFFSET}
      mobileOffset={MOBILE_TOAST_OFFSET}
      closeButton
    />
  );
};

const ElectronTitlebar = ({ isElectron }: { isElectron: boolean }) => {
  if (!isElectron) return null;
  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-titlebar" style={{ WebkitAppRegion: 'drag' } as React.CSSProperties} />
  );
};

export default function App({ Component, pageProps }: TAppPropsWithLayout) {
  const router = useRouter();
  const storeHydrated = useRef(false);
  if (!storeHydrated.current && pageProps.initialWorkspace) {
    storeHydrated.current = true;
    useWorkspaceStore.getState().hydrate(pageProps.initialWorkspace);
    useConfigStore.getState().hydrate(pageProps.initialConfig);
  }

  const locale = useConfigStore((s) => s.locale);
  const [messages, setMessagesState] = useState<Record<string, Record<string, unknown>> | null>(
    pageProps.messages ?? null,
  );
  const loadedLocaleRef = useRef<string | null>(pageProps.messages ? locale : null);

  useEffect(() => {
    if (pageProps.messages) {
      setMessages({ [locale]: pageProps.messages });
    }
  }, [pageProps.messages, locale]);

  useEffect(() => {
    if (loadedLocaleRef.current === locale && messages) return;
    let cancelled = false;
    Promise.all(MESSAGE_NAMESPACES.map((ns) => import(`../../messages/${locale}/${ns}.json`))).then((modules) => {
      if (cancelled) return;
      const msgs = Object.fromEntries(MESSAGE_NAMESPACES.map((ns, i) => [ns, modules[i].default]));
      loadedLocaleRef.current = locale;
      setMessagesState(msgs);
      setMessages({ [locale]: msgs });
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [locale, messages]);

  useEffect(() => {
    document.documentElement.lang = locale;
    const loader = DAYJS_LOCALE_LOADERS[locale];
    if (!loader) {
      dayjs.locale("en");
      return;
    }
    let cancelled = false;
    loader().then(() => {
      if (!cancelled) dayjs.locale(DAYJS_LOCALE_MAP[locale] ?? locale);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [locale]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    navigator.serviceWorker.register('/sw.js').then((reg) => {
      if (cancelled) return;

      const check = () => {
        if (!document.hidden) reg.update().catch(() => { /* ignore */ });
      };
      document.addEventListener('visibilitychange', check);
      const timer = setInterval(check, 60 * 60 * 1000);

      cleanup = () => {
        document.removeEventListener('visibilitychange', check);
        clearInterval(timer);
      };
    }).catch(() => { /* ignore */ });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  const getLayout = Component.getLayout ?? ((page) => page);
  const showAgentStatus = !PRE_AUTH_OR_ERROR_ROUTES.has(router.pathname);

  return (
    <NextIntlClientProvider locale={locale} timeZone={Intl.DateTimeFormat().resolvedOptions().timeZone} messages={messages ?? EMPTY_MESSAGES}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        </Head>
        <main className="font-sans antialiased">
          <ElectronTitlebar isElectron={!!pageProps.isElectron} />
          <AppErrorBoundary fullPage>
            {getLayout(<Component {...pageProps} />)}
          </AppErrorBoundary>
          <TerminalThemeSync />
          <FontSizeSync />
          <UiThemePresetSync />
          <CustomCSSSync />
          {showAgentStatus && <AgentStatusProvider />}
          {showAgentStatus && <TrustedCommandApprovalDialog />}
          <ThemedToaster />
        </main>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
