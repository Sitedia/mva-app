/**
 * SEC-40: the address of the visitor. App Hosting appends it to `X-Forwarded-For`, then its two proxies: what comes
 * before was written by the caller, who could otherwise take a new address, and a new quota, at each request (measured
 * on DEV on 2026-12-23). A request that didn't come through these proxies (the workstation) has a shorter list, whose
 * first address is the only one known.
 */
const PROXY_COUNT = 2;

export function visitorAddressOf(headers: Pick<Headers, 'get'>): string | null {
  const address = wholeAddressOf(headers);
  return address ? networkOf(address) : null;
}

/** The same address, whole: only to compare it with the networks of the robots (ANA-15). */
export function wholeAddressOf(headers: Pick<Headers, 'get'>): string | null {
  const addresses = (headers.get('x-forwarded-for') ?? '')
    .split(',')
    .map(address => address.trim())
    .filter(Boolean);
  return addresses.at(-1 - PROXY_COUNT) ?? addresses[0] ?? null;
}

/** One connection holds a whole /64 of IPv6 addresses: its first four groups identify the visitor. */
function networkOf(address: string): string {
  if (!address.includes(':') || address.includes('.')) return address;
  const [start = '', end = ''] = address.toLowerCase().split('::', 2);
  const head = start.split(':').filter(Boolean);
  const tail = end.split(':').filter(Boolean);
  const zeros = Array.from({ length: Math.max(0, 8 - head.length - tail.length) }, () => '0');
  const groups = [...head, ...zeros, ...tail].slice(0, 4);
  return `${groups.map(group => group.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}
