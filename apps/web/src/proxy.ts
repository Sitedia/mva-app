/**
 * Runs before each page: refuses the visitors that DEV doesn't know (SEC-43), sends the other hosts of
 * the site to its canonical host (SEO-04), and sets the Content Security Policy with a nonce for each request (SEC-28). The script of the One Tap prompt of Google (ACC-10) is
 * added by a script of the site, so `'strict-dynamic'` lets it run. DEC-299: it tells the pages the language of the
 * path (TRANS-08), and sends the home page to the home of the language chosen by the visitor (TRANS-12).
 * SEO-10: it leads a request for the Markdown version of a page to its route.
 */
import { isForeignLanguage } from '@mva/shared';
import { NextResponse, type NextRequest } from 'next/server';
import { LANGUAGE_COOKIE, LANGUAGE_HEADER, languageOfPath } from '@/languages/languages';
import { tellPageRead } from '@/seo/crawler-files';
import {
  MARKDOWN_ROUTE,
  MARKDOWN_VIA_HEADER,
  markdownTargetOf,
  shouldAnswerMarkdown,
} from '@/seo/markdown-path';
import { withoutEnd } from '@/text/without-end';
import { relay } from './relay';
import { refuseStranger } from './visitors-filter';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

/** SEO-04: the workstation answers on its own address too, and a phone on the same network, outside production. */
function isLocalHost(host: string): boolean {
  return (
    LOCAL_HOSTS.has(host) ||
    (process.env['NODE_ENV'] !== 'production' && /^192\.168\.\d+\.\d+$/.test(host))
  );
}

export function proxy(request: NextRequest): NextResponse {
  const refused = refuseStranger(request);
  if (refused) return refused;

  const relayed = relay(request);
  if (relayed) return relayed;

  const canonical = canonicalRedirect(request);
  if (canonical) return canonical;

  const trimmed = trailingSlashRedirect(request);
  if (trimmed) return trimmed;

  const chosen = languageRedirect(request);
  if (chosen) return chosen;

  const markdown = markdownRewrite(request);
  if (markdown) return markdown;

  // ANA-15: the files of the robots, whose names have an extension, tell their own reads.
  if (!request.nextUrl.pathname.includes('.')) tellPageRead(request);

  const nonce = btoa(crypto.randomUUID());
  const policy = contentSecurityPolicy(nonce);
  const requestHeaders = new Headers(request.headers);
  // Next.js reads the nonce of its own scripts from this request header.
  requestHeaders.set('Content-Security-Policy', policy);
  requestHeaders.set('X-Nonce', nonce);
  // TRANS-08: set here, so that a header sent by the browser does not decide the language.
  requestHeaders.set(LANGUAGE_HEADER, languageOfPath(request.nextUrl.pathname));
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', policy);
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return response;
}

/**
 * SEO-10, DEC-376: the Markdown version of a page, at its address followed by `.md`, or at its own address for a request
 * that asks for `text/markdown` before HTML: both read the same route, which no other request reaches.
 */
function markdownRewrite(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl;
  const isAddress = pathname.endsWith('.md');
  const path = isAddress ? pathname.slice(0, -'.md'.length) : pathname;
  const isAsked = isAddress || shouldAnswerMarkdown(request.headers.get('accept'));
  const headers = new Headers(request.headers);
  headers.delete(MARKDOWN_VIA_HEADER);
  if (!isAsked || !markdownTargetOf(path)) {
    return pathname.startsWith(`${MARKDOWN_ROUTE}/`)
      ? NextResponse.next({ request: { headers } })
      : null;
  }
  headers.set(MARKDOWN_VIA_HEADER, isAddress ? 'address' : 'accept');
  const target = new URL(`${MARKDOWN_ROUTE}${path}${request.nextUrl.search}`, request.url);
  return NextResponse.rewrite(target, { request: { headers } });
}

// SEO-04: www and the domain of App Hosting answer a permanent redirection to the same path on SITE_URL.
function canonicalRedirect(request: NextRequest): NextResponse | null {
  const siteUrl = process.env['SITE_URL'];
  // App Hosting forwards the request to the server under another host: the public one is X-Forwarded-Host.
  const forwarded = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '';
  const host = forwarded.split(',', 1)[0]?.trim().split(':', 1)[0] ?? '';
  if (!siteUrl || isLocalHost(host)) return null;
  const canonical = new URL(siteUrl);
  if (host === canonical.hostname) return null;
  const target = new URL(request.nextUrl.pathname + request.nextUrl.search, canonical);
  // A browser keeps a 301 for good: a phone sent once to `localhost` would never reach the workstation again.
  return NextResponse.redirect(target, isLocalHost(canonical.hostname) ? 307 : 301);
}

// SEO-04, DEC-282: skipTrailingSlashRedirect is enabled for PostHog (/relais/), which `relay` answers first;
// every other non-root path drops its trailing slash with a permanent 301 so no page is duplicated at /path and /path/.
function trailingSlashRedirect(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  if (pathname.length <= 1 || !pathname.endsWith('/')) return null;
  const clean = withoutEnd(pathname, /\//) || '/';
  const target = new URL(`${clean}${search}`, request.url);
  return NextResponse.redirect(target, 301);
}

// TRANS-12, DEC-299: only the home page follows the language chosen in the selector; no other page, and never the
// language of the browser, is redirected. 307, since the choice can change.
function languageRedirect(request: NextRequest): NextResponse | null {
  if (request.nextUrl.pathname !== '/') return null;
  const chosen = request.cookies.get(LANGUAGE_COOKIE)?.value;
  if (!isForeignLanguage(chosen)) return null;
  const target = new URL(`/${chosen}${request.nextUrl.search}`, request.url);
  return NextResponse.redirect(target, 307);
}

// ACC-10: the One Tap prompt of Google draws its frame and its style, and calls its server, from this path.
const GOOGLE_IDENTITY = 'https://accounts.google.com/gsi/';

// SEC-28: the scripts of the site only; the measure of the audience posts to the site itself (ANA-01), and the
// recorder of PostHog comes from the relay and runs a worker from blob: (ANA-09). ANA-14: Google Analytics, loaded
// after the consent by a script of the site ('strict-dynamic'), sends its hits to its own domains.
const GOOGLE_ANALYTICS =
  'https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com';
// ADS-04: the script of AdSense, its ads paused, reads the settings of the account there.
const ADSENSE = 'https://pagead2.googlesyndication.com';
function contentSecurityPolicy(nonce: string): string {
  const isDevelopment = process.env.NODE_ENV === 'development';
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDevelopment ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'unsafe-inline' ${GOOGLE_IDENTITY}`,
    `img-src 'self' data: blob: ${GOOGLE_ANALYTICS}`,
    "font-src 'self'",
    `connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com ${GOOGLE_IDENTITY} ${GOOGLE_ANALYTICS} ${ADSENSE}`,
    "worker-src 'self' blob:",
    // The sign-in of the workstation runs the handler of Firebase on its own domain (ACC-06).
    `frame-src 'self' ${GOOGLE_IDENTITY} https://www.youtube-nocookie.com${isDevelopment ? ' https://*.firebaseapp.com' : ''}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

export const config = {
  matcher: [
    // SEC-43: no condition on a header, which a caller would write to skip the filter of the visitors.
    '/((?!_next/static|_next/image|images/|sw\\.js|manifest\\.webmanifest|icon|apple-icon).*)',
    // SEC-37: a relayed request always goes through `relay`, whatever its headers.
    '/relais/:path*',
    '/__/:path*',
  ],
};
