/**
 * The command publish-testimonies, the query get-testimony-topic, and the sheet of
 * testimonies of a guide (publication specification, section 8).
 */
import { describe, expect, it } from 'vitest';
import {
  ProblemError,
  type ContentLanguage,
  type PublishTestimoniesInput,
  type PublishedTestimony,
} from '@mva/shared';
import { readEvents } from '../src/firestore/events.js';
import * as getArticle from '../src/operations/get-article.js';
import * as getNavigation from '../src/operations/get-navigation.js';
import * as getTestimonyTopic from '../src/operations/get-testimony-topic.js';
import * as publishArticles from '../src/operations/publish-articles.js';
import * as publishTestimonies from '../src/operations/publish-testimonies.js';
import { publication, publishSelections, rejectionOf } from './fixtures.js';

/** DEC-303: a request of the corpus; its language is French when absent. */
type PublishTestimoniesRequest = Omit<PublishTestimoniesInput, 'language'> & {
  language?: ContentLanguage;
};

const caller = { actor: 'ADMINISTRATOR' as const };

function testimony(code: string, author: string): PublishedTestimony {
  return {
    code,
    author,
    country: null,
    own: false,
    content: `${author} raconte une nuit en voiture.`,
    source: `YouTube, chaîne de ${author}`,
    url: `https://www.youtube.com/watch?v=${code}`,
    caution: null,
  };
}

function testimonies(): PublishTestimoniesRequest {
  return {
    force: false,
    topics: [
      {
        code: 'hiver',
        name: "L'hiver",
        title: 'Hiver : témoignages de voyageurs',
        description: '3 voyageurs racontent l’hiver en voiture aménagée : Cédric, Rosa, Claire.',
        summary: null,
        category: 'couchage',
        article: 'se-chauffer-en-hiver',
        testimonies: [
          'temoignage-auteur-hiver',
          'temoignage-rosa-hiver',
          'temoignage-claire-hiver',
        ],
        products: ['choisir-glaciere'],
        selections: ['selection-toilettes-debutant', 'selection-absente'],
        more: 'temoignages-hiver',
      },
      {
        code: 'bivouac-sauvage',
        name: 'Le bivouac sauvage',
        title: 'Bivouac sauvage : témoignages de voyageurs',
        description: '2 voyageurs racontent le bivouac sauvage en voiture aménagée : Rosa, Katie.',
        summary:
          'Des nuits au bord des lacs et des forêts, racontées par celles qui les ont vécues.\n\nUn spot change tout.',
        category: 'bivouac',
        article: null,
        testimonies: ['temoignage-rosa-hiver', 'temoignage-katie-bivouac'],
        products: [],
        selections: [],
        more: null,
      },
    ],
    testimonies: [
      {
        code: 'temoignage-auteur-hiver',
        author: 'Cédric',
        country: null,
        own: true,
        content: 'Je dors avec un duvet chaud.',
        source: null,
        url: null,
        caution: null,
      },
      testimony('temoignage-rosa-hiver', 'Rosa'),
      { ...testimony('temoignage-claire-hiver', 'Claire'), country: 'Japon' },
      {
        ...testimony('temoignage-katie-bivouac', 'Katie'),
        caution: { subject: 'Le réchaud à gaz', article: 'camping-sauvage' },
      },
    ],
  };
}

async function publishFixtures(): Promise<void> {
  await publishArticles.execute(publishArticles.inputSchema.parse(publication()), caller);
}

async function publish(input: PublishTestimoniesRequest) {
  return publishTestimonies.execute(publishTestimonies.inputSchema.parse(input), caller);
}

function isAccepted(input: unknown): boolean {
  return publishTestimonies.inputSchema.safeParse(input).success;
}

async function expectProblem(promise: Promise<unknown>, code: string) {
  const error = await rejectionOf(promise);
  expect(error).toBeInstanceOf(ProblemError);
  expect((error as ProblemError).definition.code).toBe(code);
  return error as ProblemError;
}

