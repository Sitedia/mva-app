/** DEC-443: an address that can't be a code answers « not found » without asking the function; an error stays an error. */
import { isKebabCode } from '@mva/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const readArticles = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('./call-site', () => ({ readArticles, inLanguage: () => ({}), callForReader: vi.fn() }));

const { getArticle } = await import('./articles');
const { getDocument } = await import('./documents');
const { getTestimonyTopic } = await import('./testimonies');
const { getPhoto, getRoadtrip } = await import('./travels');

const reads = { getArticle, getDocument, getTestimonyTopic, getPhoto, getRoadtrip };

describe.each(Object.entries(reads))('%s (DEC-443)', (_name, read) => {
  beforeEach(() => {
    readArticles.mockReset();
  });

  it('asks nothing for a code that cannot be one', async () => {
    expect(await read('1')).toBeNull();
    expect(await read('a'.repeat(121))).toBeNull();
    expect(readArticles).not.toHaveBeenCalled();
  });

  it('lets the refusal of a valid code through', async () => {
    readArticles.mockRejectedValue(new Error('400'));
    await expect(read('ab')).rejects.toThrow('400');
  });
});

describe('isKebabCode (DEC-443)', () => {
  it.each(['', '1', 'Photo', 'a--b', '-ab', 'a/b', 'a'.repeat(121)])('refuses « %s »', code => {
    expect(isKebabCode(code)).toBe(false);
  });

  it.each(['ab', '12', 'dormir-dans-sa-voiture', 'a'.repeat(120)])('accepts « %s »', code => {
    expect(isKebabCode(code)).toBe(true);
  });
});
