/** CONV-13: a question refused by a newer version of the site is asked again after one reload, never two in a row. */
import { UnrecognizedActionError } from 'next/dist/client/components/unrecognized-action-error';
import { describe, expect, it, vi } from 'vitest';
import { takeUnsentQuestion, wasPageReloaded } from './unsent-question';

function memoryStore() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
}

const NOW = 1_800_000_000_000;
const QUESTION = 'Quel matelas ?';
const OLD_PAGE = new UnrecognizedActionError('not found');

describe('the unsent question (CONV-13)', () => {
  it('is kept while the page is loaded again, then read once', () => {
    const store = memoryStore();
    const reload = vi.fn();
    expect(wasPageReloaded(OLD_PAGE, QUESTION, { store, now: NOW, reload })).toBe(true);
    expect(reload).toHaveBeenCalledOnce();
    expect(takeUnsentQuestion(store)).toBe(QUESTION);
    expect(takeUnsentQuestion(store)).toBeNull();
  });

  it('refuses a second reload within a minute, and allows it later', () => {
    const store = memoryStore();
    const reload = vi.fn();
    wasPageReloaded(OLD_PAGE, QUESTION, { store, now: NOW, reload });
    expect(wasPageReloaded(OLD_PAGE, QUESTION, { store, now: NOW + 59_000, reload })).toBe(false);
    expect(reload).toHaveBeenCalledOnce();
    expect(wasPageReloaded(OLD_PAGE, QUESTION, { store, now: NOW + 60_000, reload })).toBe(true);
  });

  it('never loads the page again for another error', () => {
    const store = memoryStore();
    const reload = vi.fn();
    const offline = new TypeError('Failed to fetch');
    expect(wasPageReloaded(offline, QUESTION, { store, now: NOW, reload })).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    expect(takeUnsentQuestion(store)).toBeNull();
  });

  it('never loads the page again without a storage', () => {
    const reload = vi.fn();
    const closed = {
      getItem: () => {
        throw new Error('closed');
      },
      setItem: () => {},
      removeItem: () => {},
    };
    for (const store of [null, closed]) {
      expect(wasPageReloaded(OLD_PAGE, QUESTION, { store, now: NOW, reload })).toBe(false);
      expect(takeUnsentQuestion(store)).toBeNull();
    }
    expect(reload).not.toHaveBeenCalled();
  });
});
