/**
 * The text of `/robots.txt` (SEO-01): on the production site, every page is allowed but the account, the measure of the
 * audience, and the handler of Firebase Authentication; the answers of the chat stay crawlable so that Google reads
 * their `noindex` (DEC-271: a page refused to the crawler can still be indexed by its address alone), and it gives the
 * index of the sitemaps alone (DEC-304: it lists the sitemap of each language; the sitemaps of the news left with the
 * news, DEC-242). Every other site (DEV, the workstation) refuses every crawler. DEC-361: written here, so that its
 * route sets its own headers (SEO-07). DEC-444: the crawler of ElevenLabs is refused.
 */
import { FOREIGN_LANGUAGES } from '@mva/shared';
import { staticPathOf } from '@/languages/language-paths';
import { PATHS } from '@/navigation/paths';
import { PRODUCTION_URL } from '@/settings/settings';

export function robotsText(siteUrl: string): string {
  if (siteUrl !== PRODUCTION_URL) return 'User-Agent: *\nDisallow: /\n';
  const disallowed = [
    PATHS.account,
    '/mesure',
    '/__/',
    '/relais/',
    // DEC-292: the page of a conversation is crawled, never with a question, which would be sent to the model.
    `${PATHS.chat}?`,
    ...FOREIGN_LANGUAGES.map(language => `${staticPathOf(language, 'chat')}?`),
  ];
  return [
    'User-Agent: *',
    'Allow: /',
    ...disallowed.map(path => `Disallow: ${path}`),
    '',
    // DEC-444: it read 2,000 pages in 26 minutes, more than the site bears; `ElevenlabsBot`, which fetches for a user, may.
    'User-Agent: ElevenlabsCrawler',
    'Disallow: /',
    '',
    // DEC-304: the index of the sitemaps, which lists the sitemap of each language.
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
}
