/** The addresses that Google publishes for Googlebot: a request with its name from elsewhere is a fake (WATCH-05). */
import { BlockList, isIPv6 } from 'node:net';

const ADDRESSES_URL = 'https://developers.google.com/static/search/apis/ipranges/googlebot.json';
const TIMEOUT_MS = 20_000;

export async function readGooglebotAddresses(): Promise<(address: string) => boolean> {
  const answer = await fetch(ADDRESSES_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!answer.ok) throw new Error(`Google refused its list of addresses (${answer.status}).`);
  const published = (await answer.json()) as {
    prefixes: { ipv4Prefix?: string; ipv6Prefix?: string }[];
  };
  const list = new BlockList();
  for (const { ipv4Prefix, ipv6Prefix } of published.prefixes) {
    const [network, length] = (ipv4Prefix ?? ipv6Prefix ?? '').split('/', 2);
    if (network) list.addSubnet(network, Number(length), ipv4Prefix ? 'ipv4' : 'ipv6');
  }
  return address => list.check(address, isIPv6(address) ? 'ipv6' : 'ipv4');
}
