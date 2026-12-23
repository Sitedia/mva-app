/**
 * Keeps the list of the reader (GLIST-03): the site writes it in the cookie `ma-liste`. The requests follow one
 * another, so that the last change is the last one written; a failure only loses the memory, never the page. The page
 * also keeps the last state in memory: the window of the list (GLIST-09) opens again on it, even before the cookie is
 * written, or where the browser refuses it.
 */
import { textOfState, type GearState } from './gear-state';

let saving: Promise<void> = Promise.resolve();

let timer: ReturnType<typeof setTimeout> | undefined;

let latest: GearState | null = null;

/** The last state of the list in this page, or null before any change. */
export function latestGearList(): GearState | null {
  return latest;
}

/** Once the reader stops typing, rather than at each letter. */
export function saveGearListSoon(state: GearState): void {
  latest = state;
  clearTimeout(timer);
  timer = setTimeout(() => saveGearList(state), 600);
}

export function saveGearList(state: GearState): void {
  latest = state;
  clearTimeout(timer);
  const body = textOfState(state);
  saving = send(body, saving);
}

async function send(body: string, previous: Promise<void>): Promise<void> {
  await previous;
  try {
    await fetch('/ma-liste/enregistrer', { method: 'POST', body, keepalive: true });
  } catch {
    // Offline, the list still works for the time of the visit.
  }
}
