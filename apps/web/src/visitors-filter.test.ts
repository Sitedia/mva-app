/** SEC-43: who enters DEV. The addresses are those of the documentation (RFC 5737, RFC 3849). */
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { config, proxy } from './proxy';
import { refuseStranger } from './visitors-filter';

const GOOGLE = '35.219.200.97, 192.0.2.1';

function visit(forwarded: string): NextRequest {
  return new NextRequest('https://dev.example.org/', {
    headers: { 'x-forwarded-for': forwarded },
  });
}

afterEach(() => vi.unstubAllEnvs());

describe('refuseStranger', () => {
  it('SEC-43: lets the allowed addresses in, and refuses the others', () => {
    vi.stubEnv('ALLOWED_ADDRESSES', '203.0.113.7, 2001:db8:1:2::/64');
    expect(refuseStranger(visit(`203.0.113.7, ${GOOGLE}`))).toBeNull();
    expect(refuseStranger(visit(`2001:db8:1:2:aaaa::1, ${GOOGLE}`))).toBeNull();
    expect(refuseStranger(visit(`203.0.113.8, ${GOOGLE}`))?.status).toBe(403);
  });

  it('SEC-43: ignores an address written by the caller', () => {
    vi.stubEnv('ALLOWED_ADDRESSES', '203.0.113.7');
    expect(refuseStranger(visit(`203.0.113.7, 198.51.100.9, ${GOOGLE}`))?.status).toBe(403);
  });

  it('SEC-43: a missing or empty setting closes the site, and `*` opens it', () => {
    vi.stubEnv('ALLOWED_ADDRESSES', undefined);
    expect(refuseStranger(visit(`203.0.113.7, ${GOOGLE}`))?.status).toBe(403);
    vi.stubEnv('ALLOWED_ADDRESSES', '');
    expect(refuseStranger(visit(''))?.status).toBe(403);
    vi.stubEnv('ALLOWED_ADDRESSES', '*');
    expect(refuseStranger(visit(`203.0.113.7, ${GOOGLE}`))).toBeNull();
  });

  it('SEC-43: comes before everything else of the proxy, and no header skips the proxy', () => {
    vi.stubEnv('ALLOWED_ADDRESSES', '203.0.113.7');
    expect(proxy(visit(`198.51.100.9, ${GOOGLE}`)).status).toBe(403);
    expect(config.matcher.some(rule => typeof rule === 'object')).toBe(false);
  });
});
