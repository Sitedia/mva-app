/**
 * The path where a reader returns after a sign-in (ACC-07): a path of the site only, never another site.
 */
import { PATHS } from '@/navigation/paths';

/** The sign-in page that brings the reader back to the page they are on, from the menu (DEC-371). */
export function signInFrom(path: string): string {
  const isAccountPage = path === PATHS.signIn || path === PATHS.account;
  return isAccountPage || path === PATHS.home
    ? PATHS.signIn
    : `${PATHS.signIn}?retour=${encodeURIComponent(path)}`;
}

/** Only compared with itself: the path is read as a browser reads it. */
const ANY_ORIGIN = 'https://site.invalid';

export function safeReturnPath(value: string | string[] | null | undefined): string {
  const path = Array.isArray(value) ? value[0] : value;
  // A browser drops the tabs and the line breaks of an address: `/<tab>/example.com` would leave the site.
  if (!path?.startsWith('/') || /[\p{Cc}\\]/u.test(path)) return PATHS.home;
  const target = new URL(path, ANY_ORIGIN);
  const clean = target.pathname + target.search + target.hash;
  return target.origin !== ANY_ORIGIN || clean.startsWith('//') ? PATHS.home : clean;
}
