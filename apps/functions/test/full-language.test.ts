/**
 * The whole site in a language other than French (DEC-303, TRANS-13 to TRANS-17): the commands and the queries of the
 * documents, the road trips, the photos, the testimonies, and the showrooms with a `language`.
 */
import { describe, expect, it } from 'vitest';
import { getFirestore } from 'firebase-admin/firestore';
import { ProblemError, type PublishedDocument, type PublishedPhoto } from '@mva/shared';
import { forgetComplianceRules } from '../src/firestore/compliance-rules.js';
import { readEvents } from '../src/firestore/events.js';
import * as getDocument from '../src/operations/get-document.js';
import * as getNavigation from '../src/operations/get-navigation.js';
import * as getPhoto from '../src/operations/get-photo.js';
import * as getRoadtrip from '../src/operations/get-roadtrip.js';
import * as getShowroom from '../src/operations/get-showroom.js';
import * as getTestimonyTopic from '../src/operations/get-testimony-topic.js';
import * as getTranslation from '../src/operations/get-translation.js';
import * as ingestComplianceRules from '../src/operations/ingest-compliance-rules.js';
import * as listDocuments from '../src/operations/list-documents.js';
import * as listPhotos from '../src/operations/list-photos.js';
import * as listRoadtrips from '../src/operations/list-roadtrips.js';
import * as listShowrooms from '../src/operations/list-showrooms.js';
import * as publishArticles from '../src/operations/publish-articles.js';
import * as publishDocuments from '../src/operations/publish-documents.js';
import * as publishShowrooms from '../src/operations/publish-showrooms.js';
import * as publishTestimonies from '../src/operations/publish-testimonies.js';
import * as publishTranslations from '../src/operations/publish-translations.js';
import * as publishTravels from '../src/operations/publish-travels.js';
import * as searchDocuments from '../src/operations/search-documents.js';
import { loadKnowledge, publication, rejectionOf } from './fixtures.js';

const caller = { actor: 'ADMINISTRATOR' as const };
const visitor = { actor: 'SITE' as const, visitorAddress: '203.0.113.7' };
const DIGEST = 'c'.repeat(64);

function documentOf(code: string, title: string): PublishedDocument {
  return {
    code,
    kind: 'lecon',
    formerCodes: [],
    video: null,
    transcript: [],
    study: null,
    shows: [],
    shownOn: [],
    caution: null,
    photo: null,
    image: null,
    fallbackKit: null,
    method: null,
    reviewedOn: null,
    context: null,
    fiche: null,
    entities: [],
    vehicle: false,
    name: title,
    title,
    description: `Description of ${code}.`,
    indexable: true,
    rank: 1,
    pillar: { slug: 'dormir-sous-la-pluie', order: 12, label: 'Rain' },
    previous: null,
    next: { kind: 'article', code: 'dormir-sous-la-pluie', name: 'Sleeping in the rain' },
    goal: null,
    summary: null,
    sections: [{ title: 'Key points', content: null, items: [`A point of ${code}.`], chip: null }],
    testimonies: [],
    testimonyCount: 0,
    themeLinks: [],
    related: [],
    products: [],
    sources: [],
    languages: [],
    slugs: {},
    untranslatedLinks: [],
  };
}

function photoOf(name: string, caption: string): PublishedPhoto {
  return {
    name,
    path: `photos/roadtrip-9-lac-de-bethmale/${name}.webp`,
    digest: DIGEST,
    width: 2048,
    height: 1152,
    alt: `The photo ${name}`,
    caption,
    period: 'March 2026',
    roadtrip: 'roadtrip-9-lac-de-bethmale',
    zones: ['pyrenees'],
    categories: ['bivouac'],
    articles: ['camping-sauvage'],
    entities: [],
    products: [],
    caution: null,
    selections: [],
    takenRank: 1,
    story: null,
    place: null,
    vehicle: null,
    month: null,
    keywords: [],
    productLinks: [],
    languages: [],
  };
}

function travelsOf(title: string, caption: string) {
  return {
    zones: [{ code: 'pyrenees', name: 'Pyrenees' }],
    roadtrips: [
      {
        code: 'roadtrip-9-lac-de-bethmale',
        number: 9,
        title,
        description: null,
        period: 'March 2026',
        nights: 1,
        story: null,
        steps: [],
        vehicle: null,
        zones: ['pyrenees'],
        cover: 'bethmale-matin',
        photos: ['bethmale-matin'],
        articles: ['camping-sauvage'],
        products: [],
        selections: [],
      },
    ],
    photos: [photoOf('bethmale-matin', caption)],
  };
}

