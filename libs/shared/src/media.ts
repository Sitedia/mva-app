/**
 * IMG-08: the variants of an image of the media bucket, resized once by the corpus when it publishes: an illustration,
 * `<name>.webp`, or a photo, `photos/<folder>/<name>.webp`, has a WebP file for each width of `MEDIA_WIDTHS` below its
 * own, `<name>.w<width>.webp` beside it. The site asks for the variant of the width that next/image chose, and never
 * encodes an image itself.
 */
import { z } from 'zod';
import { kebabCode } from './codes';

/** PUB-07: an illustration of the corpus, by its name, the digest of its pixels, and its alternative text. */
export const articleImage = z.strictObject({
  name: kebabCode,
  digest: z.string().regex(/^[a-f0-9]{64}$/),
  alt: z.string().min(1).max(300),
});

/** IMG-07, IMG-08: the widths of the site (`images.imageSizes` then `images.deviceSizes` of next.config). */
export const MEDIA_WIDTHS = [256, 384, 640, 828, 1200, 1920] as const;
export type MediaWidth = (typeof MEDIA_WIDTHS)[number];

const SEGMENT = '[a-z0-9]+(?:-[a-z0-9]+)*';

/** An original object of the media bucket: an illustration or a photo (PUB-07, TRAV-03). */
export const MEDIA_OBJECT = new RegExp(`^(?:photos/${SEGMENT}/)?${SEGMENT}\\.webp$`);

/** `<base>.webp` → `<base>.w<width>.webp`: the object of one variant. */
export function variantObjectName(objectName: string, width: number): string {
  const base = objectName.endsWith('.webp') ? objectName.slice(0, -'.webp'.length) : objectName;
  return `${base}.w${width}.webp`;
}

/** The width of a site's width set, or null. */
export function mediaWidth(value: number): MediaWidth | null {
  return (MEDIA_WIDTHS as readonly number[]).includes(value) ? (value as MediaWidth) : null;
}

/** IMG-08: one variant that the corpus sends with publish-articles or publish-travels, for its upload only. */
export const mediaVariant = z.strictObject({
  object: z.string().max(300).regex(MEDIA_OBJECT),
  width: z
    .number()
    .int()
    .refine(value => mediaWidth(value) !== null, 'unknown width'),
  digest: z.string().regex(/^[a-f0-9]{64}$/),
});
export type MediaVariant = z.infer<typeof mediaVariant>;

/** IMG-08: the variants of a publication, never stored: the bucket keeps them, with their digest. */
export const mediaVariants = z.array(mediaVariant).max(20_000).optional();

/** IMG-08: the signed URL that uploads one variant: `object` and `width` tell the corpus which file to send. */
export type VariantUpload = {
  object: string;
  width: number;
  objectName: string;
  digest: string;
  uploadUrl: string;
  expiresAt: string;
};
