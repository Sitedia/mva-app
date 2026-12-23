/**
 * `/ma-liste/enregistrer` (GLIST-03, DEC-330): writes the list of the reader in the cookie `ma-liste`, for a year, and
 * answers `204`. An empty list deletes the cookie. The site keeps nothing else: the cookie is the only memory. The
 * browser may read it, to show the last state when the reader comes back to the page with the back button.
 */
import { cookies } from 'next/headers';
import { isFromAnotherSite } from '@/backend/same-origin';
import {
  GEAR_COOKIE,
  GEAR_COOKIE_SECONDS,
  isEmptyState,
  stateOfText,
  textOfState,
} from '@/gear-list/gear-state';

/** A browser refuses a cookie of more than 4,096 bytes, its name and its attributes included. */
const MAX_COOKIE_LENGTH = 3900;

function answer(status: number): Response {
  return new Response(null, { status, headers: { 'X-Robots-Tag': 'noindex' } });
}

export async function POST(request: Request): Promise<Response> {
  if (isFromAnotherSite(request)) return answer(403);
  if (Number(request.headers.get('content-length') ?? 0) > 2 * MAX_COOKIE_LENGTH)
    return answer(413);
  const state = stateOfText(await request.text());
  if (!state) return answer(400);
  const value = textOfState(state);
  if (encodeURIComponent(value).length > MAX_COOKIE_LENGTH) return answer(413);
  const store = await cookies();
  if (isEmptyState(state)) {
    store.delete(GEAR_COOKIE);
    return answer(204);
  }
  store.set(GEAR_COOKIE, value, {
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: GEAR_COOKIE_SECONDS,
  });
  return answer(204);
}
