/**
 * The command publish-documents and the queries list-documents, get-document, and search-documents of the « Base
 * documentaire » (publication specification, section 9).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import {
  DOCUMENTS_PAGE_SIZE,
  ProblemError,
  type ContentLanguage,
  type PublishDocumentsInput,
  type PublishedDocument,
} from '@mva/shared';
import { readContextPage } from '../src/articles/context-page.js';
import { forgetComplianceRules } from '../src/firestore/compliance-rules.js';
import { readDocument, readVideoPagesShowing, writeDocuments } from '../src/firestore/documents.js';
import { readAnswerVideos } from '../src/operations/ask-question.js';
import { readEvents } from '../src/firestore/events.js';
import * as getDocument from '../src/operations/get-document.js';
import * as ingestComplianceRules from '../src/operations/ingest-compliance-rules.js';
import * as listDocumentDates from '../src/operations/list-document-dates.js';
import * as listDocuments from '../src/operations/list-documents.js';
import * as listSheetLessons from '../src/operations/list-sheet-lessons.js';
import * as publishDocuments from '../src/operations/publish-documents.js';
import * as searchDocuments from '../src/operations/search-documents.js';
import { loadKnowledge, publishSelections, rejectionOf, selection } from './fixtures.js';

/** DEC-303: a request of the corpus; its language is French when absent. */
type PublishDocumentsRequest = Omit<PublishDocumentsInput, 'language'> & {
  language?: ContentLanguage;
};

const caller = { actor: 'ADMINISTRATOR' as const };
const visitor = { actor: 'SITE' as const, visitorAddress: '203.0.113.7' };

function documentOf(code: string, rank: number, more: Partial<PublishedDocument> = {}) {
  const [product] = selection('Amazon').products;
  if (!product) throw new Error('The fixture of a list holds a product.');
  return {
    code,
    kind: 'lecon',
    formerCodes: [],
    video: null,
    transcript: [],
    shows: [],
    shownOn: [],
    caution: null,
    study: null,
    photo: null,
    image: null,
    fallbackKit: null,
    fiche: null,
    entities: [],
    vehicle: false,
    name: `Le document ${code}`,
    title: `Document ${code}`,
    description: `La description de ${code}.`,
    indexable: true,
    rank,
    pillar: { slug: 'dormir-sous-la-pluie', order: 12, label: 'La pluie' },
    previous: null,
    next: { kind: 'article', code: 'dormir-sous-la-pluie', name: 'Dormir sous la pluie' },
    goal: null,
    summary: null,
    sections: [
      {
        title: 'Points clés',
        content: null,
        items: [`Le premier point de ${code}.`],
        chip: null,
      },
    ],
    testimonies: [],
    testimonyCount: 0,
    themeLinks: [],
    related: [],
    products: [{ ...product, selections: ['selection-toilettes-debutant', 'selection-absente'] }],
    sources: [],
    method: null,
    reviewedOn: null,
    context: null,
    languages: [],
    slugs: {},
    untranslatedLinks: [],
    ...more,
  } satisfies PublishedDocument;
}

function documents(): PublishDocumentsRequest {
  return {
    force: false,
    documents: [
      documentOf('toit-panoramique', 2, {
        goal: 'Le toit panoramique apporte plus de contraintes.',
      }),
      documentOf('aeration', 1),
      documentOf('brouillon', 0, { indexable: false }),
    ],
  };
}

/** Two publications in the same millisecond would give the same date. */
function pause(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 5));
}

async function publish(input: PublishDocumentsRequest) {
  return publishDocuments.execute(publishDocuments.inputSchema.parse(input), caller);
}

function isAccepted(document: unknown): boolean {
  return publishDocuments.inputSchema.safeParse({ documents: [document] }).success;
}

async function expectProblem(promise: Promise<unknown>, code: string) {
  const error = await rejectionOf(promise);
  expect(error).toBeInstanceOf(ProblemError);
  expect((error as ProblemError).definition.code).toBe(code);
  return error as ProblemError;
}