describe('publish-testimonies', () => {
  it('TESTI-01, TESTI-02: adds, changes, removes, and appends one event per change', async () => {
    await publishFixtures();
    const first = await publish(testimonies());
    expect(first).toEqual({
      added: ['hiver', 'bivouac-sauvage'],
      changed: [],
      removed: [],
      unchanged: 0,
    });
    const next = testimonies();
    next.topics = next.topics.filter(topic => topic.code === 'hiver');
    next.testimonies = next.testimonies.filter(item => item.code !== 'temoignage-katie-bivouac');
    const [hiver] = next.topics;
    if (hiver) hiver.testimonies = ['temoignage-rosa-hiver', 'temoignage-auteur-hiver'];
    const second = await publish({ ...next, force: true });
    expect(second).toEqual({
      added: [],
      changed: ['hiver'],
      removed: ['bivouac-sauvage'],
      unchanged: 0,
    });
    const events = await readEvents({ types: ['TestimoniesPublishedEvent'], limit: 10 });
    expect(events.items).toHaveLength(2);
    expect(events.items[1]?.payload).toMatchObject({
      topics: { removed: ['bivouac-sauvage'] },
      testimonies: { removed: ['temoignage-katie-bivouac'] },
      force: true,
    });
  });

  it('TESTI-02: the same state sent twice changes nothing and appends no event', async () => {
    await publishFixtures();
    await publish(testimonies());
    const second = await publish(testimonies());
    expect(second).toEqual({ added: [], changed: [], removed: [], unchanged: 2 });
    const events = await readEvents({ types: ['TestimoniesPublishedEvent'], limit: 10 });
    expect(events.items).toHaveLength(1);
  });

  it('TESTI-02: refuses to remove more than 10% of the sheets without force', async () => {
    await publishFixtures();
    await publish(testimonies());
    const emptied = { ...testimonies(), topics: [], testimonies: [] };
    const error = await expectProblem(publish(emptied), 'TESTIMONY_REMOVAL_LIMIT_EXCEEDED');
    expect(error.parameters).toMatchObject({ count: 2, published: 2 });
    const forced = await publish({ ...emptied, force: true });
    expect(forced.removed).toEqual(['bivouac-sauvage', 'hiver']);
  });

  it('TESTI-04: refuses the whole request with one violation per problem', async () => {
    await publishFixtures();
    const input = testimonies();
    const [hiver, bivouac] = input.topics;
    const [, rosa, claire, katie] = input.testimonies;
    if (!hiver || !bivouac || !rosa || !claire || !katie)
      throw new Error('The fixture is complete.');
    bivouac.code = 'hiver';
    hiver.testimonies.push('temoignage-absent');
    hiver.article = 'article-absent';
    claire.url = null;
    katie.caution = { subject: 'La planche', article: 'planche-absente' };
    input.testimonies.push(rosa);
    const error = await expectProblem(publish(input), 'VALIDATION_FAILED');
    expect(error.violations.map(violation => violation.message)).toEqual([
      'Topic hiver is sent twice.',
      'Testimony temoignage-rosa-hiver is sent twice.',
      'Testimony temoignage-absent is not sent.',
      'Article article-absent is not published.',
      'Testimony temoignage-claire-hiver has no source or no url.',
      'Article planche-absente is not published.',
    ]);
  });

  it('TESTI-03, TESTI-05: the schema refuses more than 10 testimonies, a summary in Markdown, and any other field', () => {
    const input = testimonies();
    const [hiver] = input.topics;
    const [author] = input.testimonies;
    if (!hiver || !author) throw new Error('The fixture is complete.');
    expect(isAccepted(input)).toBe(true);
    const many = Array.from({ length: 11 }, (_, index) => `temoignage-${index}`);
    expect(isAccepted({ ...input, topics: [{ ...hiver, testimonies: many }] })).toBe(false);
    expect(isAccepted({ ...input, topics: [{ ...hiver, title: 'T'.repeat(71) }] })).toBe(false);
    const markdown = 'Un résumé avec un **gras** et un [lien](/ailleurs) au milieu du texte.';
    expect(isAccepted({ ...input, topics: [{ ...hiver, summary: markdown }] })).toBe(false);
    expect(isAccepted({ ...input, topics: [{ ...hiver, summary: 'Trop court.' }] })).toBe(false);
    expect(isAccepted({ ...input, testimonies: [{ ...author, email: 'a@b.fr' }] })).toBe(false);
    expect(isAccepted({ ...input, testimonies: [{ ...author, url: 'ftp://exemple.fr' }] })).toBe(
      false,
    );
  });
});

describe('get-testimony-topic, and get-article', () => {
  it('TESTI-08, SEL-02: one sheet with its summary, its testimonies in their order, its article, and its lists', async () => {
    await publishFixtures();
    await publishSelections();
    await publish(testimonies());
    const sheet = await getTestimonyTopic.execute({ language: 'fr', code: 'hiver' });
    expect(sheet).toMatchObject({
      count: 3,
      authors: ['Cédric', 'Rosa', 'Claire'],
      image: { name: 'se-chauffer-en-hiver' },
    });
    expect(sheet.summary).toBeNull();
    expect(sheet.testimonies.map(item => item.code)).toEqual([
      'temoignage-auteur-hiver',
      'temoignage-rosa-hiver',
      'temoignage-claire-hiver',
    ]);
    expect(sheet.testimonies[0]).not.toHaveProperty('contentDigest');
    expect(sheet.article?.code).toBe('se-chauffer-en-hiver');
    expect(sheet.selections.map(item => item.code)).toEqual(['selection-toilettes-debutant']);
    // TESTI-14, TESTI-15: the country of a testimony told abroad, and the page of /savoir that shows them all.
    expect(sheet.testimonies.map(item => item.country)).toEqual([null, null, 'Japon']);
    expect(sheet.more).toBe('temoignages-hiver');
    const other = await getTestimonyTopic.execute({ language: 'fr', code: 'bivouac-sauvage' });
    expect(other.summary).toContain('Un spot change tout.');
    expect(other.article).toBeNull();
    expect(other.more).toBeNull();
    expect(other.testimonies[1]?.caution).toEqual({
      subject: 'Le réchaud à gaz',
      article: 'camping-sauvage',
    });
    await expectProblem(
      getTestimonyTopic.execute({ language: 'fr', code: 'sujet-absent' }),
      'TESTIMONY_TOPIC_NOT_FOUND',
    );
  });

  it('TESTI-09: a guide answers its sheet of testimonies, another article null', async () => {
    await publishFixtures();
    await publish(testimonies());
    const guide = await getArticle.execute({ code: 'se-chauffer-en-hiver' });
    expect(guide.testimonies).toEqual({ code: 'hiver', name: "L'hiver", count: 3 });
    const other = await getArticle.execute({ code: 'camping-sauvage' });
    expect(other.testimonies).toBeNull();
  });
});

describe('get-navigation', () => {
  it('NAV-06: says whether a sheet of testimonies is published', async () => {
    await publishArticles.execute(publishArticles.inputSchema.parse(publication()), caller);
    await publishSelections();
    await publish(testimonies());
    const published = await getNavigation.execute();
    expect(published.testimonies).toBe(true);
    await publish({ ...testimonies(), topics: [], force: true });
    const withdrawn = await getNavigation.execute();
    expect(withdrawn.testimonies).toBe(false);
  });
});
