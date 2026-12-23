/**
 * SEC-29: a request that a page of another site made the browser send. Every current browser says so in
 * `Sec-Fetch-Site`; Next.js checks its Server Actions only, not the Route Handlers.
 */
export function isFromAnotherSite(request: Request): boolean {
  const site = request.headers.get('sec-fetch-site');
  return site !== null && site !== 'same-origin';
}