describe('publish-documents', () => {
  it('DOC-01, DOC-03: adds, changes, removes, and appends one event per change', async () => {
    const first = await publish(documents());
    expect(first).toEqual({
      added: ['toit-panoramique', 'aeration', 'brouillon'],
      changed: [],
      removed: [],
      unchanged: 0,
    });
    const next = documents();
    next.documents = next.documents.filter(document => document.code !== 'brouillon');
    const [toit] = next.documents;
    if (toit) toit.name = 'Le toit vitré';
    const second = await publish({ ...next, force: true });
    expect(second).toEqual({
      added: [],
      changed: ['toit-panoramique'],
      removed: ['brouillon'],
      unchanged: 1,
    });
    const events = await readEvents({ types: ['DocumentsPublishedEvent'], limit: 10 });
    expect(events.items).toHaveLength(2);
    expect(events.items[1]?.payload).toMatchObject({ removed: ['brouillon'], force: true });
  });

  it('DOC-03, DOC-04: the same state twice changes nothing, appends no event, and keeps the date', async () => {
    await publish(documents());
    const before = await getDocument.execute({ language: 'fr', code: 'aeration' });
    const second = await publish(documents());
    expect(second).toEqual({ added: [], changed: [], removed: [], unchanged: 3 });
    const events = await readEvents({ types: ['DocumentsPublishedEvent'], limit: 10 });
    expect(events.items).toHaveLength(1);
    const after = await getDocument.execute({ language: 'fr', code: 'aeration' });
    expect(after.updatedOn).toBe(before.updatedOn);
  });

  it('DOC-04, DEC-311: the date of the text changes with its text only, the date of the document with any change', async () => {
    await publish(documents());
    const first = await readDocument('fr', 'aeration');
    await pause();
    const computed = documents();
    const aeration = computed.documents[1];
    if (!aeration) throw new Error('The fixture holds the document aeration.');
    aeration.testimonyCount = 4;
    await publish(computed);
    const second = await readDocument('fr', 'aeration');
    expect(second?.updatedOn).not.toBe(first?.updatedOn);
    expect(second?.editedOn).toBe(first?.editedOn);
    const page = await getDocument.execute({ language: 'fr', code: 'aeration' });
    expect(page.updatedOn).toBe(first?.editedOn);
    await pause();
    aeration.description = 'Une nouvelle description.';
    await publish(computed);
    const third = await readDocument('fr', 'aeration');
    expect(third?.editedOn).not.toBe(first?.editedOn);
    const dates = await listDocumentDates.execute({ language: 'fr' });
    expect(dates.items.find(item => item.code === 'aeration')?.updatedOn).toBe(third?.editedOn);
  });

  it('DEC-311: a document stored before the date of its text keeps its date when only the parts around its text change', async () => {
    const stored = {
      ...documentOf('ancien', 0),
      contentDigest: 'digest',
      updatedOn: '2026-11-30T10:00:00.000Z',
      line: 'Ligne',
    };
    await writeDocuments('fr', [stored], []);
    await publish({ force: true, documents: [documentOf('ancien', 0, { testimonyCount: 3 })] });
    const document = await readDocument('fr', 'ancien');
    expect(document?.editedOn).toBe('2026-11-30T10:00:00.000Z');
    expect(document?.updatedOn).not.toBe('2026-11-30T10:00:00.000Z');
  });

  it('DOC-03: refuses to remove more than 10% of the documents without force', async () => {
    await publish(documents());
    const emptied = { force: false, documents: [] };
    const error = await expectProblem(publish(emptied), 'DOCUMENT_REMOVAL_LIMIT_EXCEEDED');
    expect(error.parameters).toMatchObject({ count: 3, published: 3 });
    const forced = await publish({ ...emptied, force: true });
    expect(forced.removed).toHaveLength(3);
  });

  it('DOC-02: the schema refuses an unknown field, a long title, a summary in Markdown, more than three products, an empty section', () => {
    const [model] = documents().documents;
    if (!model) throw new Error('The fixture is complete.');
    const markdown = 'Un résumé avec un **gras** au milieu du texte, assez long.';
    const products = [...model.products, ...model.products, ...model.products, ...model.products];
    const empty = { title: 'Vide', content: null, items: [], chip: null };
    expect(isAccepted(model)).toBe(true);
    expect(isAccepted({ ...model, image: 'photo' })).toBe(false);
    expect(isAccepted({ ...model, title: 'T'.repeat(71) })).toBe(false);
    expect(isAccepted({ ...model, summary: markdown })).toBe(false);
    expect(isAccepted({ ...model, products })).toBe(false);
    expect(isAccepted({ ...model, products: products.slice(0, 3) })).toBe(true);
    expect(isAccepted({ ...model, sections: [empty] })).toBe(false);
    // DEC-273: a document of before the lessons, without entities nor content, is still accepted.
    const { entities: _entities, ...former } = model;
    expect(
      isAccepted({ ...former, sections: [{ title: 'Points clés', items: ['Un point.'] }] }),
    ).toBe(true);
  });

  it('DOC-02, DEC-287: the kinds, the former codes, the sheet, the theme links, and the raised limits', () => {
    const [model] = documents().documents;
    if (!model) throw new Error('The fixture is complete.');
    const {
      kind: _kind,
      formerCodes: _former,
      fiche: _fiche,
      themeLinks: _links,
      ...before
    } = model;
    expect(publishDocuments.inputSchema.parse({ documents: [before] }).documents[0]).toMatchObject({
      kind: 'lecon',
      formerCodes: [],
      fiche: null,
      themeLinks: [],
    });
    const testimony = {
      code: 'temoignage-rosa-hiver',
      author: 'Rosa',
      own: false,
      content: 'Rosa dort sous une couette.',
      source: 'YouTube',
      url: 'https://example.org/video',
      caution: null,
    };
    const link = { kind: 'temoignages', code: 'temoignages-hiver', name: "l'hiver", count: 40 };
    const longSection = { title: 'Long', content: 'a'.repeat(12_000), items: [], chip: null };
    expect(isAccepted({ ...model, kind: 'temoignages' })).toBe(true);
    expect(isAccepted({ ...model, kind: 'galerie' })).toBe(false);
    expect(isAccepted({ ...model, formerCodes: ['ancienne-lecon'] })).toBe(true);
    expect(isAccepted({ ...model, formerCodes: ['Ancienne'] })).toBe(false);
    expect(isAccepted({ ...model, fiche: { code: 'dormir-l-hiver', name: 'L’hiver' } })).toBe(true);
    expect(isAccepted({ ...model, themeLinks: [link, { ...link, kind: 'vecus' }] })).toBe(true);
    expect(isAccepted({ ...model, themeLinks: [link, link, link] })).toBe(false);
    expect(
      isAccepted({ ...model, testimonies: Array.from({ length: 100 }, () => testimony) }),
    ).toBe(true);
    expect(
      isAccepted({ ...model, testimonies: Array.from({ length: 101 }, () => testimony) }),
    ).toBe(false);
    expect(isAccepted({ ...model, sections: [longSection] })).toBe(true);
    const tooLong = { ...longSection, content: 'a'.repeat(12_001) };
    expect(isAccepted({ ...model, sections: [tooLong] })).toBe(false);
  });

  it('DOC-02: refuses a code sent twice', async () => {
    const input = documents();
    const [first] = input.documents;
    if (first) input.documents.push(first);
    const error = await expectProblem(publish(input), 'VALIDATION_FAILED');
    expect(error.violations.map(violation => violation.message)).toEqual([
      'Document toit-panoramique is sent twice.',
    ]);
  });
});

