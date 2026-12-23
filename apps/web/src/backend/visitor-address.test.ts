import { describe, expect, it } from 'vitest';
import { visitorAddressOf } from './visitor-address';

const addressOf = (forwarded: string) =>
  visitorAddressOf(new Headers({ 'x-forwarded-for': forwarded }));

describe('visitorAddressOf (SEC-40)', () => {
  it('reads the address that App Hosting appended, whatever the caller wrote before it', () => {
    const appended = '198.51.100.7,35.219.200.97,66.249.81.37';
    expect(addressOf(appended)).toBe('198.51.100.7');
    expect(addressOf(`6.6.6.6, 5.5.5.5,${appended}`)).toBe('198.51.100.7');
  });

  it('takes the first address without the proxies, and none without the header', () => {
    expect(addressOf('127.0.0.1')).toBe('127.0.0.1');
    expect(visitorAddressOf(new Headers())).toBeNull();
  });

  it('counts the addresses of one IPv6 connection as one visitor', () => {
    const proxies = ',35.219.200.97,66.249.81.37';
    const network = '2001:db8:1:2::/64';
    expect(addressOf(`2001:db8:1:2:aaaa:bbbb:cccc:dddd${proxies}`)).toBe(network);
    expect(addressOf(`2001:0DB8:1:2::1${proxies}`)).toBe(network);
    expect(addressOf(`2001:db8::1${proxies}`)).toBe('2001:db8:0:0::/64');
  });
});
