import { LANGUAGES, type GearList, type Language } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { shelvesView } from './gear-view';

const inEveryLanguage = (text: string) =>
  Object.fromEntries(LANGUAGES.map(language => [language, `${text} ${language}`])) as Record<
    Language,
    string
  >;

const LIST: GearList = {
  shelves: [
    {
      code: 'couchage',
      label: inEveryLanguage('Couchage'),
      stages: ['dormir'],
      items: [
        {
          code: 'matelas',
          label: inEveryLanguage('Matelas'),
          isDefault: true,
          article: 'choisir-matelas',
        },
      ],
    },
  ],
  wishList: null,
};

describe('« Ma liste » in a language', () => {
  it('GLIST-02: shows the texts and the sheets of the language of the page, German included', () => {
    const slugs = new Map([['choisir-matelas', 'matratze-waehlen']]);
    const item = shelvesView(LIST, 'de', slugs)[0]?.items[0];
    expect(item?.label).toBe('Matelas de');
    expect(item?.sheet).toBe('/de/matratze-waehlen');
  });
});
