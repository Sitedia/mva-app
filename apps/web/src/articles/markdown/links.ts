/**
 * The links of a Markdown text (MD-01, MD-10): `https`, `mailto`, and the paths of the site only; a path `/<code>`
 * leads to its article. The `rel` of a link that leaves the site comes from its shop (`articles/shops.ts`). A link
 * `produit:<code>` names a product linked in the text, which opens its menu (SEL-06); `panorama:<name>`, a photo at 360
 * degrees (PANO-01); `photo:<name>`, a photo of the author (PHOTO-04); `video:<id>?t=<seconds>`, a YouTube video cited in the text, from a moment (VIDEO-10).
 */
import { KEBAB_CASE } from '@mva/shared';
import { PATHS, articlePath } from '@/navigation/paths';

const STATIC_PATHS: ReadonlySet<string> = new Set(Object.values(PATHS));
const ALLOWED_SCHEME = /^(?:https|mailto):/i;
const ANY_SCHEME = /^[a-z][a-z\d+.-]*:/i;
const PRODUCT_LINK = /^produit:([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const PANORAMA_LINK = /^panorama:([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const PHOTO_LINK = /^photo:([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const KIT_LINK = /^kit:([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const VIDEO_LINK = /^video:([\w-]{11})(?:\?t=(\d{1,6}))?$/;

/** VIDEO-10: a YouTube video cited in the text, its identifier and the second it starts at (0 from the start). */
export type CitedVideo = { id: string; start: number };

/** SEL-06: the code of the product of a link `produit:<code>`, or null for another link. */
export function productCodeOf(url: string): string | null {
  return PRODUCT_LINK.exec(url)?.[1] ?? null;
}

/** TILE-01: the code of the kit of a link `kit:<code>`, or null for another link. */
export function kitCodeOf(url: string): string | null {
  return KIT_LINK.exec(url)?.[1] ?? null;
}

/** PANO-01: the name of the photo of a link `panorama:<name>`, or null for another link. */
export function panoramaNameOf(url: string): string | null {
  return PANORAMA_LINK.exec(url)?.[1] ?? null;
}

/** PHOTO-04: the name of the photo of a link `photo:<name>`, or null for another link. */
export function photoNameOf(url: string): string | null {
  return PHOTO_LINK.exec(url)?.[1] ?? null;
}

/** VIDEO-10: the video of a link `video:<id>` or `video:<id>?t=<seconds>`, or null for another link. */
export function videoOf(url: string): CitedVideo | null {
  const match = VIDEO_LINK.exec(url);
  return match?.[1] ? { id: match[1], start: Number(match[2] ?? 0) } : null;
}

/**
 * TILE-01, PANO-01, PHOTO-04, VIDEO-10: a link to a kit, to a photo, or to a video is a tile alone on its line;
 * inside a sentence, only its words show.
 */
export function isTileOnlyLink(url: string): boolean {
  return [kitCodeOf, panoramaNameOf, photoNameOf, videoOf].some(read => read(url) !== null);
}

/** PAGE-12, DEC-440: a link to YouTube, whose icon says that it opens the video: without it, it reads as a title. */
export function isYouTubeLink(url: string): boolean {
  return /^https:\/\/(?:www\.youtube\.com|youtu\.be)\//.test(url);
}

/** The address to render for a link of the text, or an empty text for a link that isn't allowed. */
export function resolveLink(url: string): string {
  const [path = '', fragment] = url.split('#', 2);
  if (STATIC_PATHS.has(path)) return url;
  const code = path.startsWith('/') ? path.slice(1) : '';
  if (code && !code.includes('/') && KEBAB_CASE.test(code)) {
    return `${articlePath(code)}${fragment ? `#${fragment}` : ''}`;
  }
  if (productCodeOf(url) || isTileOnlyLink(url)) return url;
  if (ANY_SCHEME.test(url) && !ALLOWED_SCHEME.test(url)) return '';
  return url;
}
