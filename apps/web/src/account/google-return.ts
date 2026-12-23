/**
 * The return of a sign-in with Google by a redirection (ACC-06, DEC-371): before it leaves, `/connexion` writes the
 * moment of its start in its own address (`?google=<milliseconds>`), where Google brings the visitor back. The server
 * then renders the waiting panel at once, and the page never looks as if nothing had happened.
 */
export const GOOGLE_START = 'google';

/** Past this delay, the address is an old one (a tab reopened, a link kept): the form shows as usual. */
const MAX_RETURN_MILLISECONDS = 15 * 60 * 1000;

/** The start of the sign-in that this address comes back from, or null. */
export function googleStartOf(value: string | string[] | undefined, now: number): number | null {
  if (typeof value !== 'string' || !/^\d{13}$/.test(value)) return null;
  const start = Number(value);
  return start <= now && now - start <= MAX_RETURN_MILLISECONDS ? start : null;
}

/** The address with the start of a sign-in, or without it. */
export function addressWithGoogleStart(path: string, search: string, start: number | null): string {
  const parameters = new URLSearchParams(search);
  parameters.delete(GOOGLE_START);
  if (start !== null) parameters.set(GOOGLE_START, String(start));
  const query = parameters.toString();
  return query ? `${path}?${query}` : path;
}
