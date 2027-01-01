/**
 * The configuration of Next.js: the headers of the service worker (PWA-02), the images of the site, their widths and
 * their quality (IMG-01, IMG-05, IMG-07), the old paths of the guides, of the Duster space, and of the showroom of
 * Dacia (LIST-06, DEC-186), the pages and the articles withdrawn by DEC-242, and the short addresses of the QR codes
 * (ANA-07). The relays to other hosts are in `src/relay.ts`.
 */
import type { NextConfig } from 'next';
import { RETURNED_PRODUCTS, WITHDRAWN_ARTICLES } from './src/redirects-2026-11-24';
import { gearDestination } from './src/product-sheets';
import { FORMER_GUIDES } from './src/redirects-2026-12-14';
import { RENAMED_GUIDES, RENAMED_TRANSLATIONS } from './src/redirects-renamed-guides';
import { SEARCH_CONSOLE_REDIRECTS } from './src/redirects-2026-12-09';
import { NOT_FOUND_REDIRECTS } from './src/redirects-2026-12-26';

// App Hosting gives the configuration of the Firebase web app at build time; the workstation sets it itself.
const firebaseConfig =
  process.env['NEXT_PUBLIC_FIREBASE_CONFIG'] ?? process.env['FIREBASE_WEBAPP_CONFIG'] ?? '{}';

// IMG-05: an image of the full width is encoded at 60, a thumbnail at 50 (`THUMBNAIL_QUALITY`); a component that asks
// for another quality gets the nearest.
const IMAGE_QUALITIES = [50, 60];

// DEC-242, DEC-282: former /articles/ and /retours-experience/ URLs of withdrawn guides and product sheets go directly
// to their final destination in one 301 hop (and /guides-pratiques/<product> catches any intermediate URL already
// followed through the old /articles/:code 308 rule, such as booster-batterie-compresseur).
const FORMER_ARTICLE_PREFIXES = ['/articles/', '/retours-experience/'];
// DEC-291: a renamed guide follows the same rules as a withdrawn one.
// DEC-332: so do the guides of the former versions of the site, which no list knew.
const MOVED_ARTICLES = [...WITHDRAWN_ARTICLES, ...RENAMED_GUIDES, ...FORMER_GUIDES];
const DIRECT_WITHDRAWN_ARTICLES = MOVED_ARTICLES.flatMap(rule => {
  if (rule.source.startsWith('/guides-pratiques/')) {
    const slug = rule.source.slice('/guides-pratiques/'.length);
    return FORMER_ARTICLE_PREFIXES.map(prefix => ({
      source: `${prefix}${slug}`,
      destination: rule.destination,
    }));
  }
  if (rule.source.startsWith('/tests-materiel/')) {
    const slug = rule.source.slice('/tests-materiel/'.length);
    return [...FORMER_ARTICLE_PREFIXES, '/guides-pratiques/'].map(prefix => ({
      source: `${prefix}${slug}`,
      destination: rule.destination,
    }));
  }
  return [];
});

// DEC-339, DEC-448: the former addresses of a product sheet; `gearDestination` leads them to the sheet of its need.
const RETURNED_PRODUCT_ADDRESSES = RETURNED_PRODUCTS.flatMap(code =>
  [...FORMER_ARTICLE_PREFIXES, '/guides-pratiques/'].map(prefix => ({
    source: `${prefix}${code}`,
    destination: `/tests-materiel/${code}`,
  })),
);

// DEC-242: the pages withdrawn, with the code 301 that the author asked for (the older rules answer 308).
const WITHDRAWN_PAGES = [
  { source: '/guides-pratiques', destination: '/fiches-pratiques' },
  // DEC-309: the addresses still shown by the Search Console, before the generic rule of /actualites/:code.
  ...SEARCH_CONSOLE_REDIRECTS,
  // DEC-405: before the generic rule of /base-de-connaissances/:code.
  ...NOT_FOUND_REDIRECTS,
  ...RENAMED_TRANSLATIONS,
  { source: '/actualites', destination: '/' },
  { source: '/actualites/:code', destination: '/' },
  ...DIRECT_WITHDRAWN_ARTICLES,
  ...RETURNED_PRODUCT_ADDRESSES,
  ...MOVED_ARTICLES,
  // DEC-282: former /base-de-connaissances URLs discovered in Search Console redirect permanently to /savoir.
  { source: '/base-de-connaissances', destination: '/savoir' },
  { source: '/base-de-connaissances/:code', destination: '/savoir/:code' },
  { source: '/galeries/:code', destination: '/road-trips' },
  { source: '/photos', destination: '/road-trips' },
  // DEC-269: the testimonies live on in the documents of the base documentaire.
  { source: '/temoignages', destination: '/savoir' },
  // CAR-02, DEC-412: the case studies are in the sheets of their cars, where `/etudes-de-cas/<code>` leads.
  { source: '/etudes-de-cas', destination: '/vehicules' },
  { source: '/etudes-de-cas/page/:page', destination: '/vehicules' },
  { source: '/temoignages/:code', destination: '/savoir' },
  {
    source: '/activites-de-plein-air',
    destination: '/guides-pratiques/preparer-road-trip',
  },
];

