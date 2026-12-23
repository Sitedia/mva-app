/**
 * The command publish-travels and the queries list-roadtrips, get-roadtrip, list-photos, and get-photo, and the photos
 * of the articles (publication specification, sections 3, 4, and 7).
 */
import { describe, expect, it } from 'vitest';
import {
  ProblemError,
  type ContentLanguage,
  type PublishTravelsInput,
  type PublishedPhoto,
} from '@mva/shared';
import { readEvents } from '../src/firestore/events.js';
import { writePhotos } from '../src/firestore/photos.js';
import { writeRoadtrips } from '../src/firestore/roadtrips.js';
import * as getArticle from '../src/operations/get-article.js';
import * as getNavigation from '../src/operations/get-navigation.js';
import * as getPhoto from '../src/operations/get-photo.js';
import * as getRoadtrip from '../src/operations/get-roadtrip.js';
import * as listPhotos from '../src/operations/list-photos.js';
import * as listRoadtrips from '../src/operations/list-roadtrips.js';
import * as publishArticles from '../src/operations/publish-articles.js';
import * as publishTravels from '../src/operations/publish-travels.js';
import { state } from './fake-clients.js';
import { publication, publishSelections, rejectionOf, selection } from './fixtures.js';

/** DEC-303: a request of the corpus; its language is French when absent. */
type PublishTravelsRequest = Omit<PublishTravelsInput, 'language'> & { language?: ContentLanguage };

const caller = { actor: 'ADMINISTRATOR' as const };
const DIGEST = 'a'.repeat(64);

function photo(name: string, roadtrip: string | null, takenRank: number): PublishedPhoto {
  return {
    name,
    path: `photos/${roadtrip ?? 'amenagement'}/${name}.webp`,
    digest: DIGEST,
    width: 2048,
    height: 1152,
    alt: `La photo ${name}`,
    caption: null,
    period: 'mars 2026',
    roadtrip,
    zones: ['pyrenees'],
    categories: [roadtrip ? 'bivouac' : 'couchage'],
    articles: ['camping-sauvage'],
    entities: [],
    products: [],
    caution: null,
    selections: [],
    takenRank,
    story: null,
    place: null,
    vehicle: null,
    month: null,
    keywords: [],
    productLinks: [],
    languages: [],
  };
}

function travels(): PublishTravelsRequest {
  return {
    force: false,
    zones: [
      { code: 'pyrenees', name: 'Pyrénées' },
      { code: 'bretagne', name: 'Bretagne' },
    ],
    roadtrips: [
      {
        code: 'roadtrip-8-loudenvielle',
        number: 8,
        title: 'Loudenvielle sous la neige',
        description: null,
        period: 'février 2026',
        nights: 1,
        story: null,
        steps: [],
        vehicle: null,
        zones: ['pyrenees'],
        cover: 'loudenvielle-neige',
        photos: ['loudenvielle-neige'],
        articles: [],
        products: [],
        selections: [],
        previous: null,
        next: null,
        languages: [],
      },
      {
        code: 'roadtrip-9-lac-de-bethmale',
        number: 9,
        title: 'Le lac de Bethmale en mars',
        description: 'Une nuit au bord du lac de Bethmale, sous la neige.',
        period: 'mars 2026',
        nights: 1,
        story: 'Je suis parti un vendredi soir.',
        steps: [{ place: 'Lac de Bethmale', content: null, photos: ['bethmale-matin'] }],
        vehicle: { name: 'Dacia Duster 3', article: 'premiere-nuit-en-voiture' },
        zones: ['pyrenees'],
        cover: 'bethmale-matin',
        photos: ['bethmale-matin', 'bethmale-soir'],
        articles: ['camping-sauvage', 'absent-later'],
        products: ['choisir-glaciere'],
        selections: ['selection-absente', 'selection-toilettes-debutant'],
        previous: { code: 'roadtrip-8-loudenvielle', title: 'Loudenvielle' },
        next: null,
        languages: [],
      },
    ],
    photos: [
      photo('loudenvielle-neige', 'roadtrip-8-loudenvielle', 1),
      photo('bethmale-soir', 'roadtrip-9-lac-de-bethmale', 3),
      photo('bethmale-matin', 'roadtrip-9-lac-de-bethmale', 4),
      photo('matelas-installe', null, 2),
    ],
  };
}

