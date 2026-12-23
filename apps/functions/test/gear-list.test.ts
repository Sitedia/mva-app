/**
 * « Ma liste » (GLIST-01, DEC-330): sent with the French publish-showrooms, kept in its own document, and read by
 * get-gear-list.
 */
import { describe, expect, it } from 'vitest';
import { LANGUAGES, type GearList, type ProblemError } from '@mva/shared';
import * as getGearList from '../src/operations/get-gear-list.js';
import * as publishShowrooms from '../src/operations/publish-showrooms.js';
import { rejectionOf } from './fixtures.js';

const caller = { actor: 'ADMINISTRATOR' as const };

function text(value: string) {
  return Object.fromEntries(
    LANGUAGES.map(language => [language, value]),
  ) as GearList['shelves'][number]['label'];
}

const LAMP = {
  code: 'lampe-frontale',
  label: text('Lampe frontale'),
  isDefault: true,
  article: 'eclairage-camping-voiture',
};

const LIST: GearList = {
  shelves: [
    { code: 'energie-et-eclairage', label: text('Énergie'), stages: ['energie'], items: [LAMP] },
  ],
  wishList: { code: 'selection-materiel-road-trip' },
};

async function publish(gearList: unknown, language = 'fr') {
  const base = { language, shops: [], showrooms: [] };
  const input = publishShowrooms.inputSchema.parse(gearList ? { ...base, gearList } : base);
  return publishShowrooms.execute(input, caller);
}

describe('publish-showrooms: « Ma liste »', () => {
  it('GLIST-01: writes the list of the French command, and get-gear-list reads it', async () => {
    expect(await getGearList.execute({ language: 'fr' })).toEqual({ gearList: null, kit: null });
    const answer = await publish(LIST);
    expect(answer.gearItems).toBe(1);
    expect(await getGearList.execute({ language: 'fr' })).toEqual({ gearList: LIST, kit: null });
  });

  it('GLIST-01: another language writes nothing, and a command without a list keeps the one published', async () => {
    const english = await publish(LIST, 'en');
    expect(english.gearItems).toBe(0);
    expect(await getGearList.execute({ language: 'fr' })).toEqual({ gearList: null, kit: null });
    await publish(LIST);
    await publish(null);
    expect(await getGearList.execute({ language: 'fr' })).toEqual({ gearList: LIST, kit: null });
  });

  it('GLIST-07: answers the kit of the list in the language asked, in French when that language has none', async () => {
    const kit = {
      code: 'selection-materiel-road-trip',
      name: 'Mon matériel de road trip',
      summary: 'Tout le matériel.',
      shop: 'Amazon',
      url: 'https://amzn.to/4eQCkuo',
      useCase: 'road-trip',
      useCaseName: 'Partir en road trip',
      variant: 'complet',
      variantName: 'Complet',
      category: 'organisation',
      categoryName: 'Organisation',
      about: [],
      products: [
        {
          code: 'lampe-nitecore',
          name: 'Lampe frontale',
          phrase: '',
          url: 'https://amzn.to/1',
          shop: 'Amazon',
          sheet: null,
        },
      ],
    };
    const shops = [{ name: 'Amazon', domains: ['amzn.to'], affiliate: true, recommended: true }];
    const command = { shops, showrooms: [], gearList: LIST, selections: [kit] };
    await publishShowrooms.execute(publishShowrooms.inputSchema.parse(command), caller);
    const answer = await getGearList.execute({ language: 'de' });
    expect(answer.kit).toMatchObject({ code: kit.code, url: kit.url });
  });

  it('GLIST-03: refuses an item sent twice', async () => {
    const shelf = LIST.shelves[0];
    const error = await rejectionOf(
      publish({ ...LIST, shelves: [shelf, { ...shelf, code: 'cuisine' }] }),
    );
    expect((error as ProblemError).definition.code).toBe('VALIDATION_FAILED');
  });

  it('GLIST-01: refuses, in the schema, a text without one of the eight languages', () => {
    const { pt: _pt, ...label } = LAMP.label;
    const shelves = [{ ...LIST.shelves[0], items: [{ ...LAMP, label }] }];
    const command = { shops: [], showrooms: [], gearList: { ...LIST, shelves } };
    expect(publishShowrooms.inputSchema.safeParse(command).success).toBe(false);
  });
});