function testimoniesOf() {
  const name = 'Winter';
  const content = 'Rosa tells about a night in winter.';
  return {
    topics: [
      {
        code: 'hiver',
        name,
        title: `${name}: testimonies of travellers`,
        description: '2 travellers tell about winter in a fitted car.',
        summary: null,
        category: 'couchage',
        article: 'se-chauffer-en-hiver',
        testimonies: ['temoignage-rosa-hiver'],
        products: [],
        selections: [],
      },
    ],
    testimonies: [
      {
        code: 'temoignage-rosa-hiver',
        author: 'Rosa',
        own: false,
        content,
        source: 'YouTube, channel of Rosa',
        url: 'https://www.youtube.com/watch?v=temoignage-rosa-hiver',
        caution: null,
      },
    ],
  };
}

function showroomsOf(intro: string) {
  return {
    shops: [
      {
        name: 'Amazon',
        domains: ['amazon.fr'],
        affiliate: true,
        recommended: true,
      },
    ],
    showrooms: [
      {
        code: 'amazon',
        name: 'Amazon',
        kind: 'shop' as const,
        partnership: 'affiliate' as const,
        reviewed: false,
        order: 1,
        title: 'The gear on Amazon',
        description: 'The gear tested in the car.',
        writtenOn: '2026-11-13',
        updatedOn: '2026-11-13',
        image: { name: 'materiel-voiture-amenagee', digest: DIGEST, alt: 'The gear' },
        intro,
        sections: [],
        selections: [],
      },
    ],
    selections: [],
  };
}

async function publishGuides(): Promise<void> {
  await publishArticles.execute(publishArticles.inputSchema.parse(publication()), caller);
}

function publishEnglishDocuments(documents: PublishedDocument[]) {
  return publishDocuments.execute(
    publishDocuments.inputSchema.parse({ language: 'en', documents }),
    caller,
  );
}

async function collectionSize(path: string): Promise<number> {
  const snapshot = await getFirestore().collection(path).get();
  return snapshot.size;
}

describe('publish-documents and its queries in English', () => {
  it('TRANS-13, TRANS-14, TRANS-16: writes under languages/en, leaves French untouched, reads each language apart', async () => {
    await publishDocuments.execute(
      publishDocuments.inputSchema.parse({ documents: [documentOf('aeration', 'Ventilation')] }),
      caller,
    );
    const answer = await publishDocuments.execute(
      publishDocuments.inputSchema.parse({
        language: 'en',
        documents: [documentOf('aeration', 'Ventilation in English')],
      }),
      caller,
    );
    expect(answer).toMatchObject({ added: ['aeration'], removed: [] });
    expect(await collectionSize('documents')).toBe(1);
    expect(await collectionSize('languages/en/documents')).toBe(1);

    const english = await getDocument.execute({ language: 'en', code: 'aeration' });
    const french = await getDocument.execute({ language: 'fr', code: 'aeration' });
    expect(english.title).toBe('Ventilation in English');
    expect(french.title).toBe('Ventilation');
    expect(getDocument.inputSchema.parse({ code: 'aeration' }).language).toBe('fr');

    const answer1 = await listDocuments.execute({ language: 'en', page: 1 });
    expect(answer1.items[0]?.name).toBe('Ventilation in English');
    const unknown = await rejectionOf(getDocument.execute({ language: 'en', code: 'toit' }));
    expect((unknown as ProblemError).definition.code).toBe('DOCUMENT_NOT_FOUND');
  });

  it('DEC-325: a document answers the languages of its page; a new language keeps the date of its text', async () => {
    const document = documentOf('aeration', 'Ventilation');
    const publish = (languages: PublishedDocument['languages']) =>
      publishDocuments.execute(
        publishDocuments.inputSchema.parse({
          documents: [{ ...document, languages, untranslatedLinks: ['froid'] }],
        }),
        caller,
      );
    await publish(['en']);
    const before = await getDocument.execute({ language: 'fr', code: 'aeration' });
    expect(before).toMatchObject({ languages: ['en'], untranslatedLinks: ['froid'] });
    expect(await publish(['en', 'pl'])).toMatchObject({ changed: ['aeration'] });
    const after = await getDocument.execute({ language: 'fr', code: 'aeration' });
    expect(after.languages).toEqual(['en', 'pl']);
    expect(after.updatedOn).toBe(before.updatedOn);
  });

  it('TRANS-18, DEC-380: the safety warnings of a document are in the language of its page', async () => {
    const glossary = {
      language: 'en',
      stages: {},
      products: [],
      selections: [],
      rules: [{ code: 'planche-dans-l-habitacle', warning: 'A board does not bend.' }],
      articles: [],
    };
    await publishTranslations.execute(
      publishTranslations.inputSchema.parse({ format: 1, languages: [glossary] }),
      caller,
    );
    const rule = {
      code: 'planche-dans-l-habitacle',
      category: 'securite' as const,
      rule: 'Ne jamais proposer une planche dans la voiture.',
      why: "Elle ne plie pas lors d'un choc.",
      warning: 'Une planche ne plie pas.',
      refs: ['planche'],
      topics: [],
    };
    await ingestComplianceRules.execute({ fingerprint: 'a1b2c3d4e5f6', rules: [rule] }, caller);
    forgetComplianceRules();
    const lesson = documentOf('la-planche', 'The board');
    const entities = ['planche'];
    for (const language of ['fr', 'en']) {
      const documents = [{ ...lesson, entities }];
      await publishDocuments.execute(
        publishDocuments.inputSchema.parse({ language, documents }),
        caller,
      );
    }
    const french = await getDocument.execute({ language: 'fr', code: 'la-planche' });
    expect(french.safety.map(warning => warning.text)).toEqual(['Une planche ne plie pas.']);
    const english = await getDocument.execute({ language: 'en', code: 'la-planche' });
    expect(english.safety.map(warning => warning.text)).toEqual(['A board does not bend.']);
  });

  it('TRANS-13: refuses a language where the whole site is not translated', () => {
    expect(listDocuments.inputSchema.safeParse({ language: 'xx' }).success).toBe(false);
  });

  it('TRANS-14, TRANS-15: the removal limit and the event are those of the language', async () => {
    await publishEnglishDocuments([documentOf('aeration', 'One'), documentOf('froid', 'Two')]);
    const refused = await rejectionOf(publishEnglishDocuments([]));
    expect((refused as ProblemError).definition.code).toBe('DOCUMENT_REMOVAL_LIMIT_EXCEEDED');
    const events = await readEvents({ limit: 10, types: ['DocumentsPublishedEvent'] });
    expect(events.items[0]).toMatchObject({ payload: { language: 'en' } });
  });

  it('TRANS-16: the search reads the tiles of the language', async () => {
    await loadKnowledge();
    await publishDocuments.execute(
      publishDocuments.inputSchema.parse({
        language: 'en',
        documents: [documentOf('dormir-sous-la-pluie', 'Sleeping in the rain')],
      }),
      caller,
    );
    const english = await searchDocuments.execute(
      { language: 'en', query: 'dormir sous la pluie' },
      visitor,
    );
    expect(english.items[0]).toMatchObject({
      kind: 'document',
      document: { code: 'dormir-sous-la-pluie', name: 'Sleeping in the rain' },
    });
    const french = await searchDocuments.execute(
      { language: 'fr', query: 'dormir sous la pluie' },
      visitor,
    );
    expect(french.items.some(item => item.kind === 'document')).toBe(false);
  });
});

