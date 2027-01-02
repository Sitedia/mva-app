/**
 * The command publish-showrooms and the queries list-showrooms and get-showroom (publication
 * specification, section 6).
 */
import { getFirestore } from 'firebase-admin/firestore';
import { describe, expect, it } from 'vitest';
import {
  getShowroomAnswer,
  ProblemError,
  type ContentLanguage,
  type PublishShowroomsInput,
} from '@mva/shared';
import { readEvents } from '../src/firestore/events.js';
import * as getNavigation from '../src/operations/get-navigation.js';
import * as getShowroom from '../src/operations/get-showroom.js';
import * as listShowrooms from '../src/operations/list-showrooms.js';
import * as publishArticles from '../src/operations/publish-articles.js';
import * as publishShowrooms from '../src/operations/publish-showrooms.js';
import { publication, rejectionOf, selection } from './fixtures.js';

/** DEC-303: a request of the corpus; its language is French when absent. */
type PublishShowroomsRequest = Omit<PublishShowroomsInput, 'language' | 'announcements'> & {
  language?: ContentLanguage;
};

const caller = { actor: 'ADMINISTRATOR' as const };
const DIGEST = 'b'.repeat(64);

function showrooms(): PublishShowroomsRequest {
  const showroom = {
    kind: 'shop' as const,
    partnership: 'none' as const,
    reviewed: false,
    description: 'Le matériel testé dans la voiture.',
    writtenOn: '2026-11-13',
    updatedOn: '2026-11-13',
    image: null,
    intro: 'Le matériel que j’emporte, testé nuit après nuit.',
    selections: [],
  };
  return {
    shops: [
      {
        name: 'Amazon',
        domains: ['amazon.fr', 'amzn.to', 'amzn.eu', 'link.amazon'],
        affiliate: true,
        recommended: true,
      },
      { name: 'Decathlon', domains: ['decathlon.fr'], affiliate: false, recommended: true },
    ],
    showrooms: [
      {
        ...showroom,
        code: 'decathlon',
        name: 'Decathlon',
        order: 2,
        title: 'Le matériel testé, disponible chez Decathlon',
        sections: [],
        languages: [],
      },
      {
        ...showroom,
        code: 'amazon',
        name: 'Amazon',
        order: 1,
        partnership: 'affiliate',
        title: 'Le matériel testé, disponible sur Amazon',
        image: { name: 'materiel-voiture-amenagee', digest: DIGEST, alt: 'Le matériel' },
        sections: [
          {
            category: 'cuisine',
            categoryName: 'Cuisine',
            intro: 'Pour les repas dehors.',
            products: [],
          },
        ],
        selections: ['selection-toilettes-debutant', 'selection-toilettes-decathlon'],
        languages: [],
      },
    ],
    selections: [selection('Amazon'), selection('Decathlon')],
  };
}

async function publishGuides(): Promise<void> {
  await publishArticles.execute(publishArticles.inputSchema.parse(publication()), caller);
}

async function publish(input: PublishShowroomsRequest) {
  return publishShowrooms.execute(publishShowrooms.inputSchema.parse(input), caller);
}

async function expectProblem(promise: Promise<unknown>, code: string) {
  const error = await rejectionOf(promise);
  expect(error).toBeInstanceOf(ProblemError);
  expect((error as ProblemError).definition.code).toBe(code);
  return error as ProblemError;
}

