/**
 * Firebase Authentication in the browser (ACC-03, ACC-06): `firebase/auth` only. On the site (https), the handler of
 * the sign-in is served from its own domain. On the workstation (http), Firebase can't reach a handler on
 * `https://localhost`: the sign-in keeps the domain of Firebase, in a popup.
 */
import { getApps, initializeApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

export function isWorkstation(): boolean {
  return globalThis.location.protocol === 'http:';
}

export function readerAuth(): Auth {
  const existing = getApps()[0];
  if (existing) return getAuth(existing);
  const config = JSON.parse(process.env.NEXT_PUBLIC_FIREBASE_CONFIG ?? '{}') as Record<
    string,
    string
  >;
  const authDomain = isWorkstation() ? config['authDomain'] : globalThis.location.host;
  return getAuth(initializeApp({ ...config, ...(authDomain && { authDomain }) }));
}