describe('publish-travels and its queries in English', () => {
  it('TRANS-14, TRANS-15, TRANS-16: under languages/en, no upload, the navigation untouched', async () => {
    await publishGuides();
    const french = await publishTravels.execute(
      publishTravels.inputSchema.parse(travelsOf('Lake of Bethmale', 'Morning')),
      caller,
    );
    expect(french.photoUploads).toHaveLength(1);
    const navigation = await getNavigation.execute();

    const english = await publishTravels.execute(
      publishTravels.inputSchema.parse({
        ...travelsOf('Lake of Bethmale in English', 'Morning in English'),
        language: 'en',
      }),
      caller,
    );
    expect(english).toMatchObject({ added: ['roadtrip-9-lac-de-bethmale'], photoUploads: [] });
    expect(english.variantUploads).toEqual([]);
    expect(await getNavigation.execute()).toEqual(navigation);
    expect(await collectionSize('roadtrips')).toBe(1);
    expect(await collectionSize('languages/en/roadtrips')).toBe(1);
    expect(await collectionSize('languages/en/photos')).toBe(1);

    const code = 'roadtrip-9-lac-de-bethmale';
    const answer2 = await getRoadtrip.execute({ language: 'en', code });
    expect(answer2.title).toBe('Lake of Bethmale in English');
    const answer3 = await getRoadtrip.execute({ language: 'fr', code });
    expect(answer3.title).toBe('Lake of Bethmale');
    const name = 'bethmale-matin';
    const answer4 = await getPhoto.execute({ language: 'en', name });
    expect(answer4.photo.caption).toBe('Morning in English');
    const answer5 = await getPhoto.execute({ language: 'fr', name });
    expect(answer5.photo.caption).toBe('Morning');
    const answer6 = await listRoadtrips.execute({ language: 'en' });
    expect(answer6.items).toHaveLength(1);
    const photos = await listPhotos.execute({ language: 'en', isCautionIncluded: false });
    expect(photos.items).toHaveLength(1);
    const events = await readEvents({ limit: 10, types: ['TravelsPublishedEvent'] });
    expect(events.items.map(item => item.payload['language'])).toEqual([undefined, 'en']);
  });

  it('DEC-325: a photo answers the languages of its page, never in a list', async () => {
    await publishGuides();
    const travels = travelsOf('Lake of Bethmale', 'Morning');
    await publishTravels.execute(
      publishTravels.inputSchema.parse({
        ...travels,
        photos: travels.photos.map(photo => ({ ...photo, languages: ['en', 'nl'] })),
      }),
      caller,
    );
    const page = await getPhoto.execute({ language: 'fr', name: 'bethmale-matin' });
    expect(page.languages).toEqual(['en', 'nl']);
    expect(page.photo).not.toHaveProperty('languages');
    const { items } = await listPhotos.execute({ language: 'fr', isCautionIncluded: false });
    expect(items[0]).not.toHaveProperty('languages');
  });

  it('TRANS-15: the articles cited are checked against the French ones', async () => {
    const input = travelsOf('Lake', 'Morning');
    const error = await rejectionOf(
      publishTravels.execute(
        publishTravels.inputSchema.parse({ ...input, language: 'en' }),
        caller,
      ),
    );
    expect(error).toBeInstanceOf(ProblemError);
  });
});

