/** ADS-04, DEC-453: the script of AdSense, paused, with the nonce of the page; nothing without the account. */
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdsenseScript } from './adsense-script';

describe('AdsenseScript (ADS-04)', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('pauses the requests of ads before the script, both with the nonce', () => {
    vi.stubEnv('NEXT_PUBLIC_ADSENSE_CLIENT', 'ca-pub-1');
    const html = renderToStaticMarkup(
      <html lang="fr">
        <head>
          <AdsenseScript nonce="n1" />
        </head>
      </html>,
    );
    expect(html).toContain('pauseAdRequests=1');
    expect(html).toContain('adsbygoogle.js?client=ca-pub-1');
    expect(html.match(/nonce="n1"/g)).toHaveLength(2);
  });

  it('is absent without the account', () => {
    vi.stubEnv('NEXT_PUBLIC_ADSENSE_CLIENT', '');
    expect(renderToStaticMarkup(<AdsenseScript nonce="n1" />)).toBe('');
  });
});
