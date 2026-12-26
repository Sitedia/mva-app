/**
 * SEO-10, DEC-376: the Markdown version of a sheet: its text whole, its links whole, its context after it, and a size.
 */
import type { GetArticleAnswer, GetDocumentAnswer } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { FALLBACK_SHOPS } from '@/articles/shops';
import { documentMarkdown, sheetMarkdown, type SheetReads } from './markdown-page';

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

function study(strengths: string[]): GetDocumentAnswer {
  return {
    code: 'etude-lea-duster',
    kind: 'etude',
    name: 'Dacia Duster : étude de l’aménagement de Léa',
    updatedOn: '2026-12-26',
    reviewedOn: null,
    description: 'Le Duster de Léa.',
    goal: null,
    sections: [
      { title: 'Un Duster', content: 'Une voiture.', items: [], chip: null },
      { title: 'Le lit', content: 'Un matelas.', items: [], chip: null },
    ],
    products: [],
    fallbackKit: null,
    safety: [],
    themeLinks: [],
    sources: [],
    context: null,
    previous: null,
    next: { kind: 'article', code: 'buee', name: 'La buée' },
    related: [],
    study: { car: 'dacia-duster', observations: 9, strengths, photos: [], illustrates: [] },
  } as unknown as GetDocumentAnswer;
}

function written(strengths: string[]): string {
  return documentMarkdown(study(strengths), {
    siteUrl: SITE,
    links: { language: 'fr', slugs: new Map(), untranslated: [] },
    shops: FALLBACK_SHOPS,
    testimonies: [],
    languages: [],
  });
}

describe('documentMarkdown (SEO-10)', () => {
  it('STUDY-02: lists the strengths of a case study between its introduction and its next chapter', () => {
    expect(written(['Un lit qui se range', 'Une table'])).toContain(
      'Une voiture.\n\n**Les atouts de cet aménagement**\n\n- Un lit qui se range\n- Une table\n\n## Le lit',
    );
  });

  it('STUDY-02: says nothing of the strengths of a page without any', () => {
    expect(written([])).not.toContain('Les atouts');
  });
});
