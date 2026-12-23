/**
 * `/llms.txt` (SEO-07, DEC-361): the site summed up for the assistants, never cached, its reads told to PostHog
 * (ANA-15).
 */
import { sheetsInOrder } from '@/articles/sheets';
import { listAllArticles } from '@/backend/articles';
import { readNavigation } from '@/backend/navigation';
import { crawlerFileResponse } from '@/seo/crawler-files';
import { llmsText } from '@/seo/llms-text';
import { readSettings } from '@/settings/settings';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  const { siteUrl } = readSettings();
  const [articles, { knowledge }] = await Promise.all([listAllArticles('guide'), readNavigation()]);
  const text = llmsText(siteUrl, sheetsInOrder(articles), knowledge);
  return await crawlerFileResponse(request, 'llms', text, 'text/plain; charset=utf-8');
}
