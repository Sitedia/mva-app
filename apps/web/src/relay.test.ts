import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';
import { proxy } from './proxy';

const PRIVATE = { cookie: '__session=secret; ma-liste=notes', authorization: 'Bearer secret' };

function relayed(path: string) {
  vi.stubEnv('NEXT_PUBLIC_FIREBASE_CONFIG', '{"projectId":"demo-mva"}');
  const request = new NextRequest(`https://site.test${path}`, {
    headers: { ...PRIVATE, 'content-type': 'text/plain' },
  });
  return proxy(request);
}

describe('relay (SEC-37)', () => {
  it.each([
    ['/relais/e/?ip=1', 'https://eu.i.posthog.com/e/?ip=1'],
    ['/relais/static/recorder.js', 'https://eu-assets.i.posthog.com/static/recorder.js'],
    ['/__/auth/handler?a=1', 'https://demo-mva.firebaseapp.com/__/auth/handler?a=1'],
  ])('sends %s to its host, without the session of the reader', (path, target) => {
    const response = relayed(path);
    expect(response.headers.get('x-middleware-rewrite')).toBe(target);
    const sent = response.headers.get('x-middleware-override-headers')?.split(',');
    expect(sent).toContain('content-type');
    expect(sent).not.toContain('cookie');
    expect(sent).not.toContain('authorization');
  });

  it('never leaves the hosts it names', () => {
    const target = relayed('/relais//example.com/x').headers.get('x-middleware-rewrite');
    expect(new URL(target ?? '').host).toBe('eu.i.posthog.com');
  });
});
