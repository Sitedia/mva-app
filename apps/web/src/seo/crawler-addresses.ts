/**
 * ANA-15, DEC-401: the name of a robot from its address. The CDN replaces the user agent, so that the site no longer
 * reads the name that a robot gives; but the address reaches it, and these robots publish the networks they come from.
 * The lists are read again once a day, in the memory of the instance; the address itself is never written nor sent.
 */
import { BlockList, isIP } from 'node:net';

/** Where each robot publishes its networks, all in the format of Google. */
const LISTS: [crawler: string, url: string][] = [
  ['Googlebot', 'https://developers.google.com/static/crawling/ipranges/common-crawlers.json'],
  [
    'Google (special)',
    'https://developers.google.com/static/crawling/ipranges/special-crawlers.json',
  ],
  ['bingbot', 'https://www.bing.com/toolbox/bingbot.json'],
  ['GPTBot', 'https://openai.com/gptbot.json'],
  ['OAI-SearchBot', 'https://openai.com/searchbot.json'],
  ['ChatGPT-User', 'https://openai.com/chatgpt-user.json'],
  ['ClaudeBot', 'https://claude.com/crawling/bots.json'],
  ['PerplexityBot', 'https://www.perplexity.com/perplexitybot.json'],
  ['Perplexity-User', 'https://www.perplexity.com/perplexity-user.json'],
  ['MistralAI-User', 'https://mistral.ai/mistralai-user-ips.json'],
  ['Applebot', 'https://search.developer.apple.com/applebot.json'],
  ['DuckDuckBot', 'https://duckduckgo.com/duckduckbot.json'],
  ['CCBot', 'https://index.commoncrawl.org/ccbot.json'],
  ['AhrefsBot', 'https://api.ahrefs.com/v3/public/crawler-ip-ranges'],
];

const ONE_DAY_MS = 86_400_000;
const LIST_TIMEOUT_MS = 5000;

type Networks = { crawler: string; networks: BlockList };

let known: Networks[] = [];
let readAt = 0;

/** The networks known now; the first request of an instance, and one a day, starts their reading without waiting. */
export function crawlerOfAddress(address: string | null, now = Date.now()): string | null {
  if (now - readAt > ONE_DAY_MS) {
    readAt = now;
    void readLists();
  }
  return address ? crawlerIn(known, address) : null;
}

export function crawlerIn(lists: Networks[], address: string): string | null {
  const version = isIP(address);
  if (version === 0) return null;
  const family = version === 6 ? 'ipv6' : 'ipv4';
  return lists.find(({ networks }) => networks.check(address, family))?.crawler ?? null;
}

/** The networks of a published list; an entry in another form is left out. */
export function networksOf(list: unknown): BlockList {
  const networks = new BlockList();
  const { prefixes = [] } = (list ?? {}) as {
    prefixes?: { ipv4Prefix?: string; ipv6Prefix?: string }[];
  };
  for (const { ipv4Prefix, ipv6Prefix } of prefixes) {
    const [network = '', length] = (ipv4Prefix ?? ipv6Prefix ?? '').split('/', 2);
    if (!length || isIP(network) === 0) continue;
    networks.addSubnet(network, Number(length), ipv4Prefix ? 'ipv4' : 'ipv6');
  }
  return networks;
}

/** A list that can't be read keeps the one of the day before, else leaves its robot without a name. */
async function readLists(): Promise<void> {
  const read = await Promise.all(
    LISTS.map(async ([crawler, url]): Promise<Networks | null> => {
      try {
        const answer = await fetch(url, {
          cache: 'no-store',
          signal: AbortSignal.timeout(LIST_TIMEOUT_MS),
        });
        if (answer.ok) return { crawler, networks: networksOf(await answer.json()) };
        console.error(`The networks of ${crawler} could not be read (${answer.status}).`);
      } catch (error) {
        console.error(`The networks of ${crawler} could not be read.`, error);
      }
      return known.find(list => list.crawler === crawler) ?? null;
    }),
  );
  known = read.filter(list => list !== null);
}
