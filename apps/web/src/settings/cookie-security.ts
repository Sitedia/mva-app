/**
 * The attribute `Secure` of a cookie written by the browser. The site is served in HTTPS, where every cookie is
 * secure; a page in HTTP is the workstation seen from a phone of the local network, whose browser refuses a secure
 * cookie: there, the cookie goes without it, so that the choices of the developer are kept as on the site.
 */
export function secureAttribute(): string {
  return globalThis.location?.protocol === 'http:' ? '' : '; Secure';
}
