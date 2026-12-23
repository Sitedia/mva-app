/**
 * What a reader did with « Ma liste » (GLIST-03, DEC-330), as plain functions: only the codes checked and
 * the observations, so that an item added later shows for everyone and a code that disappeared is ignored. The same text goes in
 * the cookie `ma-liste`, read by the server, and in the link that shares the list (GLIST-06). The codes are joined by a
 * point, since a browser keeps 4 KB in a cookie.
 */
import { KEBAB_CASE } from '@mva/shared';
import { z } from 'zod';

/** GLIST-03: written by the server, since Safari forgets after seven days what a script of the page stored. */
export const GEAR_COOKIE = 'ma-liste';
export const GEAR_COOKIE_SECONDS = 365 * 24 * 60 * 60;
/** Short enough for a cookie, with every item checked. */
export const MAX_NOTES = 500;

export type GearState = {
  /** The codes of the items that the reader has. */
  ready: string[];
  /** The observations that the reader writes. */
  notes: string;
};

export const EMPTY_STATE: GearState = { ready: [], notes: '' };

const codes = z
  .string()
  .max(3000)
  .transform(text => text.split('.').filter(code => KEBAB_CASE.test(code)));

const stored = z.object({
  ready: codes,
  notes: z.string().max(MAX_NOTES).default(''),
});

export function textOfState(state: GearState): string {
  return JSON.stringify({
    ready: state.ready.join('.'),
    notes: state.notes,
  });
}

/** The state of a cookie or of a link, or null for a text that holds none. */
export function stateOfText(text: string | undefined): GearState | null {
  if (!text) return null;
  try {
    const result = stored.safeParse(JSON.parse(text));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function isEmptyState(state: GearState): boolean {
  return textOfState(state) === textOfState(EMPTY_STATE);
}

export function withReady(state: GearState, code: string, isReady: boolean): GearState {
  const ready = state.ready.filter(other => other !== code);
  return { ...state, ready: isReady ? [...ready, code] : ready };
}
