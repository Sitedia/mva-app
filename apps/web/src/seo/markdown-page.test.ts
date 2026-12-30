/**
 * SEO-10, DEC-376: the Markdown version of a sheet: its text whole, its links whole, its context after it, and a size.
 */
import type { GetArticleAnswer, LayoutCheck, StandardLayout } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { FALLBACK_SHOPS } from '@/articles/shops';
import { sheetMarkdown, type SheetReads } from './markdown-page';

const SITE = 'https://ma-voiture-amenagee.fr';

const article = {
  code: 'buee',
  title: 'La buée du matin',
  order: 18,
  description: 'Pourquoi les vitres se couvrent de buée.',
  updatedOn: '2026-12-21',
  reviewedOn: '2026-12-22',
  chapters: [
    {
      title: 'D’où vient la buée ?',
      content:
        'De la [respiration](/aerer).\n\n[Un chiffon](produit:chiffon)\n\n[Un seau](produit:seau)\n\n[Le crash test](video:Or6_82bx_qc?t=156)',
      chip: 'Et la nuit ?',
    },
  ],
  productLinks: [
    { code: 'chiffon', name: 'Chiffon microfibre', shop: 'Amazon', url: 'https://amzn.to/x' },
    { code: 'seau', name: 'Seau', shop: 'Decathlon', url: 'https://www.decathlon.fr/p/1' },
  ],
  selections: [],
  vehicleSizes: null,
  safety: [{ rule: 'vitres', text: 'Les vitres restent entrouvertes.', link: '/aerer' }],
  sources: ['Météo-France : https://meteofrance.com'],
  context: {
    knowledge: '### Ce que la base sait aussi\n\n#### La buée ([sa page](/savoir/buee))',
    lexicon: '- hayon : le hayon est la porte du coffre',
  },
  previous: { code: 'aerer', title: '17. L’aération' },
  next: null,
} as unknown as GetArticleAnswer;

function reads(more: Partial<SheetReads> = {}): SheetReads {
  return {
    siteUrl: SITE,
    path: '/guides-pratiques/buee',
    language: 'fr',
    shops: FALLBACK_SHOPS,
    testimonies: [
      { author: 'Rosa', content: 'Rosa essuie ses vitres.', url: 'https://youtu.be/x' },
    ],
    moreTestimonies: [],
    sheetHref: code => `/guides-pratiques/${code}`,
    languages: [{ text: 'English', href: '/en/condensation' }],
    ...more,
  };
}

describe('sheetMarkdown (SEO-10)', () => {
  const text = sheetMarkdown(article, reads());

  it('opens on the title, the address, the review, and the description', () => {
    expect(
      text.startsWith(`# 18. La buée du matin\n\n- Page : ${SITE}/guides-pratiques/buee\n`),
    ).toBe(true);
    expect(text).toContain('- Relue par Cédric le 22 décembre 2026');
    expect(text).toContain('Pourquoi les vitres se couvrent de buée.');
  });

  it('PUB-30: gives the summary of the sheet after its description, its paragraphs in one quotation', () => {
    const summary = 'L’air chaud touche une vitre froide.\n\nUne vitre entrouverte suffit.';
    expect(sheetMarkdown({ ...article, summary }, reads())).toContain(
      'Pourquoi les vitres se couvrent de buée.\n\n> L’air chaud touche une vitre froide.\n>\n> Une vitre entrouverte suffit.\n\n',
    );
    expect(sheetMarkdown({ ...article, summary: null }, reads())).not.toContain('\n> ');
  });

  it('writes the links whole, and the first tile of a group with its partnership', () => {
    expect(text).toContain(`[respiration](${SITE}/guides-pratiques/aerer)`);
    expect(text).toContain(
      'Produit : Chiffon microfibre (Amazon) https://amzn.to/x (Lien partenaire, peut générer une commission)',
    );
    expect(text).not.toContain('Seau');
    expect(text).toContain('[Le crash test](https://www.youtube.com/watch?v=Or6_82bx_qc&t=156s)');
    expect(text).not.toMatch(/\]\((?:\/|produit:|kit:|video:)/);
  });

  it('gives the safety rules with their sources, then the philosophy, the same on every page, before the text (DEC-390)', () => {
    const order = [
      '## La sécurité en voiture aménagée',
      '- Vitres toujours entrouvertes : environ 1,5 cm',
      'https://www.adac.de/',
      '## La philosophie du site, le « No-kit »',
      '## D’où vient la buée ?',
    ].map(part => text.indexOf(part));
    expect(order).not.toContain(-1);
    expect(order).toEqual(order.toSorted((first, second) => first - second));
  });

  it('gives the warnings, the testimonies and the sources, then the context, the lexicon, and the links', () => {
    const order = [
      '## Sécurité\n',
      '## Témoignages',
      '- Rosa (https://youtu.be/x) : Rosa',
      '## Sources',
      '*Écrit par un passionné.*',
      '## Contexte de la base',
      `(${SITE}/savoir/buee)`,
      '### Lexique',
      '## Pour aller plus loin',
      'Et la nuit ?',
      `[English](${SITE}/en/condensation)`,
    ];
    const places = order.map(part => text.indexOf(part));
    expect(places).not.toContain(-1);
    expect(places).toEqual(places.toSorted((first, second) => first - second));
  });

  it('cuts the testimonies, then the lexicon, never the text', () => {
    const testimonies = Array.from({ length: 40 }, (_, index) => ({
      author: `Voyageur ${index}`,
      content: 'a'.repeat(1000),
      url: null,
    }));
    const long = sheetMarkdown(article, reads({ testimonies }));
    expect(long.length).toBeLessThan(31_000);
    expect(long).toContain('Voyageur 20');
    expect(long).not.toContain('Voyageur 39');
    expect(long).toContain('## Contexte de la base');
  });

  it('says nothing of the context in a page that has none', () => {
    expect(sheetMarkdown({ ...article, context: null }, reads())).not.toContain('Contexte');
  });
});