describe('publish-testimonies and its queries in English', () => {
  it('TRANS-14, TRANS-16: the sheets of the language, the navigation untouched', async () => {
    await publishGuides();
    const navigation = await getNavigation.execute();
    await publishTestimonies.execute(
      publishTestimonies.inputSchema.parse({
        language: 'en',
        ...testimoniesOf(),
      }),
      caller,
    );
    expect(await getNavigation.execute()).toEqual(navigation);
    expect(await collectionSize('testimonyTopics')).toBe(0);
    expect(await collectionSize('languages/en/testimonyTopics')).toBe(1);

    const sheet = await getTestimonyTopic.execute({ language: 'en', code: 'hiver' });
    expect(sheet.testimonies[0]?.content).toBe('Rosa tells about a night in winter.');
    const french = await rejectionOf(getTestimonyTopic.execute({ language: 'fr', code: 'hiver' }));
    expect((french as ProblemError).definition.code).toBe('TESTIMONY_TOPIC_NOT_FOUND');
  });
});

describe('publish-showrooms and its queries in English', () => {
  it('TRANS-14, TRANS-15, TRANS-16: under languages/en, no upload, the navigation untouched', async () => {
    await publishGuides();
    await publishShowrooms.execute(
      publishShowrooms.inputSchema.parse(showroomsOf('Gear in French.')),
      caller,
    );
    const navigation = await getNavigation.execute();

    const answer = await publishShowrooms.execute(
      publishShowrooms.inputSchema.parse({
        ...showroomsOf('Gear in English.'),
        language: 'en',
        knowledge: { concepts: 10, testimonies: 5, relations: 20 },
      }),
      caller,
    );
    expect(answer.imageUploads).toEqual([]);
    expect(await getNavigation.execute()).toEqual(navigation);

    const answer9 = await getShowroom.execute({ language: 'en', code: 'amazon' });
    expect(answer9.intro).toBe('Gear in English.');
    const answer10 = await getShowroom.execute({ language: 'fr', code: 'amazon' });
    expect(answer10.intro).toBe('Gear in French.');
    const answer11 = await listShowrooms.execute({ language: 'en' });
    expect(answer11.items).toHaveLength(1);
  });
});

describe('get-translation with the testimonies of the language', () => {
  it('TRANS-17: the panel of testimonies of the English sheet, null in a language without them', async () => {
    await publishGuides();
    const guide = publication().articles.find(article => article.code === 'se-chauffer-en-hiver');
    if (!guide) throw new Error('The fixtures hold se-chauffer-en-hiver.');
    await publishTranslations.execute(
      publishTranslations.inputSchema.parse({
        format: 1,
        force: true,
        languages: (['en', 'de'] as const).map(language => ({
          language,
          stages: {},
          products: [],
          selections: [],
          rules: [],
          articles: [
            { ...guide, code: `${language}-warm`, language, source: guide.code, related: [] },
          ],
        })),
      }),
      caller,
    );
    const before = await getTranslation.execute({ language: 'en', code: 'en-warm' });
    expect(before.testimonies).toBeNull();

    await publishTestimonies.execute(
      publishTestimonies.inputSchema.parse({
        language: 'en',
        ...testimoniesOf(),
      }),
      caller,
    );
    const english = await getTranslation.execute({ language: 'en', code: 'en-warm' });
    expect(english.testimonies).toEqual({ code: 'hiver', name: 'Winter', count: 1 });
    const german = await getTranslation.execute({ language: 'de', code: 'de-warm' });
    expect(german.testimonies).toBeNull();
  });
});
