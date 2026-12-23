/**
 * The known robots, by their user agent (ANA-01): their measures are dropped by the route `/mesure` before they reach
 * the function. The user agent is read there only, never forwarded nor kept.
 */
const ROBOTS =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|curl|wget|python|httpclient|java\//i;

export function isRobot(userAgent: string | null): boolean {
  return !userAgent || ROBOTS.test(userAgent);
}
