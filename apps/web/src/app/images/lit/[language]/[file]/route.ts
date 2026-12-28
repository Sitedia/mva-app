/**
 * The drawings of a bed (DEC-400, DEC-415): `/images/lit/<language>/<sheet>-<n>.svg`, the nth layout of a vehicle sheet
 * from above, with its published sizes; `/images/lit/<language>/dessin-<layout>-<view>.svg`, the views that every car
 * shares. Another address answers `404`, without a call when its form is wrong. The sizes may change under their
 * name, so a drawing is kept a day only.
 */
import { KEBAB_CASE, isForeignLanguage, type ForeignLanguage } from '@mva/shared';
import { carDrawing, sharedDrawing, sharedDrawingOf } from '@/articles/bed-layouts';
import { getArticle } from '@/backend/articles';
import { getTranslation } from '@/backend/translations';
import { messagesOf } from '@/messages/all';

const DRAWING_FILE = /^([\da-z-]{1,200})-([1-8])\.svg$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ language: string; file: string }> },
): Promise<Response> {
  const { language, file } = await context.params;
  if (language !== 'fr' && !isForeignLanguage(language)) return notFound();
  const shared = sharedDrawingOf(file);
  return shared
    ? image(sharedDrawing(shared.layout, shared.view, messagesOf(language)))
    : carImage(language, file);
}

async function carImage(language: 'fr' | ForeignLanguage, file: string): Promise<Response> {
  const [, code = '', number = ''] = DRAWING_FILE.exec(file) ?? [];
  if (!KEBAB_CASE.test(code)) return notFound();
  const article = language === 'fr' ? await getArticle(code) : await getTranslation(language, code);
  const sizes = article?.vehicleSizes;
  const layout = sizes && 'layouts' in sizes ? sizes.layouts[Number(number) - 1] : undefined;
  return layout ? image(carDrawing(layout, messagesOf(language))) : notFound();
}

function notFound(): Response {
  return new Response(null, { status: 404 });
}

function image(svg: string): Response {
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      // On the workstation, a drawing changes with the code: never kept.
      'Cache-Control':
        process.env['NODE_ENV'] === 'development' ? 'no-store' : 'public, max-age=86400',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