describe('publish-showrooms', () => {
  it('SHOW-01, SHOW-02: replaces the whole state, answers the counts and the missing images, and appends its event', async () => {
    await publishGuides();
    const answer = await publish(showrooms());
    expect(answer).toMatchObject({ showrooms: 2, shops: 2 });
    expect(answer.imageUploads.map(upload => upload.name)).toEqual(['materiel-voiture-amenagee']);
    await publish({ ...showrooms(), showrooms: showrooms().showrooms.slice(1) });
    const listed = await listShowrooms.execute({ language: 'fr' });
    expect(listed.items.map(item => item.code)).toEqual(['amazon']);
    const events = await readEvents({ types: ['ShowroomsPublishedEvent'], limit: 10 });
    expect(events.items.map(event => event.payload['codes'])).toEqual([
      ['decathlon', 'amazon'],
      ['amazon'],
    ]);
  });

  it('SHOW-02: refuses the whole request with one violation per problem', async () => {
    const input = publication();
    const product = input.articles.find(article => article.code === 'gestion-eau');
    if (!product) throw new Error('The fixtures hold gestion-eau.');
    product.type = 'product';
    product.product = { brand: null, url: null, advantages: [], drawbacks: [] };
    await publishArticles.execute(publishArticles.inputSchema.parse(input), caller);
    const sent = showrooms();
    const [decathlon, amazon] = sent.showrooms;
    const [amazonShop] = sent.shops;
    const [section] = amazon?.sections ?? [];
    if (!decathlon || !amazon || !amazonShop || !section)
      throw new Error('The fixture is complete.');
    decathlon.code = 'gestion-eau';
    decathlon.order = 1;
    amazon.sections.push(section);
    amazon.selections.push('selection-absente');
    sent.shops.push({
      name: 'Amazon Europe',
      domains: ['amzn.eu'],
      affiliate: amazonShop.affiliate,
      recommended: false,
    });
    const elsewhere = { ...selection('Amazon'), url: 'https://www.example.com/liste' };
    sent.selections.push(elsewhere, {
      ...selection('Decathlon'),
      code: 'selection-ailleurs',
      shop: 'Ailleurs',
      article: 'gestion-eau',
    });
    const error = await expectProblem(publish(sent), 'VALIDATION_FAILED');
    expect(error.violations.map(violation => violation.message)).toEqual([
      'Domain amzn.eu belongs to two shops.',
      'List selection-toilettes-debutant is sent twice.',
      'The address of list selection-toilettes-debutant is not on a domain of Amazon.',
      'The shop Ailleurs of list selection-ailleurs is not sent.',
      'Article gestion-eau of list selection-ailleurs is not a published guide.',
      'Order 1 is given to two showrooms.',
      'Code gestion-eau is the code of a product sheet.',
      'Section cuisine is not unique.',
      'List selection-absente is not sent.',
    ]);
  });

  it('SEL-01: accepts the shops and the showrooms of before the lists, without a list', () => {
    const [amazon, decathlon] = showrooms().shops;
    const input = publishShowrooms.inputSchema.parse({
      ...showrooms(),
      shops: [{ ...amazon, recommended: undefined }, decathlon],
      showrooms: showrooms().showrooms.map(showroom => ({ ...showroom, selections: undefined })),
      selections: undefined,
    });
    expect(input.shops[0]?.recommended).toBe(false);
    expect(input.showrooms[0]?.selections).toEqual([]);
    expect(input.selections).toEqual([]);
  });

  it('SEL-01, DEC-213: a list without the guide of its kit, from a corpus before it, has none', () => {
    const { article: _article, ...before } = selection('Amazon');
    const input = publishShowrooms.inputSchema.parse({ ...showrooms(), selections: [before] });
    expect(input.selections[0]?.article).toBeNull();
  });

  it('SEL-07, DEC-221: a list without the image of its kit, from a corpus before it, has none', () => {
    const { image: _image, ...before } = selection('Amazon');
    const input = publishShowrooms.inputSchema.parse({ ...showrooms(), selections: [before] });
    expect(input.selections[0]?.image).toBeNull();
  });

  it('DEC-249: a list carries the photo of the author that illustrates it, null from a corpus before it', () => {
    const { photo: _photo, ...before } = selection('Amazon');
    const input = publishShowrooms.inputSchema.parse({ ...showrooms(), selections: [before] });
    expect(input.selections[0]?.photo).toBeNull();
    const photo = {
      name: 'sac-de-couchage',
      path: 'photos/divers/sac-de-couchage.webp',
      alt: 'Un sac',
    };
    const withPhoto = { ...showrooms(), selections: [{ ...selection('Amazon'), photo }] };
    expect(publishShowrooms.inputSchema.parse(withPhoto).selections[0]?.photo).toEqual(photo);
    const extra = {
      ...withPhoto,
      selections: [{ ...selection('Amazon'), photo: { ...photo, size: 1 } }],
    };
    expect(publishShowrooms.inputSchema.safeParse(extra).success).toBe(false);
  });
});

