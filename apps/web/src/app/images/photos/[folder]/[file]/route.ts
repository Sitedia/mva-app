/**
 * Serves a photo of the author, `/images/photos/<folder>/<name>.webp`, or its variant `<name>.w<width>.webp` (IMG-08),
 * from the object of the same path in the media bucket (IMG-06, TRAV-03), with the rules of IMG-01 to IMG-04: two
 * segments in kebab case, else `404` without calling the bucket. It may be replaced under its name, so it is kept a day
 * only.
 */
import { KEBAB_CASE } from '@mva/shared';
import { serveMediaObject, webpFile } from '@/images/media-object';

export async function GET(
  _request: Request,
  context: { params: Promise<{ folder: string; file: string }> },
): Promise<Response> {
  const { folder, file } = await context.params;
  const parsed = webpFile(file);
  return parsed && KEBAB_CASE.test(folder)
    ? serveMediaObject({ base: `photos/${folder}/${parsed.name}`, width: parsed.width }, false)
    : new Response(null, { status: 404 });
}
