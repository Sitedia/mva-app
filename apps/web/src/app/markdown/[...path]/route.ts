/**
 * SEO-10, DEC-376: the Markdown version of a page, reached by the rewrite of the proxy only (`<page>.md`, or
 * `Accept: text/markdown`): never indexed, never cached, its reads told to PostHog (ANA-15).
 */
import { readMarkdownPage } from '@/backend/markdown-pages';
import { crawlerFileResponse, type MarkdownVia } from '@/seo/crawler-files';
import { MARKDOWN_VIA_HEADER, markdownPath, markdownTargetOf } from '@/seo/markdown-path';
import { readSettings } from '@/settings/settings';

export const dynamic = 'force-dynamic';

const HEADERS = { 'X-Robots-Tag': 'noindex', Vary: 'Accept', 'X-Content-Type-Options': 'nosniff' };

type Properties = { params: Promise<{ path: string[] }> };

export async function GET(request: Request, { params }: Properties): Promise<Response> {
  const via = request.headers.get(MARKDOWN_VIA_HEADER) as MarkdownVia | null;
  const { path } = await params;
  const page = `/${path.join('/')}`;
  const target = via && markdownTargetOf(page);
  const answer = target ? await readMarkdownPage(target) : null;
  if (!via || !answer) return new Response('Not found\n', { status: 404, headers: HEADERS });
  if ('movedTo' in answer) {
    const location = `${readSettings().siteUrl}${answer.movedTo}`;
    return new Response(null, { status: 308, headers: { ...HEADERS, Location: location } });
  }
  return await crawlerFileResponse(
    request,
    'markdown',
    answer.text,
    'text/markdown; charset=utf-8',
    { path: via === 'address' ? markdownPath(page) : page, via, headers: HEADERS },
  );
}