describe('list-showrooms and get-showroom', () => {
  it('SHOW-05: the showrooms in their order, and the shops', async () => {
    await publishGuides();
    await publish(showrooms());
    const answer = await listShowrooms.execute({ language: 'fr' });
    expect(answer.items.map(item => item.code)).toEqual(['amazon', 'decathlon']);
    expect(answer.items[0]).not.toHaveProperty('intro');
    expect(answer.shops.find(shop => shop.name === 'Amazon')?.affiliate).toBe(true);
    expect(answer.shops.find(shop => shop.name === 'Decathlon')?.affiliate).toBe(false);
    expect(answer.shops.every(shop => shop.recommended)).toBe(true);
    expect(answer).not.toHaveProperty('selections');
  });

  it('SHOW-05: an empty state before the first publication', async () => {
    expect(await listShowrooms.execute({ language: 'fr' })).toEqual({ items: [], shops: [] });
  });

  it('SHOW-06: one showroom with its lists read again', async () => {
    await publishGuides();
    const sent = showrooms();
    const [amazonList] = sent.selections;
    if (!amazonList) throw new Error('The fixture is complete.');
    amazonList.article = 'camping-sauvage';
    await publish(sent);
    const showroom = await getShowroom.execute({ language: 'fr', code: 'amazon' });
    // SEL-02: its lists, in their order.
    expect(showroom.selections.map(item => item.code)).toEqual([
      'selection-toilettes-debutant',
      'selection-toilettes-decathlon',
    ]);
    expect(showroom.selections[1]?.url).toBeNull();
    // SEL-01, DEC-213: the guide of a kit, null for a list without one.
    expect(showroom.selections.map(item => item.article)).toEqual(['camping-sauvage', null]);
    // DEC-249: the photo of a kit, null for a list without one.
    expect(showroom.selections.map(item => item.photo)).toEqual([null, null]);
    await expectProblem(
      getShowroom.execute({ language: 'fr', code: 'absent' }),
      'SHOWROOM_NOT_FOUND',
    );
  });

  it('SHOW-06, DEC-248: the products of a section, as sent, with their short name; none for a section without', async () => {
    await publishGuides();
    const sent = showrooms();
    const [decathlon, amazon] = sent.showrooms;
    if (!decathlon || !amazon) throw new Error('The fixture is complete.');
    const [product] = selection('Amazon').products;
    if (!product) throw new Error('The fixture is complete.');
    decathlon.sections = [
      {
        category: 'couchage',
        categoryName: 'Couchage',
        intro: null,
        products: [
          {
            ...product,
            label: 'Mon sac de couchage',
            title: 'Sac de couchage pour dormir en voiture',
            description: 'Un sac de couchage et son usage en voiture.',
            presentation: 'Un sac de couchage pour les nuits fraîches.',
            reads: [36, 19],
            tests: [{ code: 'temoignage-auteur-sac', content: 'Je dors au chaud.' }],
            replacement: 'Remplacé par un sac plus chaud.',
          },
        ],
      },
    ];
    await publish(sent);
    const withProducts = await getShowroom.execute({ language: 'fr', code: 'decathlon' });
    // DEC-339, DEC-340: each product keeps its presentation, its reads, and its test (SHOW-12).
    expect(withProducts.sections[0]?.products).toEqual([
      {
        ...product,
        label: 'Mon sac de couchage',
        title: 'Sac de couchage pour dormir en voiture',
        description: 'Un sac de couchage et son usage en voiture.',
        presentation: 'Un sac de couchage pour les nuits fraîches.',
        reads: [36, 19],
        tests: [{ code: 'temoignage-auteur-sac', content: 'Je dors au chaud.' }],
        replacement: 'Remplacé par un sac plus chaud.',
      },
    ]);
    const withArticles = await getShowroom.execute({ language: 'fr', code: 'amazon' });
    expect(withArticles.sections[0]?.products).toEqual([]);
    // The site reads an answer of an older backend, without the products of its sections, as none.
    const older = {
      ...withArticles,
      sections: withArticles.sections.map(({ products: _products, ...section }) => section),
    };
    expect(getShowroomAnswer.parse(older).sections[0]?.products).toEqual([]);
  });

  it('SEL-01, DEC-248: a list holds 60 products at most, and a product without a short name reads as null', () => {
    const [product] = selection('Amazon').products;
    if (!product) throw new Error('The fixture is complete.');
    const { label: _label, ...withoutLabel } = product;
    const listOf = (count: number) => ({
      ...showrooms(),
      selections: [
        {
          ...selection('Amazon'),
          products: Array.from({ length: count }, (_, index) => ({
            ...withoutLabel,
            code: `produit-${index}`,
          })),
        },
      ],
    });
    const parsed = publishShowrooms.inputSchema.safeParse(listOf(60));
    expect(parsed.success).toBe(true);
    expect(parsed.data?.selections[0]?.products[0]?.label).toBeNull();
    expect(publishShowrooms.inputSchema.safeParse(listOf(61)).success).toBe(false);
  });
});

describe('a showroom stored before DEC-391', () => {
  it('is answered without the fields withdrawn since: the site parses a strict answer', async () => {
    await publishGuides();
    await publish(showrooms());
    const document = getFirestore().collection('publications').doc('showrooms');
    const snapshot = await document.get();
    const stored = snapshot.get('showrooms') as object[];
    await document.update({
      showrooms: stored.map(item => ({ ...item, featured: [], articles: [] })),
    });
    const showroom = await getShowroom.execute({ language: 'fr', code: 'amazon' });
    expect(getShowroomAnswer.safeParse(showroom).success).toBe(true);
  });
});

describe('get-navigation', () => {
  it('NAV-06: answers an empty navigation before any publication', async () => {
    expect(await getNavigation.execute()).toEqual({
      roadtrips: false,
      testimonies: false,
      showrooms: [],
      knowledge: null,
    });
  });

  it('NAV-06: holds the showrooms in their order', async () => {
    await publishGuides();
    await publish(showrooms());
    const navigation = await getNavigation.execute();
    expect(navigation.showrooms).toEqual([
      { code: 'amazon', name: 'Amazon' },
      { code: 'decathlon', name: 'Decathlon' },
    ]);
    await publish({ ...showrooms(), showrooms: [] });
    expect(await getNavigation.execute()).toMatchObject({
      showrooms: [],
    });
  });

  it('DEC-237: holds the size of the knowledge counted by the corpus, kept when a publication has none', async () => {
    await publishGuides();
    await publish({
      ...showrooms(),
      knowledge: { concepts: 856, testimonies: 361, relations: 4555 },
    });
    const counted = await getNavigation.execute();
    expect(counted.knowledge).toEqual({ concepts: 856, testimonies: 361, relations: 4555 });
    await publish(showrooms());
    const kept = await getNavigation.execute();
    expect(kept.knowledge).toEqual({ concepts: 856, testimonies: 361, relations: 4555 });
  });
});
