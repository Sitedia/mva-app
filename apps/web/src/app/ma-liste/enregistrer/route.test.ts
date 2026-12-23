import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_STATE, GEAR_COOKIE, MAX_NOTES, textOfState } from '@/gear-list/gear-state';
import { POST } from './route';

const store = vi.hoisted(() => ({ set: vi.fn(), delete: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: () => Promise.resolve(store) }));

const send = (body: string) =>
  POST(new Request('https://site.test/ma-liste/enregistrer', { method: 'POST', body }));

describe('GLIST-03: /ma-liste/enregistrer', () => {
  beforeEach(() => vi.clearAllMocks());

  it('writes the list in the cookie, for a year', async () => {
    const text = textOfState({ ...EMPTY_STATE, ready: ['briquet'] });
    const response = await send(text);
    expect(response.status).toBe(204);
    const options = { secure: true, sameSite: 'lax', path: '/', maxAge: 365 * 24 * 3600 };
    expect(store.set).toHaveBeenCalledWith(GEAR_COOKIE, text, options);
  });

  it('deletes the cookie of a list back to its start', async () => {
    await send(textOfState(EMPTY_STATE));
    expect(store.delete).toHaveBeenCalledWith(GEAR_COOKIE);
  });

  it('SEC-29: refuses a request that another site made the browser send', async () => {
    const response = await POST(
      new Request('https://site.test/ma-liste/enregistrer', {
        method: 'POST',
        body: textOfState(EMPTY_STATE),
        headers: { 'sec-fetch-site': 'cross-site' },
      }),
    );
    expect(response.status).toBe(403);
    expect(store.delete).not.toHaveBeenCalled();
  });

  it('refuses a body that is no list, or one too long for a cookie', async () => {
    const wrong = await send('{"ready":1}');
    expect(wrong.status).toBe(400);
    const ready = Array.from({ length: 100 }, (_, index) => `un-objet-de-la-liste-${index}`);
    const notes = 'é'.repeat(MAX_NOTES);
    const long = await send(textOfState({ ...EMPTY_STATE, ready, notes }));
    expect(long.status).toBe(413);
    expect(store.set).not.toHaveBeenCalled();
  });
});
