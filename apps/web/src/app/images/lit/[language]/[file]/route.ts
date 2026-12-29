/**
 * The drawings of a bed (DEC-400, DEC-415): `/images/lit/<language>/<sheet>-<n>.svg`, the nth layout of a vehicle sheet
 * from above, with its published sizes, and `-side` for its other view;
 * `/images/lit/<language>/dessin-<layout>.svg`, the bed in volume, that every car shares. Another address answers `404`,
 * without a call when its form is wrong. The page asks for the version of the
 * drawing it shows (`?v=`, DEC-434): any other one is never kept, and a drawing is kept a day only.
 */
import { KEBAB_CASE, isForeignLanguage, type ForeignLanguage } from '@mva/shared';
import { carDrawing, drawingVersion, sharedDrawing, sharedDrawingOf } from '@/articles/bed-layouts';
import { getArticle } from '@/backend/articles';
import { getTranslation } from '@/backend/translations';
import { messagesOf } from '@/messages/all';

const DRAWING_FILE = /^([\da-z-]{1,200})-([1-8])(-side)?\.svg$/;

export async function GET(
  request: Request,
  context: { params: Promise<{ language: string; file: string }> },
): Promise<Response> {
  const { language, file } = await context.params;
  if (language !== 'fr' && !isForeignLanguage(language)) return notFound();
  const shared = sharedDrawingOf(file);
  return shared
    ? image(sharedDrawing(shared))
    : carImage(language, file, new URL(request.url).searchParams.get('v'));
}

async function carImage(
  language: 'fr' | ForeignLanguage,
  file: string,
  version: string | null,
): Promise<Response> {
  const [, code = '', number = '', side] = DRAWING_FILE.exec(file) ?? [];
  if (!KEBAB_CASE.test(code)) return notFound();
  const article = language === 'fr' ? await getArticle(code) : await getTranslation(language, code);
  const sizes = article?.vehicleSizes;
  const layout = sizes && 'layouts' in sizes ? sizes.layouts[Number(number) - 1] : undefined;
  if (!layout) return notFound();
  const drawing = carDrawing(layout, side ? 'side' : 'top', messagesOf(language));
  // The page and this route may read the sheet a moment apart, around a publication.
  return image(drawing, version === null || version === drawingVersion(drawing));
}

function notFound(): Response {
  return new Response(null, { status: 404 });
}

function image(svg: string, isKept = true): Response {
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      // On the workstation, a drawing changes with the code: never kept.
      'Cache-Control':
        isKept && process.env['NODE_ENV'] !== 'development' ? 'public, max-age=86400' : 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