describe('list-documents and get-document', () => {
  it('DOC-06: the indexable documents in their order, as tiles, by pages', async () => {
    await publish(documents());
    const answer = await listDocuments.execute({ language: 'fr', page: 1 });
    expect(answer).toMatchObject({ page: 1, pageCount: 1, total: 2 });
    expect(answer.items.map(item => item.code)).toEqual(['aeration', 'toit-panoramique']);
    expect(answer.items[0]).toEqual({
      code: 'aeration',
      kind: 'lecon',
      name: 'Le document aeration',
      description: 'La description de aeration.',
      pillar: { slug: 'dormir-sous-la-pluie', order: 12, label: 'La pluie' },
      line: 'Le premier point de aeration.',
      testimonyCount: 0,
      indexable: true,
    });
    expect(answer.items[1]?.line).toBe('Le toit panoramique apporte plus de contraintes.');
    const past = await listDocuments.execute({ language: 'fr', page: 2 });
    expect(past.items).toEqual([]);
  });

  it('DOC-06, DEC-287: the documents of one kind only', async () => {
    await publish({
      force: false,
      documents: [
        documentOf('lecon-hiver', 0),
        documentOf('temoignages-hiver', 1, { kind: 'temoignages' }),
        documentOf('vecus-hiver', 2, { kind: 'vecus' }),
      ],
    });
    const testimonies = await listDocuments.execute({
      language: 'fr',
      page: 1,
      kind: 'temoignages',
    });
    expect(testimonies).toMatchObject({ page: 1, pageCount: 1, total: 1 });
    expect(testimonies.items).toEqual([
      expect.objectContaining({ code: 'temoignages-hiver', kind: 'temoignages' }),
    ]);
    const all = await listDocuments.execute({ language: 'fr', page: 1 });
    expect(all.items.map(item => item.kind)).toEqual(['lecon', 'temoignages', 'vecus']);
  });

  it('DOC-06: 24 documents a page', async () => {
    const many = Array.from({ length: DOCUMENTS_PAGE_SIZE + 1 }, (_, index) =>
      documentOf(`document-${String(index).padStart(2, '0')}`, index),
    );
    await publish({ force: false, documents: many });
    const second = await listDocuments.execute({ language: 'fr', page: 2 });
    expect(second).toMatchObject({ page: 2, pageCount: 2, total: DOCUMENTS_PAGE_SIZE + 1 });
    expect(second.items.map(item => item.code)).toEqual(['document-24']);
  });

  it('DOC-07: a document whole, its products with their lists, its safety warnings; an unknown code is refused', async () => {
    await publishSelections();
    await publish(documents());
    await ingestComplianceRules.execute(
      {
        fingerprint: 'a1b2c3d4e5f6',
        rules: [
          {
            code: 'aerer',
            category: 'securite',
            rule: 'Toujours entrouvrir une vitre.',
            why: 'Le gaz carbonique monte la nuit.',
            warning: 'Une vitre reste entrouverte la nuit.',
            refs: [],
            topics: ['aeration'],
          },
        ],
      },
      caller,
    );
    forgetComplianceRules();
    const document = await getDocument.execute({ language: 'fr', code: 'brouillon' });
    expect(document).toMatchObject({ code: 'brouillon', indexable: false, safety: [] });
    expect(document).not.toHaveProperty('contentDigest');
    expect(document.products[0]?.selections.map(item => item.code)).toEqual([
      'selection-toilettes-debutant',
    ]);
    const aeration = await getDocument.execute({ language: 'fr', code: 'aeration' });
    expect(aeration.safety).toEqual([
      { rule: 'aerer', text: 'Une vitre reste entrouverte la nuit.', link: null },
    ]);
    await expectProblem(
      getDocument.execute({ language: 'fr', code: 'document-absent' }),
      'DOCUMENT_NOT_FOUND',
    );
  });

  it('DOC-16, DOC-17, DEC-338: the photo, the illustration, and the list of a page without product tile', async () => {
    const image = { name: 'image-citroen-berlingo-3', digest: 'a'.repeat(64), alt: 'Un Berlingo.' };
    await publishSelections();
    await publish({
      force: false,
      documents: [
        documentOf('illustree', 0, {
          photo: 'photo-absente',
          image,
          fallbackKit: 'selection-toilettes-debutant',
        }),
        documentOf('sans-liste', 1, { fallbackKit: 'selection-absente' }),
      ],
    });
    const page = await getDocument.execute({ language: 'fr', code: 'illustree' });
    // An unpublished photo is left out; the site shows the illustration, then the fallback image.
    expect(page.photo).toBeNull();
    expect(page.image).toEqual(image);
    expect(page.fallbackKit?.code).toBe('selection-toilettes-debutant');
    const other = await getDocument.execute({ language: 'fr', code: 'sans-liste' });
    expect(other).toMatchObject({ photo: null, image: null, fallbackKit: null });
  });

  it('DOC-04, DEC-338: a photo or a list computed around the text keeps the date of the page', async () => {
    await publish(documents());
    const first = await readDocument('fr', 'aeration');
    await pause();
    const computed = documents();
    const aeration = computed.documents[1];
    if (!aeration) throw new Error('The fixture holds the document aeration.');
    aeration.photo = 'duster-dans-le-pre';
    aeration.fallbackKit = 'selection-toilettes-debutant';
    await publish(computed);
    const page = await getDocument.execute({ language: 'fr', code: 'aeration' });
    expect(page.updatedOn).toBe(first?.editedOn);
    const dates = await listDocumentDates.execute({ language: 'fr' });
    expect(dates.items.find(item => item.code === 'aeration')?.updatedOn).toBe(first?.editedOn);
  });

  it('DEC-277: the code of an entity answers the document that consolidates it', async () => {
    await publish({
      force: false,
      documents: [documentOf('buee-en-voiture', 0, { entities: ['buee', 'condensation'] })],
    });
    const document = await getDocument.execute({ language: 'fr', code: 'condensation' });
    expect(document.code).toBe('buee-en-voiture');
  });
});

