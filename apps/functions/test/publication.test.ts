/**
 * The command publish-articles and the queries list-articles and get-article (publication specification).
 */
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { describe, expect, it } from 'vitest';
import {
  ProblemError,
  publishedArticle,
  quoteBlock,
  type ComplianceRule,
  type PublishArticlesInput,
} from '@mva/shared';
import { wallOf, WALL_ARTICLES } from '../src/articles/wall.js';
import type { StoredArticleItem } from '../src/firestore/articles.js';
import { readEvents } from '../src/firestore/events.js';
import { forgetComplianceRules } from '../src/firestore/compliance-rules.js';
import * as getArticle from '../src/operations/get-article.js';
import * as ingestComplianceRules from '../src/operations/ingest-compliance-rules.js';
import * as listArticles from '../src/operations/list-articles.js';
import * as publishArticles from '../src/operations/publish-articles.js';
import { state } from './fake-clients.js';
import { publication, publishSelections, rejectionOf } from './fixtures.js';

const caller = { actor: 'ADMINISTRATOR' as const };

async function publish(input: PublishArticlesInput) {
  return publishArticles.execute(publishArticles.inputSchema.parse(input), caller);
}

/** IMG-08: a variant of an image, for its upload. */
function variant(object: string, width: number) {
  return { object, width, digest: 'b'.repeat(64) };
}

/** SEL-03: a product of Decathlon linked in the text, held by one list. */
function productLink() {
  return {
    code: 'seau-pliant',
    name: 'Seau pliant',
    label: null,
    phrase: 'Un seau qui se range à plat.',
    url: 'https://www.decathlon.fr/p/seau',
    shop: 'Decathlon',
    sheet: 'gestion-eau',
    photo: null,
    isCurrent: true,
    selections: ['selection-toilettes-decathlon', 'selection-absente'],
  };
}

async function expectProblem(promise: Promise<unknown>, code: string) {
  const error = await rejectionOf(promise);
  expect(error).toBeInstanceOf(ProblemError);
  expect((error as ProblemError).definition.code).toBe(code);
  return error as ProblemError;
}

/** DEC-197: a compliance rule of this category, its risk on these entities and subjects. */
function safetyRule(
  code: string,
  category: ComplianceRule['category'],
  entities: string[],
  topics: string[],
): ComplianceRule {
  return {
    code,
    category,
    rule: 'Ne jamais proposer une planche dans la voiture.',
    why: "Elle ne plie pas lors d'un choc.",
    warning: `Mise en garde ${code}.`,
    refs: entities,
    topics,
  };
}

