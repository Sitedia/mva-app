/**
 * VIDEO-03, DEC-297: the addresses of a video of the author and the `VideoObject` of the structured data of its page.
 */
import type { PageVideo, TranscriptPart } from '@mva/shared';
import { parisDateTime } from '@/text/dates';

export function videoThumbnailPath(id: string): string {
  return `/images/video/${id}`;
}

/** VIDEO-07, DEC-360: the video isn't public yet at this moment (milliseconds since the epoch). */
export function isUpcoming(video: Pick<PageVideo, 'publishedAt'>, now: number): boolean {
  return video.publishedAt !== null && now < Date.parse(video.publishedAt);
}

export function videoEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}`;
}

/**
 * VIDEO-02: the player of the facade, playing at once. DEC-414: inside the page on a phone (`playsinline`), and with only
 * videos of the same channel at its end (`rel=0`), so that the reader stays on the page.
 */
export function videoPlayerUrl(id: string): string {
  return `${videoEmbedUrl(id)}?autoplay=1&playsinline=1&rel=0`;
}

/**
 * VIDEO-11, DEC-367: the player of a video cited in the text, muted and inline, so that a phone plays it at once
 * without a second tap; from the second `start` of the link (VIDEO-10), when it is past 0.
 * DEC-414: `rel=0`, as the player of the facade.
 */
export function inlinePlayerUrl(id: string, start = 0): string {
  return `${videoEmbedUrl(id)}?autoplay=1&mute=1&playsinline=1&rel=0${start > 0 ? `&start=${start}` : ''}`;
}

export function videoObject(
  video: PageVideo,
  page: { title: string; description: string },
  siteUrl: string,
): object {
  return {
    '@type': 'VideoObject',
    name: page.title,
    description: page.description,
    thumbnailUrl: `${siteUrl}${videoThumbnailPath(video.id)}`,
    uploadDate: parisDateTime(video.date),
    embedUrl: videoEmbedUrl(video.id),
    contentUrl: `https://www.youtube.com/watch?v=${video.id}`,
    inLanguage: 'fr-FR',
    ...(video.duration !== null && { duration: isoDuration(video.duration) }),
  };
}

/** VIDEO-09, DEC-365: « PT10M24S », a length in seconds as an ISO 8601 duration. */
export function isoDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  return `PT${hours > 0 ? `${hours}H` : ''}${minutes > 0 ? `${minutes}M` : ''}${seconds === 0 || rest > 0 ? `${rest}S` : ''}`;
}

/** VIDEO-04, DEC-359: the address of a moment of the video on YouTube. */
export function videoMomentUrl(id: string, start: number): string {
  return `https://www.youtube.com/watch?v=${id}&t=${start}s`;
}

/** VIDEO-04, DEC-359: « 1:05 », the moment of a passage of the transcript. */
export function momentOf(start: number): string {
  const hours = Math.floor(start / 3600);
  const minutes = Math.floor((start % 3600) / 60);
  const seconds = String(start % 60).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}

/**
 * VIDEO-04, DEC-359: the `VideoObject` of the page of a video, with its chapters as `Clip`s (the key moments of Google)
 * and its transcript. VIDEO-09, DEC-365: each clip ends where the next one starts, and the last one at the end of the
 * video, when the corpus gives its length (Google asks `endOffset` of every clip).
 */
export function videoPageObject(
  video: PageVideo,
  page: { title: string; description: string },
  transcript: TranscriptPart[],
  siteUrl: string,
): object {
  return {
    ...videoObject(video, page, siteUrl),
    ...(transcript.length > 0 && {
      transcript: transcript.map(part => part.text).join('\n\n'),
      hasPart: transcript.map((part, index) => {
        const end = transcript[index + 1]?.start ?? video.duration;
        return {
          '@type': 'Clip',
          name: part.title,
          startOffset: part.start,
          ...(end !== null && end > part.start && { endOffset: end }),
          url: videoMomentUrl(video.id, part.start),
        };
      }),
    }),
  };
}
