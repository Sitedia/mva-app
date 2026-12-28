/** CHECK-05, DEC-418: the answers in the browser. */
import { describe, expect, it } from 'vitest';
import { eraseAnswers, readAnswers, writeAnswers, type KeptAnswers } from './kept-answers';

function storageOf(text?: string): Storage {
  const values = new Map(text === undefined ? [] : [['mva.layout-check', text]]);
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  } as Storage;
}

describe('the answers kept in the browser', () => {
  it('come back as they were, then are erased', () => {
    const storage = storageOf();
    const kept: KeptAnswers = {
      answers: { car: ['van'], sleepers: ['one-adult'] },
      date: '2026-12-28',
    };
    writeAnswers(storage, kept);
    expect(readAnswers(storage)).toEqual(kept);
    eraseAnswers(storage);
    expect(readAnswers(storage)).toBeNull();
  });

  it('ignore a question or a choice that the site does not have', () => {
    const answers = { sleepers: ['one-adult', 'nobody'], weight: 'C1', other: ['A1'] };
    const storage = storageOf(JSON.stringify({ answers, date: '2026-12-28' }));
    expect(readAnswers(storage)?.answers).toEqual({ sleepers: ['one-adult'] });
  });

  it('are none for a broken text, or without a storage', () => {
    for (const text of ['{', 'null', '[]', '{"date":"2026-12-28"}', '{"answers":{}}']) {
      expect(readAnswers(storageOf(text))).toBeNull();
    }
    expect(readAnswers(null)).toBeNull();
  });

  it('are lost, without an error, when the browser refuses to keep them', () => {
    const full = {
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    } as unknown as Storage;
    expect(() => writeAnswers(full, { answers: {}, date: '2026-12-28' })).not.toThrow();
  });
});