describe('the pages of the videos of the author (DEC-359)', () => {
  const video = {
    id: 'q3rjOtfCtO4',
    date: '2026-12-20',
    publishedAt: '2026-12-20T17:00:00Z',
    duration: 624,
  };
  const caution = { subject: "l'aération", article: 'aerer-voiture-la-nuit' };
  const transcript = [
    { start: 0, title: 'La question', text: 'Bienvenue dans cette nouvelle vidéo.' },
    { start: 65, title: 'Début du test', text: 'Allez, c’est parti.' },
  ];

  async function publishVideos() {
    await publish({
      force: false,
      documents: [
        documentOf('video-test-co2', 0, {
          kind: 'video',
          video,
          transcript,
          shows: ['aeration', 'buee'],
          shownOn: ['aerer-voiture-la-nuit'],
          caution,
        }),
        documentOf('video-sans-garde', 1, { kind: 'video', video, shows: ['buee'] }),
        documentOf('lecon-aeration', 2, { shows: ['aeration'] }),
      ],
    });
  }

  it('VIDEO-04, VIDEO-06: a page of a video answers its transcript and its caution, never what Léo reads of it', async () => {
    await publishVideos();
    const page = await getDocument.execute({ language: 'fr', code: 'video-test-co2' });
    expect(page).toMatchObject({ kind: 'video', video, transcript, caution });
    expect(page).not.toHaveProperty('shows');
    expect(page).not.toHaveProperty('shownOn');
    const lesson = await getDocument.execute({ language: 'fr', code: 'lecon-aeration' });
    expect(lesson).toMatchObject({ transcript: [], caution: null });
  });

  it('VIDEO-05: the pages of the videos that show an entity, never a lesson', async () => {
    await publishVideos();
    const found = await readVideoPagesShowing('fr', ['aeration']);
    expect(found.map(page => page.code)).toEqual(['video-test-co2']);
  });

  it('VIDEO-05: Léo recommends one video, in the order of the anchors, never the one of the page nor one already shown', async () => {
    await publishVideos();
    const first = await readAnswerVideos('fr', ['aeration', 'buee'], null);
    expect(first).toHaveLength(1);
    expect(first[0]).toMatchObject({ video, title: 'Document video-test-co2' });
    // The sheet of the conversation shows the video already (shownOn), then the page of the video itself.
    const onSheet = await readAnswerVideos('fr', ['aeration', 'buee'], {
      code: 'aerer-voiture-la-nuit',
      shown: [],
    });
    expect(onSheet.map(item => item.code)).toEqual(['video-sans-garde']);
    const onPage = await readAnswerVideos('fr', ['buee'], { code: 'video-sans-garde', shown: [] });
    expect(onPage.map(item => item.code)).toEqual(['video-test-co2']);
    const later = await readAnswerVideos('fr', ['buee'], {
      code: null,
      shown: ['video-test-co2', 'video-sans-garde'],
    });
    expect(later).toEqual([]);
    const [withCaution] = await readAnswerVideos('fr', ['aeration'], null);
    expect(withCaution?.caution).toEqual(caution);
  });
});

