/**
 * ANA-15, DEC-401: a robot is named by the networks it publishes.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crawlerIn, crawlerOfAddress, networksOf } from './crawler-addresses';

const LIST = {
  creationTime: '2026-12-25T15:55:45.000000',
  prefixes: [
    { ipv6Prefix: '2001:4860:4801:10::/64' },
    { ipv4Prefix: '66.249.64.0/27' },
    { ipv4Prefix: 'not an address/12' },
    { service: 'of another form' },
  ],
};

afterEach(() => vi.unstubAllGlobals());

describe('crawlerIn (ANA-15)', () => {
  const lists = [{ crawler: 'Googlebot', networks: networksOf(LIST) }];

  it('names an address of a published network, in both families', () => {
    expect(crawlerIn(lists, '66.249.64.12')).toBe('Googlebot');
    expect(crawlerIn(lists, '2001:4860:4801:10::2f')).toBe('Googlebot');
  });

  it('names no other address, nor a text that is no address', () => {
    expect(crawlerIn(lists, '66.249.64.40')).toBeNull();
    expect(crawlerIn(lists, '192.0.2.1')).toBeNull();
    expect(crawlerIn(lists, 'unknown')).toBeNull();
    expect(crawlerIn([{ crawler: 'x', networks: networksOf(null) }], '192.0.2.1')).toBeNull();
  });
});

describe('crawlerOfAddress (ANA-15)', () => {
  it('reads the lists once a day, without making the request wait, and survives a list that fails', async () => {
    const fetched = vi.fn((url: string) =>
      url.includes('bingbot')
        ? Promise.reject(new Error('down'))
        : Promise.resolve(Response.json(LIST, { status: url.includes('gptbot') ? 500 : 200 })),
    );
    vi.stubGlobal('fetch', fetched);
    vi.spyOn(console, 'error').mockReturnValue();
    const day = 1_800_000_000_000;
    expect(crawlerOfAddress('66.249.64.12', day)).toBeNull();
    const reads = fetched.mock.calls.length;
    await vi.waitFor(() => expect(crawlerOfAddress('66.249.64.12', day + 1)).toBe('Googlebot'));
    expect(fetched).toHaveBeenCalledTimes(reads);
    expect(crawlerOfAddress(null, day + 2)).toBeNull();
    crawlerOfAddress('66.249.64.12', day + 90_000_000);
    expect(fetched).toHaveBeenCalledTimes(reads * 2);
  });
});
