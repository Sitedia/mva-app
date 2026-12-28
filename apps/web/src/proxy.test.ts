/**
 * SEO-04, DEC-282: permanent 301 redirect from non-canonical hosts and from non-root paths ending in `/`.
 */
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { proxy } from './proxy';

describe('proxy (SEO-04, DEC-282)', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('redirects non-root paths with a trailing slash using 301 while keeping query parameters', () => {
    vi.stubEnv('SITE_URL', 'https://ma-voiture-amenagee.fr');
    const request = new NextRequest('https://ma-voiture-amenagee.fr/qui-suis-je/?utm_source=test', {
      headers: { 'x-forwarded-host': 'ma-voiture-amenagee.fr' },
    });
    const response = proxy(request);
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://ma-voiture-amenagee.fr/qui-suis-je?utm_source=test',
    );
  });

  it('lets a phone on the local network open the site of the workstation, never in production, whose build sends it to localhost without a lasting redirection', () => {
    vi.stubEnv('SITE_URL', 'http://localhost:3000');
    const request = new NextRequest('http://192.168.1.15:3000/qui-suis-je', {
      headers: { host: '192.168.1.15:3000' },
    });
    expect(proxy(request).status).toBe(200);
    vi.stubEnv('NODE_ENV', 'production');
    expect(proxy(request).status).toBe(307);
    vi.stubEnv('SITE_URL', 'https://ma-voiture-amenagee.fr');
    expect(proxy(request).status).toBe(301);
  });

  it('leaves the root path `/` without redirect on the canonical host', () => {
    vi.stubEnv('SITE_URL', 'https://ma-voiture-amenagee.fr');
    const request = new NextRequest('https://ma-voiture-amenagee.fr/', {
      headers: { 'x-forwarded-host': 'ma-voiture-amenagee.fr' },
    });
    const response = proxy(request);
    expect(response.status).toBe(200);
    expect(response.headers.get('location')).toBeNull();
  });

  it('sends the home page to the home of the language of the cookie with 307 (TRANS-12)', () => {
    vi.stubEnv('SITE_URL', 'https://ma-voiture-amenagee.fr');
    const request = new NextRequest('https://ma-voiture-amenagee.fr/?cf=claude', {
      headers: { 'x-forwarded-host': 'ma-voiture-amenagee.fr', cookie: 'language=de' },
    });
    const response = proxy(request);
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('https://ma-voiture-amenagee.fr/de?cf=claude');
  });

  it('keeps the home page in French for the cookie `fr`, and any other page whatever the cookie (TRANS-12)', () => {
    vi.stubEnv('SITE_URL', 'https://ma-voiture-amenagee.fr');
    for (const url of [
      'https://ma-voiture-amenagee.fr/',
      'https://ma-voiture-amenagee.fr/qui-suis-je',
    ]) {
      const cookie = url.endsWith('/') ? 'language=fr' : 'language=en';
      const request = new NextRequest(url, {
        headers: { 'x-forwarded-host': 'ma-voiture-amenagee.fr', cookie },
      });
      expect(proxy(request).status).toBe(200);
    }
  });

  it('tells the page the language of its path in a request header (TRANS-08)', () => {
    vi.stubEnv('SITE_URL', 'https://ma-voiture-amenagee.fr');
    const host = 'ma-voiture-amenagee.fr';
    const english = proxy(
      new NextRequest('https://ma-voiture-amenagee.fr/en/about', {
        headers: { 'x-forwarded-host': host },
      }),
    );
    expect(english.headers.get('x-middleware-request-x-mva-language')).toBe('en');
    const french = proxy(
      new NextRequest('https://ma-voiture-amenagee.fr/road-trips', {
        headers: { 'x-forwarded-host': host, 'x-mva-language': 'de' },
      }),
    );
    expect(french.headers.get('x-middleware-request-x-mva-language')).toBe('fr');
  });
});

function answerTo(path: string, accept = 'text/html') {
  vi.stubEnv('SITE_URL', 'http://localhost:3000');
  const headers = { accept, 'x-markdown-via': 'address', host: 'localhost:3000' };
  return proxy(new NextRequest(`http://localhost:3000${path}`, { headers }));
}

const rewriteOf = (path: string, accept?: string) =>
  answerTo(path, accept).headers.get('x-middleware-rewrite');

describe('proxy (SEO-10)', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('reads the Markdown version at its address, and at the one of its page when it is asked for', () => {
    const route = 'http://localhost:3000/markdown/guides-pratiques/buee';
    expect(rewriteOf('/guides-pratiques/buee.md')).toBe(route);
    expect(rewriteOf('/guides-pratiques/buee', 'text/markdown, */*')).toBe(route);
    expect(rewriteOf('/guides-pratiques/buee')).toBeNull();
    expect(rewriteOf('/qui-suis-je', 'text/markdown')).toBeNull();
  });

  it('never lets a request name the way it came by', () => {
    const response = answerTo('/markdown/guides-pratiques/buee');
    expect(response.headers.get('x-middleware-rewrite')).toBeNull();
    expect(response.headers.get('x-middleware-override-headers')).toContain('accept');
    expect(response.headers.get('x-middleware-override-headers')).not.toContain('x-markdown-via');
  });
});
