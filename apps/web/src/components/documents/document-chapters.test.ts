/**
 * DOC-12: the text of a document as the chapters of an article: its sections as lists, or as the prose of a lesson
 * (DEC-273), its products not yet tiled as tiles; the testimonies of a page of a theme as quotes (DEC-287).
 */
import { describe, expect, it } from 'vitest';
import type { GetDocumentAnswer } from '@mva/shared';
import { documentChapters, hrefOf, testimonyBlocks } from './document-chapters';

function document(more: Partial<GetDocumentAnswer> = {}): GetDocumentAnswer {
  return {
    code: 'vent',
    kind: 'lecon',
    fiche: null,
    themeLinks: [],
    name: 'Le vent',
    title: 'Le vent en voiture aménagée',
    description: 'Par vent fort, le spot compte.',
    indexable: true,
    pillar: { slug: 'choisir-son-spot', order: 37, label: 'Le choix du spot' },
    next: { kind: 'document', code: 'orage', name: "L'orage" },
    goal: null,
    summary: null,
    sections: [
      {
        title: 'Points clés',
        content: null,
        items: ['Un muret *coupe* les rafales'],
        chip: 'Et pour ma voiture ?',
      },
      { title: 'Astuces', content: null, items: ['Se garer nez au vent'], chip: null },
    ],
    testimonies: [],
    testimonyCount: 0,
    related: [],
    products: [],
    sources: [],
    safety: [],
    updatedOn: '2026-11-27',
    ...more,
  } as GetDocumentAnswer;
}

describe('hrefOf (DEC-325)', () => {
  it('leads to the page of the language, or to the French page of a document that has none in it', () => {
    const links = { language: 'nl' as const, slugs: new Map(), untranslated: ['orage'] };
    expect(hrefOf({ kind: 'document', code: 'vent' }, links)).toBe('/nl/kennis/vent');
    expect(hrefOf({ kind: 'document', code: 'orage' }, links)).toBe('/savoir/orage');
  });
});

describe('documentChapters (DOC-12)', () => {
  it('writes each section as a list, its marks of Markdown kept as characters', () => {
    expect(documentChapters(document(), 'fr')).toEqual([
      {
        id: 'section-1',
        title: 'Points clés',
        content: String.raw`- Un muret \*coupe\* les rafales`,
        blocks: [],
        chip: 'Et pour ma voiture ?',
      },
      {
        id: 'section-2',
        title: 'Astuces',
        content: '- Se garer nez au vent',
        blocks: [],
        chip: null,
      },
    ]);
  });

  it('DEC-273: writes the prose of a lesson as is, with its chip, and tiles only the products not in its text', () => {
    const lesson =
      'Un muret **coupe** les rafales : [le spot](/savoir/spot).\n\n[La sangle](produit:sangle-a-cliquet)';
    const chapters = documentChapters(
      document({
        sections: [
          { title: 'Se garer à l’abri', content: lesson, items: [], chip: 'Et sous l’orage ?' },
        ],
        products: [
          { code: 'sangle-a-cliquet', name: 'La sangle' },
          { code: 'cale-de-roue', name: 'La cale' },
        ] as GetDocumentAnswer['products'],
      }),
      'fr',
    );
    expect(chapters[0]).toMatchObject({ content: lesson, chip: 'Et sous l’orage ?' });
    expect(chapters.map(chapter => chapter.title)).toEqual(['Se garer à l’abri', 'Le matériel']);
    expect(chapters[1]?.content).toBe('[La cale](produit:cale-de-roue)');
    const allTiled = documentChapters(
      document({
        sections: [{ title: 'Se garer à l’abri', content: lesson, items: [], chip: null }],
        products: [
          { code: 'sangle-a-cliquet', name: 'La sangle' },
        ] as GetDocumentAnswer['products'],
      }),
      'fr',
    );
    expect(allTiled).toHaveLength(1);
  });

  it('DEC-287: a page of testimonies shows its testimonies as quotes, out of its chapters', () => {
    const testimonies: GetDocumentAnswer['testimonies'] = [
      {
        code: 't1',
        author: 'Cédric',
        country: null,
        own: true,
        content: 'Je dors bercé.',
        source: null,
        url: null,
        caution: null,
      },
      {
        code: 't2',
        author: 'Rosa',
        // TESTI-14: a testimony told abroad names its country after its author.
        country: 'Japon',
        own: false,
        content: 'Rosa dort avec une planche.',
        source: 'YouTube',
        url: 'https://example.org',
        caution: { subject: 'La planche', article: 'planche' },
      },
    ];
    const page = document({ kind: 'temoignages', goal: 'Le vent se prépare.', testimonies });
    expect(documentChapters(page, 'fr').map(chapter => chapter.title)).toEqual([
      'Points clés',
      'Astuces',
    ]);
    expect(testimonyBlocks(page)).toEqual([
      { type: 'experience', text: 'Je dors bercé.' },
      {
        type: 'testimony',
        author: 'Rosa (Japon)',
        source: 'YouTube',
        url: 'https://example.org',
        content: 'Rosa dort avec une planche.',
        caution: { subject: 'La planche', slug: 'planche' },
      },
    ]);
  });
});
