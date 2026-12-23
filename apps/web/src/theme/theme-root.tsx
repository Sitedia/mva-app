'use client';
/**
 * The root of the styles of every page (DS-01, DEC-220): the cache of Emotion for the App Router, the theme, and its
 * base styles. The scheme chosen by the visitor (DS-03) is kept in the cookie `theme`, which the server reads to render
 * the page in it without a flash: MUI reads and writes its mode there instead of the local storage.
 */
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import type { ReactNode } from 'react';
import { theme } from './theme';
import { secureAttribute } from '@/settings/cookie-security';

export type Scheme = 'light' | 'dark';

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

// The cookie changes only by this page: nothing to listen to.
function unsubscribe(): void {}

/** The storage of the mode of MUI in the cookie `theme`; the color schemes themselves need no storage. */
function cookieStorage({ key }: { key: string }) {
  return {
    get(defaultValue: unknown): unknown {
      const isRead = key === 'theme' && typeof document !== 'undefined';
      const chosen = isRead
        ? /(?:^|;\s*)theme=(light|dark)(?:;|$)/.exec(document.cookie)?.[1]
        : undefined;
      return chosen ?? defaultValue;
    },
    set(value: unknown): void {
      if (key !== 'theme' || (value !== 'light' && value !== 'dark')) return;
      document.cookie = `theme=${value}; Max-Age=${ONE_YEAR_SECONDS}; Path=/; SameSite=Lax${secureAttribute()}`;
    },
    subscribe: () => unsubscribe,
  };
}

/** DEC-152: the first visit is light, whatever the system. */
export function ThemeRoot({ scheme, children }: { scheme: Scheme; children: ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <ThemeProvider
        theme={theme}
        defaultMode={scheme}
        modeStorageKey="theme"
        storageManager={cookieStorage}
        disableTransitionOnChange
      >
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