const PORTRAIT_HEADERS = [{ key: 'X-Robots-Tag', value: 'noindex' }];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The dev server, seen from a phone of the local network: its hot reload is allowed from there (development only).
  allowedDevOrigins: ['192.168.*.*'],
  poweredByHeader: false,
  // Render metadata in <head> for every user agent (including crawlers such as Bing Site Scan) instead of streaming it
  // into <body>.
  htmlLimitedBots: /.*/,
  // ANA-09: PostHog sends its own paths with a trailing slash.
  skipTrailingSlashRedirect: true,
  // PAGE-09, DEC-368: the cache of Next.js stays in memory (50 MB at most). On Cloud Run the disk is memory too, and
  // Next.js never deletes the files of its cache: they filled the instances until they were stopped.
  experimental: { isrFlushToDisk: false },
  env: { NEXT_PUBLIC_FIREBASE_CONFIG: firebaseConfig },
  images: {
    // The images of the articles come from the route /images/ of the site itself. SEC-38: without a query, which would
    // make the optimizer encode the same image again for each value.
    localPatterns: [{ pathname: '/images/**', search: '' }, { pathname: '/_next/static/media/**' }],
    // IMG-08: WebP only (AVIF took twice the processor time to encode). Only the static images of the site still go
    // through the optimizer: the images of the media bucket are read in their variants, resized by the corpus.
    formats: ['image/webp'],
    qualities: IMAGE_QUALITIES,
    // IMG-07: few widths, those that the pages show, so that the CDN serves the same few files to every visitor: the
    // thumbnails, then the full width. The same as MEDIA_WIDTHS of @mva/shared, the widths of the variants (IMG-08).
    imageSizes: [256, 384],
    deviceSizes: [640, 828, 1200, 1920],
  },
  async redirects() {
    // LIST-06, DEC-282: direct 301 rules for withdrawn guides come before the generic :code rules so former
    // /articles/<code> and /retours-experience/<code> URLs land on their final page in a single hop.
    return [
      // DEC-242: the site centred on its guides, its vehicles, and its road trips. The list of the guides moved to
      // `/fiches-pratiques` (DEC-436; the guides keep their address); the news, the galleries and the photos, the testimonies, and the
      // page of the outdoor activities left the site; each article withdrawn leads to its new page. Every address is
      // exact: the former pages under /tests-materiel/ redirect themselves (DEC-448).
      ...WITHDRAWN_PAGES.map(({ source, destination }) => ({
        source,
        // DEC-448: a rule to a former page of the gear goes to its final page in one hop.
        destination: gearDestination(destination),
        statusCode: 301 as const,
      })),
      { source: '/articles', destination: '/fiches-pratiques', permanent: true },
      { source: '/articles/:code', destination: '/guides-pratiques/:code', permanent: true },
      { source: '/retours-experience', destination: '/fiches-pratiques', permanent: true },
      {
        source: '/retours-experience/:code',
        destination: '/guides-pratiques/:code',
        permanent: true,
      },
      // DEC-206, DEC-448: the Duster space and the showroom of the Duster 3 are in the page of the gear.
      { source: '/espace-duster', destination: '/tests-materiel', permanent: true },
      {
        source: '/tests-materiel/dacia-duster-3',
        destination: '/tests-materiel',
        permanent: true,
      },
      // DEC-292: the page of an answer left the site; a saved address opens a conversation with Léo.
      { source: '/reponse/:path*', destination: '/creer-mon-amenagement', permanent: true },
      // DEC-190: the page « À propos » became « Qui suis-je ? ».
      { source: '/a-propos', destination: '/qui-suis-je', permanent: true },
      // ANA-07, DEC-201: the short address of a QR code, in capitals so that the code is alphanumeric and small
      // (HTTPS://MA-VOITURE-AMENAGEE.FR/Q/C1), leads to the home page with the code of its campaign.
      ...['/q', '/Q'].map(prefix => ({
        source: `${prefix}/:code([A-Za-z0-9]{1,8})`,
        destination: '/?cf=:code',
        permanent: false,
      })),
    ];
  },
  async rewrites() {
    return [
      // Browsers ask for /favicon.ico by themselves: the icon drawn from the logo answers (SITE-02).
      { source: '/favicon.ico', destination: '/icon/tab' },
    ];
  },
  async headers() {
    return [
      {
        // PWA-02: a new service worker replaces the old one at the next visit.
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
        ],
      },
      // IMG-09, DEC-442: the photo of the author stays out of Google Images, at its own address and at each of those of
      // the optimizer. Never refused in robots.txt too: a crawler must fetch the file to read this header.
      {
        source: '/_next/static/media/:file(author-portrait\\..*)',
        headers: PORTRAIT_HEADERS,
      },
      {
        source: '/_next/image',
        has: [{ type: 'query', key: 'url', value: '.*/author-portrait\\..*' }],
        headers: PORTRAIT_HEADERS,
      },
    ];
  },
};

export default nextConfig;
