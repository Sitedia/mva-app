/**
 * The rate limit of the measure of the audience (VISIT-04): a count of the measures of each address in the current
 * minute, kept in the memory of the instance only. The address is never written anywhere, and the whole count is
 * dropped at each new minute.
 */

/** The measures that one address sends in a minute at most: a reader sends a few per page. */
export const VISITS_PER_MINUTE = 60;
const MINUTE_MILLISECONDS = 60_000;

const counts = new Map<string, number>();
let minuteStart = 0;

/** Counts one measure of the address, and tells whether the address went past its limit. */
export function isOverVisitLimit(address: string, now: number): boolean {
  if (now - minuteStart >= MINUTE_MILLISECONDS) {
    counts.clear();
    minuteStart = now;
  }
  const count = (counts.get(address) ?? 0) + 1;
  counts.set(address, count);
  return count > VISITS_PER_MINUTE;
}
