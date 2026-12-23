/**
 * The day in France, which sets the quotas and the visitor digest, and the midnight that resets them.
 */

const DAY_FORMAT = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' });
const OFFSET_FORMAT = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Paris',
  timeZoneName: 'longOffset',
});
const DAY_MILLISECONDS = 24 * 60 * 60 * 1000;

/** The date in France, as YYYY-MM-DD. */
export function dayInFrance(now: Date): string {
  return DAY_FORMAT.format(now);
}

/** The next midnight in France. */
export function nextMidnightInFrance(now: Date): Date {
  const [year = 0, month = 1, day = 1] = dayInFrance(now).split('-').map(Number);
  const midnightInUtc = Date.UTC(year, month - 1, day + 1);
  return new Date(midnightInUtc - offsetMilliseconds(new Date(midnightInUtc)));
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MILLISECONDS);
}

// The offset of France from UTC at that time: one hour in winter, two in summer.
function offsetMilliseconds(date: Date): number {
  const name =
    OFFSET_FORMAT.formatToParts(date).find(part => part.type === 'timeZoneName')?.value ?? 'GMT';
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(name);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return (match[1] === '-' ? -minutes : minutes) * 60 * 1000;
}