describe('the former codes of the lessons (DEC-287)', () => {
  it('DOC-07: answers the exact code, then the document of a former code, then the one of an entity', async () => {
    const fiche = { code: 'dormir-l-hiver', name: 'Dormir l’hiver' };
    const themeLinks = [
      { kind: 'temoignages' as const, code: 'temoignages-hiver', name: "l'hiver", count: 40 },
    ];
    await publish({
      force: false,
      documents: [
        documentOf('lecon-hiver', 0, {
          formerCodes: ['froid', 'aeration'],
          entities: ['froid', 'givre'],
          fiche,
          themeLinks,
        }),
        documentOf('aeration', 1),
        documentOf('lecon-du-givre', 2, { entities: ['givre-ancien'] }),
        documentOf('lecon-de-l-ete', 3, { formerCodes: ['givre-ancien'] }),
      ],
    });
    const lesson = await getDocument.execute({ language: 'fr', code: 'froid' });
    expect(lesson).toMatchObject({ code: 'lecon-hiver', kind: 'lecon', fiche, themeLinks });
    const exact = await getDocument.execute({ language: 'fr', code: 'aeration' });
    expect(exact.code).toBe('aeration');
    const former = await getDocument.execute({ language: 'fr', code: 'givre-ancien' });
    expect(former.code).toBe('lecon-de-l-ete');
    const entity = await getDocument.execute({ language: 'fr', code: 'givre' });
    expect(entity.code).toBe('lecon-hiver');
  });

  it('DOC-06, DOC-07: a document stored before the kinds is a lesson, without a sheet nor theme links', async () => {
    const {
      kind: _kind,
      formerCodes: _former,
      fiche: _fiche,
      themeLinks: _links,
      ...before
    } = documentOf('ancien', 0);
    const stored = { ...before, contentDigest: 'digest', updatedOn: '2026-11-30', line: 'Ligne' };
    await writeDocuments('fr', [stored], []);
    const document = await getDocument.execute({ language: 'fr', code: 'ancien' });
    expect(document).toMatchObject({ kind: 'lecon', fiche: null, themeLinks: [] });
    const list = await listDocuments.execute({ language: 'fr', page: 1, kind: 'lecon' });
    expect(list.items.map(item => item.code)).toEqual(['ancien']);
  });
});

