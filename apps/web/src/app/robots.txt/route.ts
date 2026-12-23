/**
 * `/robots.txt` (SEO-01), never cached, its reads told to PostHog (SEO-07, ANA-15, DEC-361).
 */
import { crawlerFileResponse } from '@/seo/crawler-files';
import { robotsText } from '@/seo/robots-text';
import { readSettings } from '@/settings/settings';

export const dynamic = 'force-dynamic';

export function GET(request: Request): Promise<Response> {
  const { siteUrl } = readSettings();
  return crawlerFileResponse(request, 'robots', robotsText(siteUrl), 'text/plain; charset=utf-8');
}
