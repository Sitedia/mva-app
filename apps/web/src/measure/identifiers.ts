/**
 * The identifiers of the measure of the audience (ANA-02): the visitor, kept 13 months from its creation in
 * `localStorage` and never extended, and the visit, kept in `sessionStorage` until 30 minutes without activity. The
 * opposition of the visitor (`mva.measure` = `off`, or Global Privacy Control) stops every measure. Every access to
 * the storage is in a `try`: without storage, the identifiers are drawn for the page alone.
 */

export const VISITOR_KEY = 'mva.visitor';
export const VISIT_KEY = 'mva.visit';
export const MEASURE_KEY = 'mva.measure';

/** The life of the identifier of a visitor: 13 months at most (CNIL), counted from its creation. */
export const VISITOR_LIFE_MILLISECONDS = 395 * 24 * 60 * 60 * 1000;
/** A visit ends after this time without activity. */
export const VISIT_IDLE_MILLISECONDS = 30 * 60 * 1000;

type Stored = { id: string; time: number };

function readStored(storage: Storage | null, key: string, timeField: string): Stored | null {
  try {
    const value = JSON.parse(storage?.getItem(key) ?? 'null') as Record<string, unknown> | null;
    const id = value?.['id'];
    const time = value?.[timeField];
    return typeof id === 'string' && typeof time === 'number' ? { id, time } : null;
  } catch {
    return null;
  }
}

function write(storage: Storage | null, key: string, value: object): void {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch {
    // A full or blocked storage measures the page alone.
  }
}

/** The visitor of the browser: the kept one while it is younger than 13 months, else a new one. */
export function readVisitor(storage: Storage | null, now: number, newId: () => string): string {
  const kept = readStored(storage, VISITOR_KEY, 'created');
  if (kept && now - kept.time < VISITOR_LIFE_MILLISECONDS) return kept.id;
  const id = newId();
  write(storage, VISITOR_KEY, { id, created: now });
  return id;
}

/**
 * The visit of the tab, and whether this page opens it; the time of its last activity becomes now. A visit idle for
 * 30 minutes ends, and the next page opens a new one.
 */
export function readVisit(
  storage: Storage | null,
  now: number,
  newId: () => string,
): { id: string; isNew: boolean } {
  const kept = readStored(storage, VISIT_KEY, 'last');
  const isNew = !kept || now - kept.time >= VISIT_IDLE_MILLISECONDS;
  const id = isNew ? newId() : kept.id;
  write(storage, VISIT_KEY, { id, last: now });
  return { id, isNew };
}

/** The visit stays alive while the reader is active: its last activity becomes now. */
export function touchVisit(storage: Storage | null, id: string, now: number): void {
  write(storage, VISIT_KEY, { id, last: now });
}

/** The visitor turned on Global Privacy Control, which says no to the measure. */
export function hasPrivacySignal(): boolean {
  return (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

/** The visitor chose not to be measured, on `/confidentialite` or with the signal of their browser. */
export function isMeasureRefused(storage: Storage | null, hasPrivacySignal: boolean): boolean {
  if (hasPrivacySignal) return true;
  try {
    return storage?.getItem(MEASURE_KEY) === 'off';
  } catch {
    return false;
  }
}

/** Records the choice of the visitor, from the button of `/confidentialite`. */
export function setMeasureRefused(storage: Storage | null, isRefused: boolean): void {
  try {
    if (isRefused) storage?.setItem(MEASURE_KEY, 'off');
    else storage?.removeItem(MEASURE_KEY);
  } catch {
    // Without storage, the choice can't be kept.
  }
}
