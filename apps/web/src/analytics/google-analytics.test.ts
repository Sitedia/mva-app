/**
 * ANA-14: Google Analytics loads once, after the acceptance only, without Google signals nor advertising, and a
 * withdrawn consent disables it and erases its cookies.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

function fakeDocument(cookies: string) {
  const written: string[] = [];
  const appended: { src: string; async: boolean }[] = [];
  return {
    written,
    appended,
    document: {
      get cookie() {
        return cookies;
      },
      set cookie(value: string) {
        written.push(value);
      },
      createElement: () => ({ src: '', async: false }),
      head: {
        append: (script: { src: string; async: boolean }) => {
          appended.push(script);
        },
      },
    },
  };
}

describe('ANA-14: Google Analytics', () => {
  type Page = Record<string, unknown> & { dataLayer?: unknown[][] };
  let page: ReturnType<typeof fakeDocument>;

  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', 'G-TEST');
    page = fakeDocument('_ga=GA1.1.1; _ga_TEST=GS1.1; mva.consent=1');
    vi.stubGlobal('document', page.document);
    vi.stubGlobal('location', { hostname: 'ma-voiture-amenagee.fr' });
    const global = globalThis as unknown as Page;
    delete global.dataLayer;
    delete global['gtag'];
    delete global['ga-disable-G-TEST'];
  });

  it('loads its tag once on the acceptance, with the advertising denied and no Google signals', async () => {
    const { applyGoogleAnalytics } = await import('./google-analytics');
    applyGoogleAnalytics(true);
    applyGoogleAnalytics(true);
    expect(page.appended).toEqual([
      { src: 'https://www.googletagmanager.com/gtag/js?id=G-TEST', async: true },
    ]);
    const global = globalThis as unknown as Page;
    expect(global['ga-disable-G-TEST']).toBe(false);
    const calls = (global.dataLayer ?? []).map(call => [...call]);
    expect(calls[0]).toEqual([
      'consent',
      'default',
      {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      },
    ]);
    expect(calls).toContainEqual([
      'config',
      'G-TEST',
      {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_expires: 13 * 30 * 24 * 60 * 60,
      },
    ]);
  });

  it('never loads before the acceptance', async () => {
    const { applyGoogleAnalytics } = await import('./google-analytics');
    applyGoogleAnalytics(false);
    expect(page.appended).toEqual([]);
    expect(page.written).toEqual([]);
    expect((globalThis as unknown as Page)['ga-disable-G-TEST']).toBe(true);
  });

  it('stops at once when the consent is withdrawn, and erases its cookies only', async () => {
    const { applyGoogleAnalytics } = await import('./google-analytics');
    applyGoogleAnalytics(true);
    applyGoogleAnalytics(false);
    const global = globalThis as unknown as Page;
    expect(global['ga-disable-G-TEST']).toBe(true);
    expect((global.dataLayer ?? []).map(call => [...call]).at(-1)).toEqual([
      'consent',
      'update',
      { analytics_storage: 'denied' },
    ]);
    expect(page.written).toContain('_ga=; Max-Age=0; path=/; domain=.ma-voiture-amenagee.fr');
    expect(page.written).toContain('_ga_TEST=; Max-Age=0; path=/; domain=.ma-voiture-amenagee.fr');
    expect(page.written.some(cookie => cookie.startsWith('mva.consent'))).toBe(false);
  });

  it('does nothing without a measurement ID (DEV, the workstation)', async () => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', '');
    const { applyGoogleAnalytics } = await import('./google-analytics');
    applyGoogleAnalytics(true);
    expect(page.appended).toEqual([]);
  });
});
