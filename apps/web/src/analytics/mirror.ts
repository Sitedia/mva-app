/**
 * The copy of a measure of the site for PostHog (ANA-10): the same event, under a PostHog name, without the
 * identifiers of the measure of the site (`visitor`, `visit`, `pageView`), so that the two measures are never joined
 * and the measure of the site stays exempt from consent. A page view takes `page_view`, an identifier drawn for
 * PostHog alone; its snapshots are cumulative, and the last one of a `page_view` is the whole page view.
 */

const EVENT_NAMES: Record<string, string> = {
  page: 'page_visited',
  'product-click': 'product_link_clicked',
  'product-menu': 'product_menu_opened',
};

const IDENTIFIERS = new Set(['kind', 'visitor', 'visit', 'pageView']);

export type PostHogEvent = { event: string; properties: Record<string, unknown> };

const MEASURE_EVENTS = new Set(Object.values(EVENT_NAMES));

/**
 * The properties of an event with the address of the page it measures: a snapshot sent at a change of route leaves when
 * the address is already the one of the next page, and PostHog takes that address. Only the copies of a measure are
 * corrected, and only when the two paths differ, so that `$current_url` keeps the parameters of a campaign.
 */
export function withMeasuredAddress(
  event: string,
  properties: Record<string, unknown>,
  origin: string,
): Record<string, unknown> {
  const path = properties['path'];
  const isSamePage = path === properties['$pathname'];
  return typeof path !== 'string' || isSamePage || !MEASURE_EVENTS.has(event)
    ? properties
    : { ...properties, $pathname: path, $current_url: origin + path };
}

/** The PostHog event of a measure, or null for a kind it doesn't know. */
export function postHogEventOf(
  measure: Record<string, unknown>,
  postHogPageView: string,
): PostHogEvent | null {
  const kind = measure['kind'];
  const event = typeof kind === 'string' ? EVENT_NAMES[kind] : undefined;
  if (!event) return null;
  const properties = Object.fromEntries(
    Object.entries(measure).filter(([name]) => !IDENTIFIERS.has(name)),
  );
  return { event, properties: { ...properties, page_view: postHogPageView } };
}
