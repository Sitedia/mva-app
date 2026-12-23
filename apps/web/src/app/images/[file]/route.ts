/**
 * Serves `/images/<name>.webp`, or its variant `/images/<name>.w<width>.webp` (IMG-08), from the media bucket (IMG-01,
 * IMG-03, IMG-04), kept a year when its address carries the digest of the image (`?v=`). A name out of kebab case, or a
 * width out of the site's set, answers `404` without calling the bucket.
 */
import { serveMediaObject, webpFile } from '@/images/media-object';

export async function GET(
  request: Request,
  context: { params: Promise<{ file: string }> },
): Promise<Response> {
  const { file } = await context.params;
  const parsed = webpFile(file);
  const isVersioned = new URL(request.url).searchParams.has('v');
  return parsed
    ? serveMediaObject({ base: parsed.name, width: parsed.width }, isVersioned)
    : new Response(null, { status: 404 });
}