describe('publish-articles', () => {
  it('DEC-403: a sheet keeps every one of its sources', async () => {
    const sources = Array.from(
      { length: 250 },
      (_, index) => `Source ${index} : https://a.fr/${index}`,
    );
    const input = publication();
    await publish({
      ...input,
      articles: input.articles.map(article => ({ ...article, sources })),
    });
    const [first] = input.articles;
    const read = await getArticle.execute({ code: first?.code ?? '' });
    expect(read.sources).toHaveLength(250);
  });

  it('PUB-02, PUB-06: adds, changes, removes, and leaves the others', async () => {
    const first = await publish(publication());
    expect(first.added).toHaveLength(12);

    const next = publication();
    next.articles = next.articles.filter(article => article.code !== 'gestion-eau');
    const changed = next.articles.find(article => article.code === 'buee-voiture');
    if (changed) changed.title = 'Un autre titre';
    const second = await publish({ ...next, force: true });
    expect(second).toMatchObject({
      added: [],
      changed: ['buee-voiture'],
      removed: ['gestion-eau'],
      unchanged: 10,
    });

    const events = await readEvents({ limit: 10 });
    expect(events.items.map(event => event.type)).toEqual([
      'ArticlesPublishedEvent',
      'ArticlesPublishedEvent',
    ]);
    expect(JSON.stringify(events.items[1]?.payload)).not.toContain('"body"');
  });

  it('PUB-24: the items of every article are written in one document, an article removed included', async () => {
    await publish(publication());
    const next = publication();
    next.articles = next.articles.filter(article => article.code !== 'gestion-eau');
    await publish({ ...next, force: true });
    const document = await getFirestore().collection('publications').doc('article-items').get();
    const items = document.get('items') as StoredArticleItem[];
    expect(new Set(items.map(item => item.code))).toEqual(
      new Set(next.articles.map(article => article.code)),
    );
    expect(items.find(item => item.code === 'buee-voiture')).not.toHaveProperty('chapters');
    const listed = await listArticles.execute(listArticles.inputSchema.parse({ size: 50 }));
    expect(listed.total).toBe(next.articles.length);
  });

  it('PUB-24: without the document of the items, the articles are read from their collection', async () => {
    await publish(publication());
    await getFirestore().collection('publications').doc('article-items').delete();
    const listed = await listArticles.execute(listArticles.inputSchema.parse({ size: 50 }));
    expect(listed.total).toBe(publication().articles.length);
  });

  it('PUB-02: the same state sent twice changes nothing and appends no event', async () => {
    await publish(publication());
    const second = await publish(publication());
    expect(second).toMatchObject({ added: [], changed: [], removed: [], unchanged: 12 });
    const journal = await readEvents({ limit: 10 });
    expect(journal.items).toHaveLength(1);
  });

  it('PUB-03: refuses to remove more than 10% of the articles without force', async () => {
    await publish(publication());
    const emptied = { ...publication(), articles: [] };
    const error = await expectProblem(publish(emptied), 'ARTICLE_REMOVAL_LIMIT_EXCEEDED');
    expect(error.parameters).toMatchObject({ count: 12 });
    const forced = await publish({ ...emptied, force: true });
    expect(forced.removed).toHaveLength(12);
  });

  it('PUB-04: refuses an unknown format, the Markdown body of format 1 included', async () => {
    await expectProblem(publish({ ...publication(), format: 1 }), 'ARTICLE_FORMAT_UNSUPPORTED');
  });

  it('PUB-05: refuses the whole request with one violation per problem', async () => {
    const input = publication();
    const [first, second] = input.articles;
    if (!first || !second) throw new Error('The fixtures hold articles.');
    const chapter = first.chapters[0];
    if (!chapter) throw new Error('The fixtures hold chapters.');
    first.related = ['absent-article'];
    first.entities = [...first.entities, ...first.entities];
    // The list of the cars is a page of the site: its link is no problem.
    chapter.content += '\n\nVoir [ailleurs](/autre-absent), ou [les voitures](/vehicules).';
    chapter.blocks.push({
      type: 'product',
      name: 'Bouilloire',
      brand: null,
      url: null,
      sheet: 'fiche-absente',
    });
    second.category = 'absent-category';
    second.product = { brand: 'Marque', url: 'https://example.com', advantages: [], drawbacks: [] };
    const error = await expectProblem(publish(input), 'VALIDATION_FAILED');
    expect(error.violations.map(violation => violation.message)).toEqual([
      'Related article absent-article is not sent.',
      'Link /autre-absent names no article sent.',
      'Product sheet fiche-absente is not sent.',
      `Entity ${first.code} is listed twice.`,
      'Category absent-category is not declared.',
      'Product is for a product only.',
    ]);
  });

  it('PUB-05: refuses a title too long, in the schema', () => {
    const input = publication();
    if (input.articles[0]) input.articles[0].title = 'x'.repeat(121);
    expect(publishArticles.inputSchema.safeParse(input).success).toBe(false);
  });

  it('PUB-10: refuses a block of an unknown type and a price, in the schema', () => {
    const input = publication();
    const chapter = input.articles[0]?.chapters[0];
    if (!chapter) throw new Error('The fixtures hold chapters.');
    const blocks: unknown[] = chapter.blocks;
    blocks.push({ type: 'video', url: 'https://example.com' });
    expect(publishArticles.inputSchema.safeParse(input).success).toBe(false);
    const priced = publication();
    const product = priced.articles[0];
    if (product) {
      product.type = 'product';
      Object.assign(product, {
        product: { brand: null, url: null, advantages: [], drawbacks: [], price: 10 },
      });
    }
    expect(publishArticles.inputSchema.safeParse(priced).success).toBe(false);
  });

  it('PUB-07: answers an upload URL for the missing images only', async () => {
    const input = publication();
    const stored = input.articles.find(article => article.image?.name === 'buee-voiture')?.image;
    if (stored) state.storedObjectDigests.set(`${stored.name}.webp`, stored.digest);
    const answer = await publish(input);
    const names = answer.imageUploads.map(upload => upload.name);
    expect(names).toHaveLength(9);
    expect(names).not.toContain('buee-voiture');
    expect(answer.imageUploads[0]?.uploadUrl).toMatch(/^https:\/\//);
  });

  it('IMG-08: answers an upload URL for the missing variants of the published images only', async () => {
    const input = publication();
    input.variants = [
      variant('buee-voiture.webp', 384),
      variant('buee-voiture.webp', 828),
      variant('image-inconnue.webp', 384),
    ];
    state.storedObjectDigests.set('buee-voiture.w828.webp', 'b'.repeat(64));
    const answer = await publish(input);
    expect(answer.variantUploads).toHaveLength(1);
    expect(answer.variantUploads[0]).toMatchObject({
      object: 'buee-voiture.webp',
      width: 384,
      objectName: 'buee-voiture.w384.webp',
    });
    expect(answer.variantUploads[0]?.uploadUrl).toMatch(/^https:\/\//);
  });

  it('IMG-08: refuses a variant of an unknown width, in the schema', () => {
    const input = {
      ...publication(),
      variants: [{ object: 'buee-voiture.webp', width: 500, digest: 'b'.repeat(64) }],
    };
    expect(publishArticles.inputSchema.safeParse(input).success).toBe(false);
  });
});

describe('the photos of the articles (PUB-17)', () => {
  it('PUB-17: refuses a photo listed twice, and a row of more than 8 (DEC-250)', async () => {
    const input = publication();
    const guide = input.articles.find(article => article.code === 'buee-voiture');
    if (!guide) throw new Error('The fixtures hold buee-voiture.');
    guide.photos = ['photo-a', 'photo-a'];
    const error = await expectProblem(publish(input), 'VALIDATION_FAILED');
    expect(error.violations.map(violation => violation.message)).toEqual([
      'Photo photo-a is listed twice.',
    ]);
    guide.photos = Array.from({ length: 9 }, (_, index) => `photo-${index}`);
    expect(publishArticles.inputSchema.safeParse(input).success).toBe(false);
  });

  it('PUB-17: an article without a photo reads null and an empty carousel', async () => {
    await publish(publication());
    const article = await getArticle.execute({ code: 'buee-voiture' });
    expect(article).toMatchObject({ photo: null, photos: [] });
  });
});

describe('list-articles and get-article', () => {
  it('LART-02, LART-03: the most recent first, and the categories in their rank', async () => {
    await publish(publication());
    const page = await listArticles.execute(listArticles.inputSchema.parse({ size: 5 }));
    expect(page).toMatchObject({ page: 1, size: 5, total: 12 });
    const dates = page.items.map(item => item.writtenOn);
    expect(dates).toEqual(
      dates.toSorted((first, second) => first.localeCompare(second)).toReversed(),
    );
    expect(page.items[0]).not.toHaveProperty('body');
    expect(page.items[0]).not.toHaveProperty('chapters');
    expect(page.categories.map(category => category.code)).toEqual(
      publication().categories.map(category => category.code),
    );
  });

  it('LART-01: filters by category and pages', async () => {
    await publish(publication());
    const firstPage = await listArticles.execute(
      listArticles.inputSchema.parse({ category: 'couchage', size: 2 }),
    );
    const secondPage = await listArticles.execute(
      listArticles.inputSchema.parse({ category: 'couchage', size: 2, page: 2 }),
    );
    expect(firstPage.items.every(item => item.category === 'couchage')).toBe(true);
    expect(firstPage.total).toBe(3);
    expect(secondPage.items).toHaveLength(1);
  });

  it('LART-01, LART-03: filters by type, with the categories of that type only', async () => {
    const input = publication();
    const product = input.articles.find(article => article.code === 'gestion-eau');
    if (!product) throw new Error('The fixtures hold gestion-eau.');
    product.type = 'product';
    product.product = {
      brand: 'Marque',
      url: 'https://example.com',
      advantages: ['Pratique.'],
      drawbacks: [],
    };
    await publish(input);
    const guides = await listArticles.execute(listArticles.inputSchema.parse({ type: 'guide' }));
    const products = await listArticles.execute(
      listArticles.inputSchema.parse({ type: 'product' }),
    );
    expect(guides.total).toBe(11);
    expect(guides.categories.map(category => category.code)).not.toContain('organisation');
    expect(products.items.map(item => item.code)).toEqual(['gestion-eau']);
    expect(products.categories.map(category => category.code)).toEqual(['organisation']);
  });

  it('LART-06: leaves a category out of the list and of its categories', async () => {
    await publish(publication());
    const page = await listArticles.execute(
      listArticles.inputSchema.parse({ excludedCategory: 'couchage', size: 50 }),
    );
    expect(page.total).toBe(9);
    expect(page.items.some(item => item.category === 'couchage')).toBe(false);
    expect(page.categories.map(category => category.code)).not.toContain('couchage');
  });

  it('LART-04: the articles of a list of codes, in its order, without an unknown code', async () => {
    await publish(publication());
    const answer = await listArticles.execute(
      listArticles.inputSchema.parse({ codes: ['gestion-eau', 'absent-code', 'buee-voiture'] }),
    );
    expect(answer.items.map(item => item.code)).toEqual(['gestion-eau', 'buee-voiture']);
  });

  it('GART-01: the article with its chapters, their blocks, its sources, and its related articles', async () => {
    await publish(publication());
    const article = await getArticle.execute({ code: 'chaussettes-pare-soleil' });
    const sent = publication().articles.find(item => item.code === 'chaussettes-pare-soleil');
    // CONV-11: a chapter sent without a chip has none.
    expect(article.chapters).toEqual(sent?.chapters.map(chapter => ({ ...chapter, chip: null })));
    expect(article.sources).toEqual(sent?.sources);
    expect(article.related.map(item => item.code)).toEqual(sent?.related);
    expect(article).not.toHaveProperty('body');
    expect(article).not.toHaveProperty('entities');
    expect(article).not.toHaveProperty('contentDigest');
    expect(article).not.toHaveProperty('fingerprint');
  });

  it('DEC-334: the sheets around a sheet, as the publication computed them; none for an older publication', async () => {
    const input = publication();
    const neighbours = {
      previous: { code: 'buee-voiture', title: '5. La buée' },
      next: null,
    };
    await publish({
      ...input,
      articles: input.articles.map(item =>
        item.code === 'chaussettes-pare-soleil' ? { ...item, ...neighbours } : item,
      ),
    });
    expect(await getArticle.execute({ code: 'chaussettes-pare-soleil' })).toMatchObject(neighbours);
    expect(await getArticle.execute({ code: 'buee-voiture' })).toMatchObject({
      previous: null,
      next: null,
    });
  });

  it('PUB-30: the summary of a sheet, read back; null without it', async () => {
    const input = publication();
    const summary = 'Une vitre entrouverte suffit.\n\nElle évacue l’air humide.';
    await publish({
      ...input,
      articles: input.articles.map(item =>
        item.code === 'chaussettes-pare-soleil' ? { ...item, summary } : item,
      ),
    });
    expect(await getArticle.execute({ code: 'chaussettes-pare-soleil' })).toMatchObject({
      summary,
    });
    expect(await getArticle.execute({ code: 'buee-voiture' })).toMatchObject({ summary: null });
  });

  it('PUB-30: refuses an empty summary, one past 900 characters, and Markdown, in the schema', () => {
    const [article] = publication().articles;
    const isAccepted = (summary: string | null) =>
      publishedArticle.safeParse({ ...article, summary }).success;
    expect([null, 'a'.repeat(900)].map(text => isAccepted(text))).toEqual([true, true]);
    expect(['', 'a'.repeat(901), 'Un mot **en gras**.'].map(text => isAccepted(text))).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('GART-01, DEC-193: a product sheet without a purchase link leaves `related`, a guide stays', async () => {
    const sent = publication();
    const [first, ...others] = sent.articles;
    if (!first) throw new Error('The fixture has no article.');
    const product = (code: string, url: string | null) => ({
      ...first,
      code,
      type: 'product' as const,
      title: `Produit ${code}`,
      image: null,
      entities: [code],
      product: { brand: null, url, advantages: [], drawbacks: [] },
      related: [],
    });
    await publish({
      ...sent,
      articles: [
        { ...first, related: ['gourde-avec-lien', 'gourde-sans-lien', ...first.related] },
        ...others,
        product('gourde-avec-lien', 'https://www.amazon.fr/dp/B000000002'),
        product('gourde-sans-lien', null),
      ],
    });
    const article = await getArticle.execute({ code: first.code });
    expect(article.related.map(item => item.code)).toEqual(['gourde-avec-lien', ...first.related]);
  });

  it('DEC-197: an article shows the warnings of its safety rules in play, never a legal one, never a link to itself', async () => {
    const sent = publication();
    const [first, second] = sent.articles.filter(article => article.type === 'guide');
    if (!first || !second) throw new Error('The fixture has no two guides.');
    await publish(sent);
    await ingestComplianceRules.execute(
      {
        fingerprint: 'a1b2c3d4e5f6',
        rules: [
          safetyRule(
            'par-sujet',
            'securite',
            [second.entities[0] ?? ''],
            [first.entities[0] ?? ''],
          ),
          safetyRule('loi', 'legal', [second.entities[0] ?? ''], [first.entities[0] ?? '']),
          safetyRule('son-sujet', 'securite', [first.entities[0] ?? ''], []),
          safetyRule('ailleurs', 'securite', ['entite-absente'], ['autre-entite-absente']),
        ],
      },
      { actor: 'ADMINISTRATOR' },
    );
    forgetComplianceRules();
    const article = await getArticle.execute({ code: first.code });
    expect(article.safety).toEqual([
      { rule: 'par-sujet', text: 'Mise en garde par-sujet.', link: `/${second.code}` },
      { rule: 'son-sujet', text: 'Mise en garde son-sujet.', link: null },
    ]);
  });

  it('PUB-11, PUB-12, GART-01: the priority and the notice; absent, their defaults', async () => {
    const sent = publication();
    const [first, ...others] = sent.articles;
    if (!first) throw new Error('The fixture has no article.');
    await publish({
      ...sent,
      articles: [
        {
          ...first,
          legalNotice: true,
        },
        ...others,
      ],
    });
    const article = await getArticle.execute({ code: first.code });
    expect(article.legalNotice).toBe(true);
    expect(article.priority).toBeNull();
    const plain = publishArticles.inputSchema.parse(publication()).articles[1];
    expect([plain?.priority, plain?.legalNotice]).toEqual([null, false]);
    const isAccepted = (changes: Record<string, unknown>) =>
      publishArticles.inputSchema.safeParse({ ...sent, articles: [{ ...first, ...changes }] })
        .success;
    expect(isAccepted({ priority: 6 })).toBe(false);
    expect(isAccepted({ priority: 1 })).toBe(true);
  });

  it('SEL-03: refuses a product link of the text without its entry, and an entry sent twice', async () => {
    const sent = publication();
    const [first, ...others] = sent.articles;
    const [chapter, ...chapters] = first?.chapters ?? [];
    if (!first || !chapter) throw new Error('The fixture has an article with a chapter.');
    const linked = {
      ...first,
      chapters: [
        { ...chapter, content: `${chapter.content}\n\nUn [seau](produit:seau-pliant) suffit.` },
        ...chapters,
      ],
    };
    const error = await expectProblem(
      publish({ ...sent, articles: [linked, ...others] }),
      'VALIDATION_FAILED',
    );
    expect(error.violations.map(violation => violation.message)).toEqual([
      'Link produit:seau-pliant has no entry in productLinks.',
    ]);
    const link = { ...productLink(), sheet: null };
    const twice = await expectProblem(
      publish({ ...sent, articles: [{ ...linked, productLinks: [link, link] }, ...others] }),
      'VALIDATION_FAILED',
    );
    expect(twice.violations.map(violation => violation.message)).toEqual([
      'Product link seau-pliant is sent twice.',
    ]);
  });

  it('SEL-02, SEL-03: the lists of an article and of its product links, read again; an unknown one left out', async () => {
    const sent = publication();
    const [first, ...others] = sent.articles;
    if (!first) throw new Error('The fixture has no article.');
    await publish({
      ...sent,
      articles: [
        {
          ...first,
          selections: ['selection-absente', 'selection-toilettes-decathlon'],
          productLinks: [productLink()],
        },
        ...others,
      ],
    });
    await publishSelections();
    const article = await getArticle.execute({ code: first.code });
    expect(article.selections.map(item => item.code)).toEqual(['selection-toilettes-decathlon']);
    expect(article.productLinks).toEqual([
      {
        ...productLink(),
        selections: [expect.objectContaining({ code: 'selection-toilettes-decathlon' })],
      },
    ]);
    const plain = await getArticle.execute({ code: 'camping-sauvage' });
    expect([plain.selections, plain.productLinks]).toEqual([[], []]);
  });

  it('PUB-19, GART-01: the article of an activity, read back as an item; null without it; refused when not sent', async () => {
    const sent = publication();
    const [first, second, ...others] = sent.articles;
    if (!first || !second) throw new Error('The fixture has two articles.');
    await publish({ ...sent, articles: [{ ...first, activity: second.code }, second, ...others] });
    const article = await getArticle.execute({ code: first.code });
    expect(article.activity).toEqual(expect.objectContaining({ code: second.code }));
    const plain = await getArticle.execute({ code: second.code });
    expect(plain.activity).toBeNull();
    const error = await expectProblem(
      publish({
        ...sent,
        articles: [{ ...first, activity: 'absent-activity' }, second, ...others],
      }),
      'VALIDATION_FAILED',
    );
    expect(error.violations.map(violation => violation.message)).toEqual([
      'Activity article absent-activity is not sent.',
    ]);
  });

  it('PUB-20, GART-01, SEO-09: the figures of a vehicle sheet, read back in the article and its item; null without them', async () => {
    const sent = publication();
    const [first, ...others] = sent.articles;
    if (!first) throw new Error('The fixture has an article.');
    const vehicle = {
      brand: 'Renault',
      bedLengthMin: 1.8,
      bedLengthMax: 1.9,
      headroom: null,
      wheelArchWidth: 1.17,
      length: null,
      bootVolume: 660,
      seats: 5,
      removableRearSeats: 'non',
      generations: [{ code: 'renault-kangoo-1', name: 'Renault Kangoo', from: 1997, to: 2007 }],
    };
    await publish({ ...sent, articles: [{ ...first, vehicle }, ...others] });
    const article = await getArticle.execute({ code: first.code });
    expect(article.vehicle).toEqual(vehicle);
    const [, second] = sent.articles;
    if (!second) throw new Error('The fixture has two articles.');
    const plain = await getArticle.execute({ code: second.code });
    expect(plain.vehicle).toBeNull();
    const listed = await listArticles.execute(listArticles.inputSchema.parse({ size: 50 }));
    const items = new Map(listed.items.map(item => [item.code, item]));
    expect(items.get(first.code)?.vehicle).toEqual(vehicle);
    expect(items.get(second.code)?.vehicle).toBeNull();
  });

  it('GART-02: an unknown code answers ARTICLE_NOT_FOUND', async () => {
    await expectProblem(getArticle.execute({ code: 'absent-code' }), 'ARTICLE_NOT_FOUND');
  });
});

describe('the caution of a testimony (MD-15, DEC-157)', () => {
  const testimony = {
    type: 'testimony',
    author: 'Rob77',
    source: 'forum Dacia Lodgy Club',
    url: 'https://example.org/topic/1',
    content: 'Rob77 pose trois planches dans le coffre.',
  };

  it('accepts a testimony with or without its caution', () => {
    expect(quoteBlock.safeParse(testimony).success).toBe(true);
    const caution = { subject: 'la planche dans la voiture', slug: 'planche-dans-la-voiture' };
    expect(quoteBlock.parse({ ...testimony, caution })).toMatchObject({ caution });
  });

  it('refuses a caution without a valid slug or subject', () => {
    expect(
      quoteBlock.safeParse({ ...testimony, caution: { subject: 'x', slug: '/planche' } }).success,
    ).toBe(false);
    expect(
      quoteBlock.safeParse({ ...testimony, caution: { subject: '', slug: 'planche' } }).success,
    ).toBe(false);
    expect(quoteBlock.safeParse({ ...testimony, caution: { slug: 'planche' } }).success).toBe(
      false,
    );
  });
});

/** The first article with its type of content. */
function withWall(): PublishArticlesInput {
  const sent = publication();
  return {
    ...sent,
    articles: sent.articles.map(article => {
      if (article.code === 'chaussettes-pare-soleil') {
        return {
          ...article,
          contentType: 'safety' as const,
        };
      }
      return article;
    }),
  };
}

/** GART-05: a published item of the mix, of this category and type. */
function wallItem(code: string, category: string, type: StoredArticleItem['type'] = 'guide') {
  return { code, category, type } as StoredArticleItem;
}

const PUBLISHED = [
  ...Array.from({ length: 20 }, (_, index) => wallItem(`bivouac-${index}`, 'bivouac')),
  ...Array.from({ length: 10 }, (_, index) => wallItem(`cuisine-${index}`, 'cuisine')),
  ...Array.from({ length: 10 }, (_, index) => wallItem(`hygiene-${index}`, 'hygiene')),
  wallItem('fiche', 'cuisine', 'product'),
];
const WALL_ARTICLE = { code: 'bivouac-0', category: 'bivouac' };
const WALL_RELATED = [wallItem('fiche', 'cuisine', 'product'), wallItem('bivouac-1', 'bivouac')];

/** GART-05: the codes of the wall of the mix at this time. */
function wallCodes(time: string): string[] {
  return wallOf(WALL_ARTICLE, WALL_RELATED, PUBLISHED, new Date(time)).map(entry => entry.code);
}

describe('the type of content and the wall (PUB-21, GART-05, DEC-226)', () => {
  it('PUB-21: the type of content, read back', async () => {
    await publish(withWall());
    const article = await getArticle.execute({ code: 'chaussettes-pare-soleil' });
    expect(article.contentType).toBe('safety');
    const plain = await getArticle.execute({ code: 'camping-sauvage' });
    expect(plain.contentType).toBe('guide');
  });

  it('PUB-21: an article stored before the field reads its type of content from its type', async () => {
    await publish(withWall());
    const collection = getFirestore().collection('articles');
    await collection.doc('chaussettes-pare-soleil').update({ contentType: FieldValue.delete() });
    const article = await getArticle.execute({ code: 'chaussettes-pare-soleil' });
    expect(article.contentType).toBe('guide');
  });

  it('GART-05: the guides of `related` first, then the others in a mix, never the article itself', async () => {
    await publish(withWall());
    const article = await getArticle.execute({ code: 'chaussettes-pare-soleil' });
    const codes = article.wall.map(item => item.code);
    // DEC-231: three reads, the guides of `related` first, never the article itself.
    expect(codes).toEqual(['buee-voiture', 'dormir-sous-la-pluie', 'installer-occultants']);
    expect(codes).not.toContain('chaussettes-pare-soleil');
  });
});

describe('the sheet of a model of car (PUB-26, PUB-27)', () => {
  it('gives back the sizes and the lessons taken over, and refuses a lesson taken over twice', async () => {
    const input = publication();
    const [first, second] = input.articles;
    const cell = {
      min: 1.75,
      max: 1.75,
      nature: 'auteur',
      version: null,
      isConfirmed: true,
      isCaution: false,
      sources: ['Dacia, notice', 'ADAC'],
    };
    const table = {
      versions: [null, 'Pack Sleep'],
      rows: [{ size: 'bedLength', cells: [cell, null] }],
    };
    const mattress = { length: 1.75, footWidth: 1, headWidth: 1.25 };
    const vehicleSizes = {
      configurations: [
        {
          setup: 'pont',
          name: null,
          ...table,
          drawing: { length: 1.75, footWidth: 1, headWidth: null, headroom: 0.75 },
        },
      ],
      common: table,
      // DEC-415: the four layouts, each with what decides it.
      layouts: [
        {
          layout: 'une-place-arriere',
          variant: 'pont',
          status: 'impossible',
          lesson: '/savoir/lit-une-place-arriere',
          checks: [
            {
              criterion: 'length',
              status: 'impossible',
              value: 1.5,
              note: 'pont',
              versions: ['Pack Sleep'],
              minimum: 1.75,
              sources: [{ name: 'Dacia', url: 'https://www.dacia.fr/duster.html' }],
            },
          ],
          mattresses: ['mousse-a-couper'],
          gear: [
            { item: 'matelas-pliable', product: 'matelas-pliable-dreamstar' },
            { item: 'sacs', product: null },
          ],
        },
      ],
    };
    // DEC-387: the one table of a sheet published before is still read.
    const before = { ...table, mattress };
    const formerCodes = ['duster-en-detail'];
    // PUB-28: how the sheet was made, and the day of its review.
    const made = {
      method: { notions: ['Dacia Duster 3', 'Le matelas'], ownMeasures: 3 },
      reviewedOn: '2026-12-21',
    };
    // PUB-29: the context is stored, and answered only when it is asked for.
    const context = { knowledge: '### Ce que la base sait aussi', lexicon: '- ludospace : …' };
    const articles = [
      { ...first, vehicleSizes, formerCodes, ...made, context },
      { ...second, vehicleSizes: before },
      ...input.articles.slice(2),
    ];
    await publish({ ...input, articles } as PublishArticlesInput);
    const code = first!.code;
    expect(await getArticle.execute({ code, requiresContext: true })).toMatchObject({ context });
    expect(await getArticle.execute({ code, requiresContext: false })).toMatchObject({
      context: null,
      vehicleSizes,
      formerCodes,
      ...made,
    });
    expect(await getArticle.execute({ code: second!.code })).toMatchObject({
      method: null,
      reviewedOn: null,
      vehicleSizes: before,
    });
    const listed = await listArticles.execute({ codes: [code, second!.code] });
    expect(listed.items.map(item => item.formerCodes)).toEqual([formerCodes, []]);
    const twice = articles.map(article => ({ ...article, formerCodes }));
    await expectProblem(
      publish({ ...input, articles: twice } as PublishArticlesInput),
      'VALIDATION_FAILED',
    );
  });
});

describe('the mix of the wall (GART-05)', () => {
  it('holds 3 articles at most, the categories in turn, never a product sheet', () => {
    const wall = wallOf(WALL_ARTICLE, WALL_RELATED, PUBLISHED, new Date('2026-11-20T14:05:00Z'));
    expect(wall).toHaveLength(WALL_ARTICLES);
    expect(wall[0]?.code).toBe('bivouac-1');
    expect(wall.some(entry => entry.type === 'product')).toBe(false);
    // After the guide near it, the other categories first.
    const categories = wall.slice(1, 3).map(entry => entry.category);
    expect(categories.toSorted((first, second) => first.localeCompare(second))).toEqual([
      'cuisine',
      'hygiene',
    ]);
  });

  it('keeps its order within an hour, and rotates with the hours', () => {
    expect(wallCodes('2026-11-20T14:05:00Z')).toEqual(wallCodes('2026-11-20T14:55:00Z'));
    expect(wallCodes('2026-11-20T14:05:00Z')).not.toEqual(wallCodes('2026-11-20T15:05:00Z'));
  });
});
