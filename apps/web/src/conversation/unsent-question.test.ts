/** CONV-13: a question refused by a newer version of the site is asked again after one reload, never two in a row. */
import { describe, expect, it } from 'vitest';
import { wasQuestionKept, takeUnsentQuestion } from './unsent-question';

function memoryStore() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
}

const NOW = 1_800_000_000_000;

describe('the unsent question (CONV-13)', () => {
  it('is kept, then read once', () => {
    const store = memoryStore();
    expect(wasQuestionKept('Quel matelas ?', store, NOW)).toBe(true);
    expect(takeUnsentQuestion(store)).toBe('Quel matelas ?');
    expect(takeUnsentQuestion(store)).toBeNull();
  });

  it('refuses a second reload within a minute, and allows it later', () => {
    const store = memoryStore();
    wasQuestionKept('Quel matelas ?', store, NOW);
    expect(wasQuestionKept('Quel matelas ?', store, NOW + 59_000)).toBe(false);
    expect(wasQuestionKept('Quel matelas ?', store, NOW + 60_000)).toBe(true);
  });

  it('never loads the page again without a storage', () => {
    const closed = {
      getItem: () => {
        throw new Error('closed');
      },
      setItem: () => {},
      removeItem: () => {},
    };
    expect(wasQuestionKept('Quel matelas ?', null, NOW)).toBe(false);
    expect(wasQuestionKept('Quel matelas ?', closed, NOW)).toBe(false);
    expect(takeUnsentQuestion(null)).toBeNull();
    expect(takeUnsentQuestion(closed)).toBeNull();
  });
});