/** The guides of the fixture, and the photo and the carousel of camping-sauvage (PUB-17). */
async function publishGuides(): Promise<void> {
  const input = publication();
  const base = input.articles.find(article => article.code === 'camping-sauvage');
  if (!base) throw new Error('The fixtures hold camping-sauvage.');
  base.photo = 'bethmale-matin';
  base.photos = ['bethmale-soir', 'rechaud-habitacle', 'photo-absente'];
  await publishArticles.execute(publishArticles.inputSchema.parse(input), caller);
}

/** A photo not to reproduce, out of any road trip, shown in the article that explains its risk only (TRAV-09). */
function cautionPhoto(): PublishedPhoto {
  return {
    ...photo('rechaud-habitacle', null, 5),
    caution: { subject: 'Le réchaud à gaz', article: 'camping-sauvage' },
  };
}

async function publish(input: PublishTravelsRequest) {
  return publishTravels.execute(publishTravels.inputSchema.parse(input), caller);
}

/** The travels of the fixture, without an article that the guides of the fixture don't publish. */
function publishable(): PublishTravelsRequest {
  const input = travels();
  for (const roadtrip of input.roadtrips)
    roadtrip.articles = roadtrip.articles.filter(code => code !== 'absent-later');
  return input;
}

function isAccepted(input: unknown): boolean {
  return publishTravels.inputSchema.safeParse(input).success;
}

function withCaution(): PublishTravelsRequest {
  const input = publishable();
  input.photos.push(cautionPhoto());
  return input;
}

async function names(isCautionIncluded = false): Promise<string[]> {
  const answer = await listPhotos.execute(listPhotos.inputSchema.parse({ isCautionIncluded }));
  return answer.items.map(item => item.name);
}

async function expectProblem(promise: Promise<unknown>, code: string) {
  const error = await rejectionOf(promise);
  expect(error).toBeInstanceOf(ProblemError);
  expect((error as ProblemError).definition.code).toBe(code);
  return error as ProblemError;
}

