/**
 * The dates of the articles in French, « 1er novembre 2026 » (PAGE-03). A date of the corpus has no time, so it is
 * read and written in UTC to stay the same day. The structured data need the offset of France (NEWS-02).
 */
const FORMAT = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function frenchDate(isoDate: string): string {
  const text = FORMAT.format(new Date(`${isoDate}T00:00:00Z`));
  return text.replace(/^1 /, '1er ');
}

/**
 * DEC-334: the date of a page in the language of the page, `locale` its `site.locale`. A sheet has a date, a lesson a
 * date with its time: only the day is written.
 */
export function localDate(date: string, locale: string): string {
  const isoDate = date.slice(0, 10);
  return locale === 'fr-FR'
    ? frenchDate(isoDate)
    : new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
        new Date(`${isoDate}T00:00:00Z`),
      );
}

const OFFSET = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Paris',
  timeZoneName: 'longOffset',
});

/**
 * The start of a day of the corpus in the time zone of France, in ISO 8601 with its offset
 * (« 2026-11-13T00:00:00+01:00 »), as the structured data of an article asks for.
 */
export function parisDateTime(isoDate: string): string {
  // The offset of France at noon of that day: a change of time never happens at noon.
  const noon = new Date(`${isoDate}T12:00:00Z`);
  const name = OFFSET.formatToParts(noon).find(part => part.type === 'timeZoneName')?.value;
  const offset = name?.replace('GMT', '') || '+00:00';
  return `${isoDate}T00:00:00${offset}`;
}
