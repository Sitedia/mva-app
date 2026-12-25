/**
 * DEC-395, DEC-396: the publication of the translations of a language, kept in memory for a minute, and the former
 * document of every language, read until the first publication by language.
 */
import { DocumentReference, getFirestore } from 'firebase-admin/firestore';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  readTranslationPublication,
  writeTranslationPublications,
} from '../src/firestore/translations.js';

function publications() {
  return getFirestore().collection('publications');
}

/** Writes as another instance does, without emptying the memory of this one: a sheet named by its slug. */
async function publishElsewhere(code: string): Promise<void> {
  await publications()
    .doc('translations-en')
    .set({ items: [{ code }], glossary: null });
}

async function codesRead(): Promise<string[]> {
  const { items } = await readTranslationPublication('en');
  return items.map(item => item.code);
}

afterEach(() => vi.restoreAllMocks());

describe('the publication of the translations in memory', () => {
  it('DEC-395: the requests that arrive together share one read', async () => {
    await publishElsewhere('first');
    const reads = vi.spyOn(DocumentReference.prototype, 'get');
    await Promise.all([codesRead(), codesRead(), codesRead()]);
    expect(reads).toHaveBeenCalledTimes(1);
  });

  it('DEC-395: a publication by another instance is seen after a minute', async () => {
    const start = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(start);
    await publishElsewhere('first');
    expect(await codesRead()).toEqual(['first']);
    await publishElsewhere('second');
    clock.mockReturnValue(start + 59_999);
    expect(await codesRead()).toEqual(['first']);
    clock.mockReturnValue(start + 60_000);
    expect(await codesRead()).toEqual(['second']);
  });

  it('DEC-395: a publication by this instance is seen at once', async () => {
    await publishElsewhere('first');
    expect(await codesRead()).toEqual(['first']);
    await writeTranslationPublications(
      new Map([['en', { items: [], glossary: null }]]),
      new Date(),
    );
    expect(await codesRead()).toEqual([]);
  });

  it('DEC-395: a failed read is not kept', async () => {
    await publishElsewhere('first');
    vi.spyOn(DocumentReference.prototype, 'get').mockRejectedValueOnce(new Error('unavailable'));
    await expect(readTranslationPublication('en')).rejects.toThrow('unavailable');
    expect(await codesRead()).toEqual(['first']);
  });
});

describe('the former document of every language', () => {
  it('DEC-396: is read by language until the first publication, which removes it', async () => {
    const former = publications().doc('translations');
    await former.set({
      items: [
        { language: 'en', code: 'the-mattress' },
        { language: 'de', code: 'die-matratze' },
      ],
      glossaries: [{ language: 'de' }, { language: 'en' }],
    });
    expect(await readTranslationPublication('en')).toEqual({
      items: [{ language: 'en', code: 'the-mattress' }],
      glossary: { language: 'en' },
    });

    await writeTranslationPublications(new Map(), new Date());
    const removed = await former.get();
    expect(removed.exists).toBe(false);
    expect(await codesRead()).toEqual([]);
  });
});
