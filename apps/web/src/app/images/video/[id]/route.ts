/**
 * `/images/video/<id>` (VIDEO-02, DEC-297): the thumbnail of a YouTube video, read from YouTube by the server and
 * served by the site, so that the browser calls no other site before the reader plays the video. An identifier out of
 * the form of YouTube answers `404` without a call. VIDEO-08, DEC-360: while YouTube has none (a video scheduled, not
 * public yet), the copy of the thumbnail that the corpus put in the media bucket, `videos/<id>.jpg`, stands in for it,
 * kept an hour only, so that the thumbnail of YouTube replaces it soon; never the video itself.
 */
import { readMediaObject } from '@/images/media-object';

const VIDEO_ID = /^[\w-]{11}$/;
const ONE_DAY_SECONDS = 86_400;
const ONE_HOUR_SECONDS = 3600;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  if (!VIDEO_ID.test(id)) return new Response(null, { status: 404 });
  // SEC-38: never in the cache of the pages, which any identifier would fill: the CDN keeps the answer.
  const thumbnail = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, {
    cache: 'no-store',
  });
  if (thumbnail.ok) return jpegResponse(await thumbnail.arrayBuffer(), ONE_DAY_SECONDS);
  const copy = await readMediaObject(`videos/${id}.jpg`);
  return copy
    ? jpegResponse(await copy.arrayBuffer(), ONE_HOUR_SECONDS)
    : new Response(null, { status: 404 });
}

function jpegResponse(body: ArrayBuffer, maxAge: number): Response {
  return new Response(body, {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': `public, max-age=${maxAge}`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
