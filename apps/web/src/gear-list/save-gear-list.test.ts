/** GLIST-03, GLIST-09: the last state of the list, kept in the page for the window that opens again. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { latestGearList, saveGearList, saveGearListSoon } from './save-gear-list';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('latestGearList (GLIST-09)', () => {
  it('keeps the last state as soon as it changes, before the cookie is written', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
    const checked = { ready: ['matelas'], notes: '' };
    saveGearList(checked);
    expect(latestGearList()).toEqual(checked);
    const written = { ready: ['matelas'], notes: 'Un oreiller' };
    saveGearListSoon(written);
    expect(latestGearList()).toEqual(written);
  });
});