describe('the slugs of a document (DEC-383)', () => {
  const slugs = { fr: 'toit-panoramique', en: 'panoramic-roof' };

  it('its French address answers it under its translated slug, with the date of its text kept', async () => {
    const french = { language: 'en' as const, force: true };
    await publish({ ...french, documents: [documentOf('toit-panoramique', 1)] });
    const before = await getDocument.execute({ language: 'en', code: 'toit-panoramique' });
    await pause();
    const renamed = {
      ...documentOf('toit-panoramique', 1),
      code: 'panoramic-roof',
      formerCodes: ['toit-panoramique'],
      slugs,
    };
    const answer = await publish({ ...french, documents: [renamed] });
    expect(answer).toMatchObject({ added: ['panoramic-roof'], removed: ['toit-panoramique'] });
    const after = await getDocument.execute({ language: 'en', code: 'toit-panoramique' });
    expect(after).toMatchObject({ code: 'panoramic-roof', slugs, updatedOn: before.updatedOn });
    const dates = await listDocumentDates.execute({ language: 'en' });
    expect(dates.items).toEqual([{ code: 'panoramic-roof', slugs, updatedOn: before.updatedOn }]);
  });
});

describe('list-document-dates', () => {
  it('DOC-13: every indexable document with the date of its last change, never one that is not indexable', async () => {
    await publish(documents());
    const answer = await listDocumentDates.execute({ language: 'fr' });
    expect(answer.items.map(item => item.code)).toEqual(['aeration', 'toit-panoramique']);
    expect(answer.items[0]?.updatedOn).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('DOC-15: reads the documents of the last publication, from one document', async () => {
    await publish(documents());
    const stored = {
      ...documentOf('hors-liste', 5),
      contentDigest: 'digest',
      updatedOn: '2026-11-30',
      line: 'L',
    };
    await writeDocuments('fr', [stored], []);
    const answer = await listDocumentDates.execute({ language: 'fr' });
    expect(answer.items.map(item => item.code)).toEqual(['aeration', 'toit-panoramique']);
  });
});

async function studiesOfCar(car: string) {
  const { items } = await listSheetLessons.execute({ language: 'fr', sheet: car });
  return items.map(item => ({ code: item.code, car: item.car, videoId: item.videoId }));
}

describe('list-sheet-lessons', () => {
  const sheet = 'dormir-sous-la-pluie';
  const codesOf = async (except?: string) => {
    const input = { language: 'fr' as const, sheet, ...(except && { except }) };
    const { items } = await listSheetLessons.execute(input);
    return items.map(item => item.code);
  };

  it('DOC-18: under a sheet, the first lesson of its subject, then the first other one with a product', async () => {
    const [product] = selection('Amazon').products;
    if (!product) throw new Error('The fixture of a list holds a product.');
    const photo = { name: 'sac-de-couchage', path: 'photos/a/sac-de-couchage.webp', alt: 'Un sac' };
    const otherSheet = { slug: 'choisir-matelas', order: 12, label: 'Le matelas' };
    await publish({
      force: false,
      documents: [
        documentOf('lecon-cachee', 0, { indexable: false }),
        documentOf('lecon-vehicule', 1, { vehicle: true }),
        documentOf('temoignages-pluie', 2, { kind: 'temoignages' }),
        documentOf('lecon-ailleurs', 3, { pillar: otherSheet }),
        documentOf('lecon-un', 4, { products: [] }),
        documentOf('lecon-deux', 5, { products: [] }),
        documentOf('lecon-photo', 6, {
          products: [
            { ...product, selections: [] },
            { ...product, code: 'sac', photo, selections: [] },
          ],
        }),
      ],
    });
    const answer = await listSheetLessons.execute({ language: 'fr', sheet });
    expect(answer.items.map(item => item.code)).toEqual(['lecon-un', 'lecon-photo']);
    expect(answer.items[1]).toEqual({
      code: 'lecon-photo',
      name: 'Le document lecon-photo',
      description: 'La description de lecon-photo.',
      photo,
      pagePhoto: null,
      car: null,
      videoId: null,
    });
  });

  it('DOC-18: under a lesson, the two that follow it, the first ones after the last, then the testimonies', async () => {
    const lesson = (code: string, rank: number) => documentOf(code, rank, { products: [] });
    await publish({
      force: false,
      documents: [
        lesson('un', 0),
        lesson('deux', 1),
        lesson('trois', 2),
        lesson('quatre', 3),
        documentOf('temoignages-pluie', 4, { kind: 'temoignages' }),
      ],
    });
    expect(await codesOf()).toEqual(['un', 'deux']);
    expect(await codesOf('un')).toEqual(['deux', 'trois', 'temoignages-pluie']);
    expect(await codesOf('quatre')).toEqual(['un', 'deux', 'temoignages-pluie']);
    expect(await codesOf('temoignages-pluie')).toEqual(['un', 'deux']);
  });

  it('DEC-399: from a sheet, a robot that follows the lessons reaches every one of its subject', async () => {
    const codes = Array.from({ length: 9 }, (_, index) => `lecon-${String(index)}`);
    await publish({
      force: false,
      documents: [
        ...codes.map((code, index) => documentOf(code, index)),
        documentOf('temoignages-pluie', 9, { kind: 'temoignages' }),
      ],
    });
    const reached = await codesOf();
    for (let index = 0; index < reached.length; index += 1) {
      const next = await codesOf(reached[index]);
      reached.push(...next.filter(code => !reached.includes(code)));
    }
    expect(new Set(reached)).toEqual(new Set([...codes, 'temoignages-pluie']));
  });

  describe('STUDY-03: the case studies', () => {
    const video = { id: 'JUhlksl9r10', date: '2026-12-26', publishedAt: null, duration: 1015 };
    const study = (code: string, car: string, illustrates: string[] = []) =>
      documentOf(code, 9, {
        kind: 'etude',
        video,
        study: {
          car,
          observations: 20,
          strengths: ['Le lit se range dans le coffre'],
          photos: [],
          illustrates,
        },
      });

    beforeEach(async () => {
      await publish({
        force: true,
        documents: [
          documentOf('un', 0, { products: [] }),
          documentOf('deux', 1, { products: [] }),
          study('etude-a', 'renault-kangoo-3', [sheet, 'un']),
          study('etude-b', 'dacia-sandero-2', ['renault-kangoo-3', 'dacia-sandero-1']),
          study('etude-c', 'citroen-c3-3'),
        ],
      });
    });

    it('takes the place of the last lesson under a sheet and a lesson whose subject it shows', async () => {
      expect(await codesOf()).toEqual(['un', 'etude-a']);
      expect(await codesOf('un')).toEqual(['deux', 'etude-a']);
      expect(await codesOf('deux')).toEqual(['un']);
    });

    it('lists the study of a car first, else the one that shows a near car', async () => {
      expect(await studiesOfCar('renault-kangoo-3')).toEqual([
        { code: 'etude-a', car: 'renault-kangoo-3', videoId: video.id },
      ]);
      expect(await studiesOfCar('dacia-sandero-1')).toEqual([
        { code: 'etude-b', car: 'dacia-sandero-2', videoId: video.id },
      ]);
    });

    it('lists the two studies that follow a study, the first ones after the last', async () => {
      expect(await codesOf('etude-b')).toEqual(['etude-c', 'etude-a']);
    });

    it('STUDY-01: leaves them out of the whole base, not out of their own list', async () => {
      const whole = await listDocuments.execute({ language: 'fr', page: 1 });
      expect(whole.items.map(item => item.code)).toEqual(['un', 'deux']);
      const studies = await listDocuments.execute({ language: 'fr', page: 1, kind: 'etude' });
      expect(studies.total).toBe(3);
    });
  });

  it('DOC-18: a subject without a lesson lists none', async () => {
    await publish(documents());
    const answer = await listSheetLessons.execute({ language: 'fr', sheet: 'sans-lecon' });
    expect(answer.items).toEqual([]);
  });
});

describe('search-documents', () => {
  it('DOC-08: the documents of the anchors, else the guides they are the main entity of, and the event', async () => {
    await loadKnowledge();
    await publish({
      force: false,
      documents: [documentOf('dormir-sous-la-pluie', 0, { indexable: false })],
    });
    const answer = await searchDocuments.execute(
      { language: 'fr', query: 'dormir sous la pluie' },
      visitor,
    );
    expect(answer.items[0]).toMatchObject({
      kind: 'document',
      document: { code: 'dormir-sous-la-pluie', indexable: false },
    });
    const articles = answer.items.filter(item => item.kind === 'article');
    expect(articles.length).toBeGreaterThan(0);
    expect(answer.items.length).toBeLessThanOrEqual(20);
    const journal = await readEvents({ limit: 10, types: ['KnowledgeRetrievedEvent'] });
    expect(journal.items[0]).toMatchObject({ origin: 'SEARCH', payload: { refused: null } });
  });

  it('DOC-08, DEC-273: an anchor reaches the lesson whose entities contain it, each document once', async () => {
    await loadKnowledge();
    await publish({
      force: false,
      documents: [
        documentOf('lecon-de-la-pluie', 0, { entities: ['dormir-sous-la-pluie', 'aeration'] }),
      ],
    });
    const answer = await searchDocuments.execute(
      { language: 'fr', query: 'dormir sous la pluie' },
      visitor,
    );
    const documents = answer.items.filter(item => item.kind === 'document');
    expect(documents).toEqual([
      { kind: 'document', document: expect.objectContaining({ code: 'lecon-de-la-pluie' }) },
    ]);
    expect(answer.items[0]).toEqual(documents[0]);
  });

  it('DOC-08: a query that finds nothing answers no item', async () => {
    const answer = await searchDocuments.execute(
      { language: 'fr', query: 'rien du tout' },
      visitor,
    );
    expect(answer).toEqual({ items: [] });
  });
});

describe('the context of a question asked under a document', () => {
  it('DOC-14: a document is read as the page of the conversation; an unknown code is none', async () => {
    await publish(documents());
    const page = await readContextPage('toit-panoramique');
    expect(page).toEqual({
      code: 'toit-panoramique',
      title: 'Le document toit-panoramique',
      text: '## Points clés\n- Le premier point de toit-panoramique.',
      opener: null,
      entities: ['toit-panoramique'],
    });
    expect(await readContextPage('page-absente')).toBeNull();
  });

  it('DOC-14, DEC-273: a lesson is read as its prose chapters and the entities it consolidates', async () => {
    await publish({
      force: false,
      documents: [
        documentOf('lecon-du-vent', 0, {
          entities: ['vent', 'orage'],
          sections: [
            {
              title: 'Se garer à l’abri',
              content: 'Un muret coupe les rafales.',
              items: [],
              chip: 'Et sous l’orage ?',
            },
          ],
        }),
      ],
    });
    const page = await readContextPage('lecon-du-vent');
    expect(page).toMatchObject({
      text: '## Se garer à l’abri\nUn muret coupe les rafales.',
      entities: ['vent', 'orage'],
    });
  });
});

describe('lessons of the base documentaire (DEC-273)', () => {
  it('DOC-02, DOC-07: a lesson keeps its prose; its safety warnings come from its entities', async () => {
    const lesson = documentOf('lecon-de-la-nuit', 0, {
      entities: ['sommeil', 'aeration'],
      sections: [
        {
          title: 'Respirer la nuit',
          content: 'Une vitre entrouverte renouvelle l’air.\n\n[La sangle](produit:sangle)',
          items: [],
          chip: 'Et en hiver ?',
        },
      ],
    });
    await publish({ force: false, documents: [lesson] });
    await ingestComplianceRules.execute(
      {
        fingerprint: 'a1b2c3d4e5f6',
        rules: [
          {
            code: 'aerer',
            category: 'securite',
            rule: 'Toujours entrouvrir une vitre.',
            why: 'Le gaz carbonique monte la nuit.',
            warning: 'Une vitre reste entrouverte la nuit.',
            refs: [],
            topics: ['aeration'],
          },
        ],
      },
      caller,
    );
    forgetComplianceRules();
    const document = await getDocument.execute({ language: 'fr', code: 'lecon-de-la-nuit' });
    expect(document.sections).toEqual(lesson.sections);
    expect(document.safety.map(warning => warning.rule)).toEqual(['aerer']);
    const list = await listDocuments.execute({ language: 'fr', page: 1 });
    expect(list.items[0]?.line).toBe('La description de lecon-de-la-nuit.');
  });
});
