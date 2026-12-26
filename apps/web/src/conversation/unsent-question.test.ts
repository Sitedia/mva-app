/** CONV-13: a question refused by a newer version of the site is asked again after one reload, never two in a row. */
import { UnrecognizedActionError } from 'next/dist/client/components/unrecognized-action-error';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { takeUnsentQuestion, wasPageReloaded } from './unsent-question';

const QUESTION = 'Quel matelas ?';
const OLD_PAGE = new UnrecognizedActionError('not found');
const reload = vi.fn();

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  });
  vi.stubGlobal('location', { reload });
  vi.useFakeTimers({ now: 1_800_000_000_000 });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  reload.mockClear();
});

describe('the unsent question (CONV-13)', () => {
  it('is kept while the page is loaded again, then read once', () => {
    expect(wasPageReloaded(OLD_PAGE, QUESTION)).toBe(true);
    expect(reload).toHaveBeenCalledOnce();
    expect(takeUnsentQuestion()).toBe(QUESTION);
    expect(takeUnsentQuestion()).toBeNull();
  });

  it('refuses a second reload within a minute, and allows it later', () => {
    wasPageReloaded(OLD_PAGE, QUESTION);
    vi.advanceTimersByTime(59_000);
    expect(wasPageReloaded(OLD_PAGE, QUESTION)).toBe(false);
    expect(reload).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(1000);
    expect(wasPageReloaded(OLD_PAGE, QUESTION)).toBe(true);
  });

  it('never loads the page again for another error', () => {
    expect(wasPageReloaded(new TypeError('Failed to fetch'), QUESTION)).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    expect(takeUnsentQuestion()).toBeNull();
  });

  it('never loads the page again without a storage', () => {
    const closed = {
      getItem: () => {
        throw new Error('closed');
      },
    };
    for (const store of [null, closed]) {
      vi.stubGlobal('sessionStorage', store);
      expect(wasPageReloaded(OLD_PAGE, QUESTION)).toBe(false);
      expect(takeUnsentQuestion()).toBeNull();
    }
    expect(reload).not.toHaveBeenCalled();
  });
});
