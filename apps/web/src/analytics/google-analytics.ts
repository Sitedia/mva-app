/**
 * ANA-14 (DEC-335): Google Analytics 4, the property of the Firebase project linked to the Search Console and to Google
 * Ads. It runs only where PostHog runs in full, once the visitor accepted « Statistiques des visites »: never before the
 * choice, never anonymous, never on an excluded device nor under Global Privacy Control (`startPostHog` decides, and
 * calls `applyGoogleAnalytics`). Its tag, `gtag.js`, is loaded by this module (a script it creates, allowed by
 * `'strict-dynamic'`, SEC-28); the page views of the client navigation, the scrolls and the outbound clicks come from
 * the enhanced measurement of its web stream. No Google signals, no advertising: only `analytics_storage` is granted;
 * its cookies live 13 months at most. A withdrawn consent stops it at once and erases its cookies.
 */

const MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '';
// 13 months, the longest life that the CNIL accepts for a cookie of audience measure.
const COOKIE_LIFE_SECONDS = 13 * 30 * 24 * 60 * 60;

let isLoaded = false;

/** Turns Google Analytics on (the visitor accepted) or off (they withdrew, or the device must not be measured). */
export function applyGoogleAnalytics(isOn: boolean): void {
  if (!MEASUREMENT_ID || typeof document === 'undefined') return;
  type GoogleWindow = typeof globalThis & {
    dataLayer?: unknown[];
    gtag?: (...arguments_: unknown[]) => void;
    [disable: `ga-disable-${string}`]: boolean | undefined;
  };
  const page = globalThis as GoogleWindow;
  page[`ga-disable-${MEASUREMENT_ID}`] = !isOn;
  if (!isOn) {
    if (isLoaded) {
      page.gtag?.('consent', 'update', { analytics_storage: 'denied' });
      eraseCookies();
    }
    return;
  }
  if (isLoaded) {
    page.gtag?.('consent', 'update', { analytics_storage: 'granted' });
    return;
  }
  isLoaded = true;
  page.dataLayer ??= [];
  const queue = page.dataLayer;
  // gtag.js reads the `arguments` objects that this function pushes, the form its documentation gives.
  page.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    queue.push(arguments);
  };
  page.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  page.gtag('js', new Date());
  page.gtag('config', MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: COOKIE_LIFE_SECONDS,
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.append(script);
}

/** The cookies `_ga` and `_ga_<identifier>`, on the domain of the site and on its parent domain. */
function eraseCookies(): void {
  const names = document.cookie
    .split(';')
    .map(cookie => cookie.split('=', 1)[0]?.trim() ?? '')
    .filter(name => name === '_ga' || name.startsWith('_ga_'));
  const host = globalThis.location.hostname;
  const domains = ['', host, `.${host.replace(/^www\./, '')}`];
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
    }
  }
}
