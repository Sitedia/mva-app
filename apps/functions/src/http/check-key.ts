/**
 * Checks the key of a call against its SHA-256 digest, in constant time (SEC-01).
 */
import { createHash, timingSafeEqual } from 'node:crypto';

export function hasKey(authorization: string | undefined, keyDigest: string): boolean {
  const key = /^Bearer (\S+)$/.exec(authorization ?? '')?.[1];
  if (!key) return false;
  const received = createHash('sha256').update(key).digest();
  const expected = Buffer.from(keyDigest.trim(), 'hex');
  return received.length === expected.length && timingSafeEqual(received, expected);
}
