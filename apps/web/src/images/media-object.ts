/**
 * Streams one object of the media bucket to the browser, with an access token of the service account of the site
 * (IMG-01, IMG-04): the browser never sees the bucket. Each route checks its path before calling it (IMG-03). A variant,
 * `<name>.w<width>.webp` (IMG-08), is read as it is; while the corpus hasn't uploaded it, the original answers, kept an
 * hour only, so that the variant replaces it soon.
 */
import 'server-only';
import { GoogleAuth } from 'google-auth-library';
import { KEBAB_CASE, mediaWidth, variantObjectName } from '@mva/shared';
import { readSettings } from '@/settings/settings';

let auth: GoogleAuth | undefined;

// IMG-04: an address that carries the digest of its image (`?v=`) never changes of content: a year, immutable. A photo
// of the author has no digest on the site and may be replaced under its name: a day.
const VERSIONED_CACHE = 'public, max-age=31536000, immutable';
const UNVERSIONED_CACHE = 'public, max-age=86400';
// IMG-08: the original that stands in for a variant not uploaded yet.
const FALLBACK_CACHE = 'public, max-age=3600';

/** An object of the media bucket: `<base>.webp`, or its variant of one width (IMG-08). */
export type MediaRequest = { base: string; width: number | null };

/** `isVersioned`: the address carries the digest of the image. */
export async function serveMediaObject(
  request: MediaRequest,
  isVersioned: boolean,
): Promise<Response> {
  const original = `${request.base}.webp`;
  const cache = isVersioned ? VERSIONED_CACHE : UNVERSIONED_CACHE;
  if (request.width !== null) {
    const variant = await readObject(variantObjectName(original, request.width));
    if (variant) return webpResponse(variant, cache);
  }
  const object = await readObject(original);
  if (!object) return new Response(null, { status: 404 });
  return webpResponse(object, request.width === null ? cache : FALLBACK_CACHE);
}

/** VIDEO-08, DEC-360: one object of the media bucket as it is stored, or null when it is missing. */
export async function readMediaObject(objectName: string): Promise<Response | null> {
  return readObject(objectName);
}

async function readObject(objectName: string): Promise<Response | null> {
  auth ??= new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/devstorage.read_only'] });
  const token = await auth.getAccessToken();
  const { mediaBucket } = readSettings();
  const object = await fetch(`https://storage.googleapis.com/${mediaBucket}/${objectName}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  return object.ok ? object : null;
}

function webpResponse(object: Response, cache: string): Response {
  return new Response(object.body, {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': cache,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

const WEBP_FILE = /^(.+?)(?:\.w(\d+))?\.webp$/;

/**
 * IMG-03, IMG-08: the name of `<name>.webp` or `<name>.w<width>.webp`, in kebab case, with the width of the site's set,
 * or null.
 */
export function webpFile(file: string): { name: string; width: number | null } | null {
  const match = WEBP_FILE.exec(file);
  const name = match?.[1];
  if (!match || !name || !KEBAB_CASE.test(name)) return null;
  if (match[2] === undefined) return { name, width: null };
  const width = mediaWidth(Number(match[2]));
  return width === null ? null : { name, width };
}
