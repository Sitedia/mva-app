/**
 * The frame of every page: the fonts, the scheme chosen by the visitor (DS-03), the bar, the footer, and the
 * measure of the audience (ANA-01), and the cookie dialog (ANA-08). DEC-299: in the language of the page, which the
 * proxy reads from its path (TRANS-08). DEC-321: the banners of the announcements under the bar, rendered here.
 */
// The tokens and base styles first, so that the CSS Modules of the components come after them.
import './theme.css';
import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Source_Serif_4 } from 'next/font/google';
import { cookies, headers } from 'next/headers';
import { Suspense, ViewTransition, type ReactNode } from 'react';
import { readNavigation } from '@/backend/navigation';
// DEC-280: the client components of the answers of Léo, which his window shows on every page (DEC-333).
import '@/components/chat/answer-client-components';
import { SignedInNotice } from '@/components/account/signed-in-notice';
import { GearListWindow } from '@/components/gear-list/gear-list-window';
import { LeoProvider } from '@/components/chat/leo-provider';
import { KnowledgeSizeProvider } from '@/components/chat/knowledge-size';
import { Announcements } from '@/components/layout/announcements';
import { SiteBar } from '@/components/layout/site-bar';
import { SiteFooter } from '@/components/layout/site-footer';
import { NavigationProgress } from '@/components/layout/navigation-progress';
import { ServiceWorker } from '@/components/pwa/service-worker';
import { ScreenWidth } from '@/components/layout/screen-width';
import { ANNOUNCEMENTS_COOKIE } from '@/announcements/announcements';
import { CONSENT_KEY, consentOfCookie } from '@/analytics/consent';
import { ConsentDialog } from '@/components/analytics/consent-dialog';
import { LanguageBoundary } from '@/components/layout/language-boundary';
import { Measure } from '@/components/measure/measure';
import { MessagesProvider } from '@/messages/messages-provider';
import { requestLanguage, requestMessages } from '@/messages/request';
import { appName } from '@/pwa/app-name';
import { siteOpenGraph } from '@/seo/open-graph';
import { readSettings } from '@/settings/settings';
import { ThemeRoot } from '@/theme/theme-root';

// DS-05: the characters outside Latin 1 (Polish) come in their own files, which the browser loads when it needs them.
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const serif = Source_Serif_4({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-serif',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const messages = await requestMessages();
  const { siteUrl } = readSettings();
  const installedName = appName(siteUrl);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: messages.site.homeTitle, template: messages.site.titleTemplate },
    description: messages.site.description,
    applicationName: installedName.name,
    // DEC-271: the image to share of a page that has none of its own.
    openGraph: {
      ...siteOpenGraph(messages.site),
      images: [...siteOpenGraph(messages.site).images],
    },
    twitter: { card: 'summary_large_image' },
    // DEC-400: a search engine may show the images of the site in large; a page that says its own robots replaces it.
    robots: { 'max-image-preview': 'large' },
    // A phone must not turn the numbers and the dates of a page into links.
    formatDetection: { telephone: false, date: false, address: false, email: false },
    appleWebApp: { capable: true, title: installedName.shortName, statusBarStyle: 'default' },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // DEC-333: the keyboard of a phone shrinks the page, so that the field of Léo stays above it.
  interactiveWidget: 'resizes-content',
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const store = await cookies();
  // DS-03, DEC-152: the scheme chosen by the visitor, light before any choice.
  const scheme = store.get('theme')?.value === 'dark' ? 'dark' : 'light';
  const isSignedIn = store.has('__session');
  // DEC-308: the cookie dialog is in the HTML when the request carries no choice, under no Global Privacy Control
  // (`Sec-GPC`), and from no device of the administrator (ANA-06).
  const requestHeaders = await headers();
  const hasPrivacySignal = requestHeaders.get('sec-gpc') === '1';
  const isConsentAsked =
    consentOfCookie(store.get(CONSENT_KEY)?.value) === null &&
    !hasPrivacySignal &&
    store.get('administrateur')?.value !== '1';
  // DEC-237: the size of the knowledge, for the notice under every answer (read once, cached like the navigation).
  const { knowledge } = await readNavigation();
  const language = await requestLanguage();
  return (
    <html
      lang={language}
      className={`${sans.variable} ${serif.variable}`}
      data-theme={scheme}
      suppressHydrationWarning
    >
      <body>
        <ThemeRoot scheme={scheme}>
          <MessagesProvider language={language}>
            <KnowledgeSizeProvider size={knowledge}>
              {/* NAV-04: the bar of a page that loads; it reads the URL, so it waits for it in its own boundary. */}
              <Suspense fallback={null}>
                <NavigationProgress />
              </Suspense>
              <SiteBar signedIn={isSignedIn} />
              <Announcements
                language={language}
                closedCookie={store.get(ANNOUNCEMENTS_COOKIE)?.value}
              />
              <LanguageBoundary language={language} />
              {/* DS-06: the content of the page fades and rises at each navigation. It is held in a block of the full width, so
            that a page of the full width and a page in the column have snapshots of the same
            width, and the old one never zooms into the new one. */}
              <LeoProvider>
                <ViewTransition>
                  <div className="page-frame">{children}</div>
                </ViewTransition>
              </LeoProvider>
              <GearListWindow />
              <SiteFooter />
              <SignedInNotice />
              <ServiceWorker />
              <ScreenWidth />
              <Measure />
              <ConsentDialog isOpenAtFirst={isConsentAsked} />
            </KnowledgeSizeProvider>
          </MessagesProvider>
        </ThemeRoot>
      </body>
    </html>
  );
}
