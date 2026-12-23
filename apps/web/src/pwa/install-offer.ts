/**
 * When the browser may offer to install the site (PWA-03, DEC-370): from the second visit on, a visit being a session of
 * the browser. Two marks without a date nor an identifier say it: `mva.revisit`, in the local storage, the site was
 * visited before; `mva.session`, in the session storage, how this session started.
 */
export const REVISIT_KEY = 'mva.revisit';
export const SESSION_KEY = 'mva.session';

type Marks = Pick<Storage, 'getItem' | 'setItem'>;

/** Whether this session is a second visit or a later one; writes the marks of the session at its first page. */
export function isReturningSession(local: Marks | null, session: Marks | null): boolean {
  if (!local || !session) return false;
  try {
    const known = session.getItem(SESSION_KEY);
    if (known) return known === 'returning';
    const isReturning = local.getItem(REVISIT_KEY) === '1';
    session.setItem(SESSION_KEY, isReturning ? 'returning' : 'first');
    local.setItem(REVISIT_KEY, '1');
    return isReturning;
  } catch {
    // A browser that refuses the storage never sees the offer.
    return false;
  }
}
