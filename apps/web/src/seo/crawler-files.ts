/**
 * The files of the crawlers (SEO-07, SEO-10, ANA-15, DEC-361): `robots.txt`, the sitemaps, `llms.txt`, and the Markdown
 * versions of the pages answer with
 * `Cache-Control: no-store`, so that the CDN keeps none of them and every read reaches the site. On production, each
 * read is told to PostHog after the answer, as `crawler_file_read`: the file, its path, and the name of the crawler
 * found in its user agent; never the user agent itself, an address, or a person. The read leaves before the answer,
 * within a second: on Cloud Run, the processor stops once the answer is sent, so a read sent after it (`after` of
 * Next.js) never left (2026-12-20).
 */
import { isRobot } from '@/measure/bots';
import { PRODUCTION_URL, readSettings } from '@/settings/settings';

export type CrawlerFile = 'robots' | 'sitemap' | 'llms' | 'markdown';

/** SEO-10: how a Markdown version was asked for: at its own address, or by `Accept` at the one of its page. */
export type MarkdownVia = 'address' | 'accept';

export type CrawlerRead = {
  file: CrawlerFile;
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

/** The name of the crawler of a user agent: a known name, else `other robot` or `other`. */
export function crawlerOf(userAgent: string | null): string {
  const text = (userAgent ?? '').toLowerCase();
  const known = CRAWLERS.find(name => text.includes(name.toLowerCase()));
  if (known) return known;
  return isRobot(userAgent) ? 'other robot' : 'other';
}

/** The read to tell PostHog, or null: outside production, without the key, or in a test of an agent (ANA-12). */
export function crawlerReadOf(
  request: Request,
  file: CrawlerFile,
  key: string,
  siteUrl: string,
): CrawlerRead | null {
  if (!key || siteUrl !== PRODUCTION_URL) return null;
  const url = new URL(request.url);
  return url.searchParams.get('cf') === 'claude'
    ? null
    : { file, path: url.pathname, crawler: crawlerOf(request.headers.get('user-agent')) };
}

/** The answer of a file of the crawlers, never cached, once its read is told to PostHog (or a second has passed). */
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
        event: 'crawler_file_read',
        distinct_id: `crawler:${read.crawler}`,
        // No person, and no place: the address PostHog would see is the one of the site.
        properties: { ...read, $process_person_profile: false, $geoip_disable: true },
      }),
    });
    if (!response.ok)
      console.error(`PostHog refused the read of a crawler file (${response.status}).`);
  } catch (error) {
    console.error('The read of a crawler file could not be told to PostHog.', error);
  }
}
