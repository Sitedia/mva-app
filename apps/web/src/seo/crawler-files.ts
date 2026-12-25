/**
 * The reads of the robots (SEO-07, SEO-10, ANA-15, DEC-361, DEC-401): on production, each page and each file for the
 * robots that a known robot reads is told to PostHog as `crawler_read`: what was read, its path, and the name of the
 * robot; never its user agent, its address, or a person. A page that the CDN serves from its cache never reaches the
 * site, and is not counted.
 * The files (`robots.txt`, the sitemaps, `llms.txt`, and the Markdown versions of the pages) answer with
 * `Cache-Control: no-store`, so that every read reaches the site.
 */
import { wholeAddressOf } from '@/backend/visitor-address';
import { PRODUCTION_URL, readSettings } from '@/settings/settings';
import { crawlerOfAddress } from './crawler-addresses';

export type CrawlerFile = 'robots' | 'sitemap' | 'llms' | 'markdown';

/** SEO-10: how a Markdown version was asked for: at its own address, or by `Accept` at the one of its page. */
export type MarkdownVia = 'address' | 'accept';

export type CrawlerRead = {
  file: CrawlerFile | 'page';
  path: string;
  crawler: string;
  via?: MarkdownVia;
};

/** The crawlers known by the name in their user agent; a name that holds another one comes before it. */
const CRAWLERS = [
  'Google-InspectionTool',
  'GoogleOther',
  'Storebot-Google',
  'AdsBot-Google',
  'Googlebot',
  'bingbot',
  'Applebot',
  'DuckAssistBot',
  'DuckDuckBot',
  'YandexBot',
  'Qwantbot',
  'Baiduspider',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'Perplexity-User',
  'PerplexityBot',
  'MistralAI-User',
  'Amazonbot',
  'meta-externalagent',
  'Bytespider',
  'CCBot',
  'AhrefsBot',
  'SemrushBot',
  'MJ12bot',
  'DotBot',
  'PetalBot',
];

const POSTHOG_CAPTURE = 'https://eu.i.posthog.com/i/v0/e/';

/** A crawler never waits more than this for PostHog. */
const POSTHOG_TIMEOUT_MS = 1000;

/** The name of the robot of a user agent, for the few that reach the site with their own; null for any other. */
export function crawlerOf(userAgent: string | null): string | null {
  const text = (userAgent ?? '').toLowerCase();
  return CRAWLERS.find(name => text.includes(name.toLowerCase())) ?? null;
}

/**
 * The read to tell PostHog, or null: outside production, without the key, in a test of an agent (ANA-12), or for
 * anyone but a known robot: a reader is never told.
 */
export function crawlerReadOf(
  request: Request,
  file: CrawlerRead['file'],
  key: string,
  siteUrl: string,
): CrawlerRead | null {
  if (!key || siteUrl !== PRODUCTION_URL) return null;
  const url = new URL(request.url);
  if (url.searchParams.get('cf') === 'claude') return null;
  const crawler =
    crawlerOf(request.headers.get('user-agent')) ??
    crawlerOfAddress(wholeAddressOf(request.headers));
  return crawler ? { file, path: url.pathname, crawler } : null;
}

/**
 * A page that a robot reads, told while the page is made: the answer never waits for it. On Cloud Run the processor
 * stops once the answer is sent, so a page answered faster than PostHog may be missing.
 */
export function tellPageRead(request: Request): void {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? '';
  if (!key || request.method !== 'GET') return;
  const read = crawlerReadOf(request, 'page', key, process.env['SITE_URL'] ?? '');
  if (read) void sendToPostHog(read, key);
}

/**
 * The answer of a file of the crawlers, never cached, once its read is told to PostHog (or a second has passed): a file
 * is answered too fast for its read to leave at the same time (2026-12-20).
 */
export async function crawlerFileResponse(
  request: Request,
  file: CrawlerFile,
  body: string,
  contentType: string,
  markdown?: { path: string; via: MarkdownVia; headers: Record<string, string> },
): Promise<Response> {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? '';
  const read = crawlerReadOf(request, file, key, readSettings().siteUrl);
  // SEO-10: the address asked for, not the one of the route that the proxy rewrote it to.
  const told = read && markdown ? { ...read, path: markdown.path, via: markdown.via } : read;
  if (told) await sendToPostHog(told, key);
  return new Response(body, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
      ...markdown?.headers,
    },
  });
}

async function sendToPostHog(read: CrawlerRead, key: string): Promise<void> {
  try {
    const response = await fetch(POSTHOG_CAPTURE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(POSTHOG_TIMEOUT_MS),
      body: JSON.stringify({
        api_key: key,
        event: 'crawler_read',
        distinct_id: `crawler:${read.crawler}`,
        // No person, and no place: the address PostHog would see is the one of the site.
        properties: { ...read, $process_person_profile: false, $geoip_disable: true },
      }),
    });
    if (!response.ok) console.error(`PostHog refused the read of a robot (${response.status}).`);
  } catch (error) {
    console.error('The read of a robot could not be told to PostHog.', error);
  }
}
