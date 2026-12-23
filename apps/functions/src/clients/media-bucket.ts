/**
 * The media bucket: the digest of a stored object, and the signed URL that uploads one (PUB-07, PUB-08, TRAV-03). An
 * object is an image, `<name>.webp`, or a photo, `photos/<folder>/<name>.webp`.
 */
import { getStorage } from 'firebase-admin/storage';
import { settings } from '../settings.js';

function bucketFile(objectName: string) {
  return getStorage().bucket(settings.mediaBucket).file(objectName);
}

/** The digest stored with the object, or undefined when the bucket doesn't hold it. */
export async function readObjectDigest(objectName: string): Promise<string | undefined> {
  try {
    const [metadata] = await bucketFile(objectName).getMetadata();
    const digest = metadata.metadata?.['sha256'];
    return typeof digest === 'string' ? digest : undefined;
  } catch (error) {
    if ((error as { code?: unknown }).code === 404) return undefined;
    throw error;
  }
}

/** A V4 URL that accepts one PUT of this WebP object, with its digest in the metadata. */
export async function signObjectUpload(
  objectName: string,
  digest: string,
  expiresAt: Date,
): Promise<string> {
  const [url] = await bucketFile(objectName).getSignedUrl({
    version: 'v4',
    action: 'write',
    expires: expiresAt,
    contentType: 'image/webp',
    extensionHeaders: { 'x-goog-meta-sha256': digest },
  });
  return url;
}
