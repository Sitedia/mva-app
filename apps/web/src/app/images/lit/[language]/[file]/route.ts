/**
 * `/images/lit/<language>/<sheet>-<n>.svg` (DEC-400): the drawing of the nth setup of the bed of a vehicle sheet, drawn
 * from its published measures. Another address answers `404`, without a call when its form is wrong. Its measures may
 * change under its name, so it is kept a day only.
 */
import { KEBAB_CASE, isForeignLanguage } from '@mva/shared';
import { bedDrawingSvg } from '@/articles/bed-drawings';
import { blocksOf } from '@/articles/vehicle-sizes';
import { getArticle } from '@/backend/articles';
import { getTranslation } from '@/backend/translations';
import { messagesOf } from '@/messages/all';

const DRAWING_FILE = /^([\da-z-]{1,200})-([1-3])\.svg$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ language: string; file: string }> },
): Promise<Response> {
  const { language, file } = await context.params;
  const [, code = '', number = ''] = DRAWING_FILE.exec(file) ?? [];
  const notFound = new Response(null, { status: 404 });
  if (!KEBAB_CASE.test(code)) return notFound;
  if (language !== 'fr' && !isForeignLanguage(language)) return notFound;
  const article = language === 'fr' ? await getArticle(code) : await getTranslation(language, code);
  if (!article?.vehicleSizes) return notFound;
  const layout = blocksOf(article.vehicleSizes).configurations[Number(number) - 1];
  if (!layout?.drawing) return notFound;
  const car = article.label ?? article.title;
  return new Response(bedDrawingSvg(car, layout, layout.drawing, messagesOf(language)), {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
      'Content-Security-Policy': "default-src 'none'",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