describe('publish-travels', () => {
  it('TRAV-01, TRAV-02: adds, changes, removes, and leaves the others', async () => {
    await publishGuides();
    const first = await publish(publishable());
    expect(first).toMatchObject({
      added: ['roadtrip-8-loudenvielle', 'roadtrip-9-lac-de-bethmale'],
      unchanged: 0,
    });
    const next = publishable();
    next.roadtrips = next.roadtrips.filter(roadtrip => roadtrip.number === 9);
    next.photos = next.photos.filter(item => item.roadtrip !== 'roadtrip-8-loudenvielle');
    const [bethmale] = next.roadtrips;
    if (bethmale) bethmale.story = 'Je suis parti un samedi matin.';
    const second = await publish({ ...next, force: true });
    expect(second).toMatchObject({
      added: [],
      changed: ['roadtrip-9-lac-de-bethmale'],
      removed: ['roadtrip-8-loudenvielle'],
      unchanged: 0,
    });
    const events = await readEvents({ types: ['TravelsPublishedEvent'], limit: 10 });
    expect(events.items).toHaveLength(2);
    expect(events.items[1]?.payload).toMatchObject({
      photos: { removed: ['loudenvielle-neige'] },
      force: true,
    });
  });

  it('TRAV-02: the same state sent twice changes nothing and appends no event', async () => {
    await publishGuides();
    await publish(publishable());
    const second = await publish(publishable());
    expect(second).toMatchObject({ added: [], changed: [], removed: [], unchanged: 2 });
    const events = await readEvents({ types: ['TravelsPublishedEvent'], limit: 10 });
    expect(events.items).toHaveLength(1);
  });

  it('TRAV-02: refuses to remove more than 10% of the photos without force', async () => {
    await publishGuides();
    await publish(publishable());
    const emptied = { ...publishable(), roadtrips: [], photos: [] };
    const error = await expectProblem(publish(emptied), 'TRAVEL_REMOVAL_LIMIT_EXCEEDED');
    expect(error.parameters).toMatchObject({ count: 4, published: 4 });
    const forced = await publish({ ...emptied, force: true });
    expect(forced.removed).toHaveLength(2);
  });

  it('TRAV-03: answers an upload URL at its path for the missing photos only', async () => {
    await publishGuides();
    state.storedObjectDigests.set('photos/amenagement/matelas-installe.webp', DIGEST);
    const answer = await publish(publishable());
    expect(answer.photoUploads.map(upload => upload.path)).toEqual([
      'photos/roadtrip-8-loudenvielle/loudenvielle-neige.webp',
      'photos/roadtrip-9-lac-de-bethmale/bethmale-soir.webp',
      'photos/roadtrip-9-lac-de-bethmale/bethmale-matin.webp',
    ]);
    expect(answer.photoUploads[0]).toMatchObject({ name: 'loudenvielle-neige', digest: DIGEST });
    expect(answer.photoUploads[0]?.uploadUrl).toMatch(/^https:\/\//);
  });

  it('IMG-08: answers an upload URL beside the photo for its missing variants', async () => {
    await publishGuides();
    const answer = await publish({
      ...publishable(),
      variants: [
        { object: 'photos/amenagement/matelas-installe.webp', width: 640, digest: DIGEST },
        { object: 'photos/ailleurs/inconnue.webp', width: 640, digest: DIGEST },
      ],
    });
    expect(answer.variantUploads.map(upload => upload.objectName)).toEqual([
      'photos/amenagement/matelas-installe.w640.webp',
    ]);
  });

  it('TRAV-04: refuses the whole request with one violation per problem', async () => {
    await publishGuides();
    const input = travels();
    const [loudenvielle, bethmale] = input.roadtrips;
    const [firstPhoto] = input.photos;
    if (!loudenvielle || !bethmale || !firstPhoto) throw new Error('The fixture is complete.');
    loudenvielle.number = 9;
    loudenvielle.zones = ['alpes'];
    loudenvielle.cover = 'bethmale-matin';
    firstPhoto.path = 'photos/roadtrip-8-loudenvielle/autre-nom.webp';
    firstPhoto.roadtrip = 'roadtrip-absent';
    const error = await expectProblem(publish(input), 'VALIDATION_FAILED');
    expect(error.violations.map(violation => violation.message)).toEqual([
      'Number 9 is sent twice.',
      'Zone alpes is not declared.',
      'Photo bethmale-matin is not a photo of the road trip.',
      'Article absent-later is not published.',
      'Path photos/roadtrip-8-loudenvielle/autre-nom.webp is not the path of loudenvielle-neige.',
      'Road trip roadtrip-absent is not sent.',
    ]);
  });

  it('TRAV-05: refuses a path out of the photos, a date, and more than 30 photos, in the schema', () => {
    const input = publishable();
    const [first] = input.photos;
    if (!first) throw new Error('The fixture holds photos.');
    expect(isAccepted(input)).toBe(true);
    expect(isAccepted({ ...input, photos: [{ ...first, path: 'photos/../secret.webp' }] })).toBe(
      false,
    );
    expect(isAccepted({ ...input, photos: [{ ...first, takenAt: '2026-03-15T08:00:00Z' }] })).toBe(
      false,
    );
    const many = Array.from({ length: 31 }, (_, index) => `photo-${index}`);
    const roadtrips = input.roadtrips.map(roadtrip => ({ ...roadtrip, photos: many }));
    expect(isAccepted({ ...input, roadtrips })).toBe(false);
  });
});

describe('the photos in the base (DEC-172)', () => {
  it('TRAV-08: refuses a product sheet or the article of a caution that is not published, and a caution as a cover', async () => {
    await publishGuides();
    const input = withCaution();
    const [, bethmale] = input.roadtrips;
    const [firstPhoto] = input.photos;
    const caution = input.photos.at(-1);
    if (!bethmale || !firstPhoto || !caution) throw new Error('The fixture is complete.');
    bethmale.photos.push('rechaud-habitacle');
    bethmale.cover = 'rechaud-habitacle';
    firstPhoto.products = ['fiche-absente'];
    caution.caution = { subject: 'Le réchaud à gaz', article: 'article-absent' };
    const error = await expectProblem(publish(input), 'VALIDATION_FAILED');
    expect(error.violations.map(violation => violation.message)).toEqual([
      'Photo rechaud-habitacle is not to reproduce: no cover.',
      'Article fiche-absente is not published.',
      'Article article-absent is not published.',
    ]);
    const tooMany = {
      ...firstPhoto,
      products: Array.from({ length: 7 }, (_, index) => `fiche-${index}`),
    };
    expect(isAccepted({ ...input, photos: [tooMany] })).toBe(false);
  });

  it('TRAV-09, PHOTO-05: a photo not to reproduce is out of list-photos and of its road trip, and has its page', async () => {
    await publishGuides();
    const input = withCaution();
    const [, bethmale] = input.roadtrips;
    const caution = input.photos.at(-1);
    if (!bethmale || !caution) throw new Error('The fixture is complete.');
    caution.roadtrip = 'roadtrip-9-lac-de-bethmale';
    caution.path = 'photos/roadtrip-9-lac-de-bethmale/rechaud-habitacle.webp';
    bethmale.photos.push('rechaud-habitacle');
    await publish(input);
    expect(await names()).not.toContain('rechaud-habitacle');
    expect(await names(true)).toContain('rechaud-habitacle');
    const roadtrip = await getRoadtrip.execute({
      language: 'fr',
      code: 'roadtrip-9-lac-de-bethmale',
    });
    expect(roadtrip.photos.map(item => item.name)).toEqual(['bethmale-soir', 'bethmale-matin']);
    expect(roadtrip.photoCount).toBe(2);
    const page = await getPhoto.execute({ language: 'fr', name: 'rechaud-habitacle' });
    expect(page.photo.caution).toMatchObject({ article: 'camping-sauvage' });
    expect(page.roadtrip?.code).toBe('roadtrip-9-lac-de-bethmale');
    expect(page).toMatchObject({ previous: null, next: null, siblings: [] });
    const neighbour = await getPhoto.execute({ language: 'fr', name: 'bethmale-soir' });
    expect(neighbour.siblings.map(item => item.name)).not.toContain('rechaud-habitacle');
    await expectProblem(
      getPhoto.execute({ language: 'fr', name: 'photo-absente' }),
      'PHOTO_NOT_FOUND',
    );
  });

  it('TRAV-10, SEL-02: the page of a photo, with its road trip, its articles, its lists, and its neighbours', async () => {
    await publishGuides();
    await publishSelections();
    const input = withCaution();
    input.photos = input.photos.map(item =>
      item.name === 'bethmale-soir'
        ? { ...item, selections: ['selection-toilettes-decathlon'] }
        : item,
    );
    await publish(input);
    const page = await getPhoto.execute({ language: 'fr', name: 'bethmale-soir' });
    expect(page.photo).toMatchObject({ name: 'bethmale-soir', caution: null });
    expect(page.photo).not.toHaveProperty('digest');
    expect(page.photo).not.toHaveProperty('entities');
    expect(page.roadtrip).toMatchObject({ code: 'roadtrip-9-lac-de-bethmale', photoCount: 2 });
    expect(page.articles.map(item => item.code)).toEqual(['camping-sauvage']);
    expect(page.selections.map(item => item.code)).toEqual(['selection-toilettes-decathlon']);
    expect(page).toMatchObject({ previous: null, next: 'bethmale-matin' });
    expect(page.siblings.map(item => item.name)).toEqual(['bethmale-matin']);
    const alone = await getPhoto.execute({ language: 'fr', name: 'matelas-installe' });
    expect(alone).toMatchObject({ roadtrip: null, previous: null, next: null, siblings: [] });
  });

  it('PHOTO-01, PHOTO-06, PHOTO-07: the page of a photo tells its context and shows the products of its outing', async () => {
    await publishGuides();
    await publishSelections();
    const [product] = selection('Amazon').products;
    if (!product) throw new Error('The fixture of a list holds a product.');
    const input = withCaution();
    input.photos = input.photos.map(item =>
      item.name === 'bethmale-soir'
        ? {
            ...item,
            story: 'Le soir au lac de Bethmale, la voiture aménagée garée face à l’eau.',
            place: 'Lac de Bethmale, Ariège',
            vehicle: 'Dacia Duster 3',
            month: '2026-03',
            keywords: ['voiture aménagée', 'lac de Bethmale'],
            productLinks: [{ ...product, selections: ['selection-toilettes-debutant'] }],
          }
        : item,
    );
    await publish(input);
    const page = await getPhoto.execute({ language: 'fr', name: 'bethmale-soir' });
    expect(page.photo).toMatchObject({
      place: 'Lac de Bethmale, Ariège',
      vehicle: 'Dacia Duster 3',
      month: '2026-03',
      keywords: ['voiture aménagée', 'lac de Bethmale'],
    });
    expect(page.photo.story).toContain('voiture aménagée');
    expect(page.photo).not.toHaveProperty('productLinks');
    expect(page.productLinks.map(item => item.code)).toEqual(['toilettes-seches-pliantes']);
    expect(page.productLinks[0]?.selections.map(item => item.code)).toEqual([
      'selection-toilettes-debutant',
    ]);
    const plain = await getPhoto.execute({ language: 'fr', name: 'bethmale-matin' });
    expect(plain.photo).toMatchObject({ story: null, place: null, month: null, keywords: [] });
    expect(plain.productLinks).toEqual([]);
    expect(isAccepted({ ...input, photos: [{ ...input.photos[0], month: '2026-11-21' }] })).toBe(
      false,
    );
  });

  it('GART-03: the photo and the carousel of an article, an unpublished photo left out, a caution in its own article only', async () => {
    await publishGuides();
    await publish(withCaution());
    const guide = await getArticle.execute({ code: 'camping-sauvage' });
    expect(guide.photo?.name).toBe('bethmale-matin');
    expect(guide.photos.map(item => item.name)).toEqual(['bethmale-soir', 'rechaud-habitacle']);
  });
});

describe('list-roadtrips, get-roadtrip, and list-photos', () => {
  it('TRAV-06: the road trips, the most recent first, without their story, with their cover and the zones', async () => {
    await publishGuides();
    await publish(publishable());
    const answer = await listRoadtrips.execute({ language: 'fr' });
    expect(answer.items.map(item => item.code)).toEqual([
      'roadtrip-9-lac-de-bethmale',
      'roadtrip-8-loudenvielle',
    ]);
    expect(answer.items[0]).not.toHaveProperty('story');
    expect(answer.items[0]).not.toHaveProperty('steps');
    expect(answer.items[0]).toMatchObject({ photoCount: 2, cover: { name: 'bethmale-matin' } });
    expect(answer.items[0]?.cover).not.toHaveProperty('digest');
    expect(answer.zones.map(zone => zone.code)).toEqual(['pyrenees', 'bretagne']);
  });

  it('TRAV-06, SEL-02: one road trip with its story, its steps, its photos in the order of shooting, its articles, and its lists', async () => {
    await publishGuides();
    await publishSelections();
    await publish(publishable());
    const roadtrip = await getRoadtrip.execute({
      language: 'fr',
      code: 'roadtrip-9-lac-de-bethmale',
    });
    expect(roadtrip.story).toBe('Je suis parti un vendredi soir.');
    expect(roadtrip.steps[0]?.photos.map(item => item.name)).toEqual(['bethmale-matin']);
    expect(roadtrip.photos.map(item => item.name)).toEqual(['bethmale-soir', 'bethmale-matin']);
    expect(roadtrip.articles.map(item => item.code)).toEqual(['camping-sauvage']);
    expect(roadtrip.selections.map(item => item.code)).toEqual(['selection-toilettes-debutant']);
    // DEC-334: the road trips around it, as the publication computed them.
    expect(roadtrip).toMatchObject({
      previous: { code: 'roadtrip-8-loudenvielle', title: 'Loudenvielle' },
      next: null,
    });
    await expectProblem(
      getRoadtrip.execute({ language: 'fr', code: 'roadtrip-absent' }),
      'ROADTRIP_NOT_FOUND',
    );
  });

  it('TRAV-13: the lists read the photos and the road trips of the last publication, in one document each', async () => {
    await publishGuides();
    const input = publishable();
    const [first] = input.photos;
    const [roadtrip] = input.roadtrips;
    if (!first || !roadtrip) throw new Error('The fixture holds a photo and a road trip.');
    await publish(input);
    // Written in the collections only, after the publication: the lists don't see them.
    await writePhotos('fr', [{ ...first, name: 'hors-liste', contentDigest: 'digest' }], []);
    const outside = { ...roadtrip, code: 'roadtrip-1-hors-liste', number: 1 };
    await writeRoadtrips(
      'fr',
      [{ ...outside, contentDigest: 'digest', publishedAt: new Date() }],
      [],
    );
    expect(await names()).not.toContain('hors-liste');
    const answer = await listRoadtrips.execute({ language: 'fr' });
    expect(answer.items.map(item => item.code)).not.toContain('roadtrip-1-hors-liste');
  });

  it('TRAV-07: the photos, the most recently taken first', async () => {
    await publishGuides();
    await publish(publishable());
    expect(await names()).toEqual([
      'bethmale-matin',
      'bethmale-soir',
      'matelas-installe',
      'loudenvielle-neige',
    ]);
  });
});

describe('get-navigation', () => {
  it('NAV-06: says whether a road trip is published', async () => {
    await publishArticles.execute(publishArticles.inputSchema.parse(publication()), caller);
    await publishSelections();
    await publish(publishable());
    const published = await getNavigation.execute();
    expect(published.roadtrips).toBe(true);
  });
});