const check = (fields: Partial<LayoutCheck>): LayoutCheck => ({
  criterion: 'length',
  status: 'possible',
  value: 1.8,
  note: null,
  versions: [],
  minimum: null,
  sources: [],
  load: null,
  ...fields,
});
const bed = (fields: Partial<StandardLayout>): StandardLayout => ({
  layout: 'deux-places-arriere',
  variant: 'pont',
  kit: null,
  budget: null,
  status: 'possible',
  lesson: null,
  gear: [],
  mattresses: [],
  checks: [check({})],
  ...fields,
});
const withBeds = (layouts: StandardLayout[]) =>
  sheetMarkdown(
    { ...article, vehicleSizes: { configurations: [], common: null, layouts } },
    reads(),
  );

describe('the beds of a vehicle in Markdown (DEC-419, DEC-429)', () => {
  const seat = bed({
    layout: 'une-place-passager',
    status: 'impossible',
    checks: [check({ criterion: 'seat', status: 'impossible', value: null, load: 50 })],
  });
  const low = bed({
    status: 'impossible',
    checks: [check({ criterion: 'headroom', status: 'impossible', value: 0.62, minimum: 0.65 })],
  });
  const GUIDE = 'Mesurez votre voiture en 2 minutes';

  it('writes the beds that fit, then the ones that are not recommended, with their reason', () => {
    const text = withBeds([bed({}), seat]);
    const order = [
      '### Les configurations possibles',
      ': Deux places à l’arrière',
      'le matelas va du dos des sièges avant au hayon',
      '### Les configurations non recommandées',
      'Siège passager limité à 50 kg.',
      'Les configurations présentées plus haut conviennent mieux.',
    ].map(part => text.indexOf(part));
    expect(order).not.toContain(-1);
    expect(order).toEqual(order.toSorted((first, second) => first - second));
    expect(text).not.toContain(GUIDE);
  });

  it('says the sizes of the mattress, with who measured them', () => {
    const sources = [
      { name: 'Citroën', url: null },
      { name: 'ADAC', url: 'https://www.adac.de' },
    ];
    const text = withBeds([bed({ checks: [check({ value: 1.92, sources })] })]);
    expect(text).toContain('- Longueur du matelas : 1,92 m (Sources : Citroën, ADAC)');
  });

  it('says that no bed is recommended, without a chapter of the possible ones', () => {
    const text = withBeds([low]);
    expect(text).not.toContain('Les configurations possibles');
    expect(text).toContain('environ 0,57 m au-dessus du matelas');
    expect(text).toContain('Aucun lit n’est recommandé dans cette voiture.');
    expect(text).toContain(GUIDE);
  });

  it('says that no bed is known without any layout, nor any reason', () => {
    const text = withBeds([bed({ status: 'a-verifier', checks: [] })]);
    expect(text).toContain('### Les configurations possibles');
    expect(text).not.toContain('non recommandées');
    expect(text).toContain(GUIDE);
  });
});
