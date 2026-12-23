/**
 * The checks of a publication of the testimonies across its sheets and its testimonies, made before anything is
 * written: the whole request is refused with one violation per problem (TESTI-04). The checks of one field are in the
 * schema of libs/shared.
 */
import {
  ERROR_CODES,
  ProblemError,
  type PublishTestimoniesInput,
  type PublishedTestimony,
  type PublishedTestimonyTopic,
  type Violation,
} from '@mva/shared';

/** The codes of the articles that the sheets and the cautions of the testimonies cite. */
export function citedArticles(input: PublishTestimoniesInput): string[] {
  return [
    ...input.topics.flatMap(topic => topicArticles(topic)),
    ...input.testimonies.flatMap(testimony => cautionArticles(testimony)),
  ];
}

function cautionArticles(testimony: PublishedTestimony): string[] {
  return testimony.caution ? [testimony.caution.article] : [];
}

function topicArticles(topic: PublishedTestimonyTopic): string[] {
  return [...(topic.article ? [topic.article] : []), ...topic.products];
}

/** `published`: the codes of the published articles among the ones cited. */
export function checkTestimonies(input: PublishTestimoniesInput, published: Set<string>): void {
  const sent = new Set(input.testimonies.map(testimony => testimony.code));
  const violations: Violation[] = [
    ...sentTwice(
      'topics',
      'Topic',
      input.topics.map(topic => topic.code),
    ),
    ...sentTwice(
      'testimonies',
      'Testimony',
      input.testimonies.map(testimony => testimony.code),
    ),
    ...input.topics.flatMap((topic, index) =>
      [
        ...sentTwice(`topics.${index}`, 'Testimony', topic.testimonies).map(
          violation => violation.message,
        ),
        ...missing(topic.testimonies, sent, 'Testimony', 'is not sent'),
        ...missing(topicArticles(topic), published, 'Article', 'is not published'),
      ].map(message => ({ path: `topics.${index}`, message })),
    ),
    ...input.testimonies.flatMap((testimony, index) =>
      testimonyProblems(testimony, published).map(message => ({
        path: `testimonies.${index}`,
        message,
      })),
    ),
  ];
  if (violations.length > 0) throw new ProblemError(ERROR_CODES.VALIDATION_FAILED, {}, violations);
}

/** TESTI-03, TESTI-06: another traveller is always sourced, and a caution leads to a published article. */
function testimonyProblems(testimony: PublishedTestimony, published: Set<string>): string[] {
  const isUnsourced = testimony.source === null || testimony.url === null;
  return [
    isUnsourced && !testimony.own ? `Testimony ${testimony.code} has no source or no url.` : '',
    ...missing(cautionArticles(testimony), published, 'Article', 'is not published'),
  ].filter(message => message !== '');
}

function missing(codes: string[], known: Set<string>, noun: string, problem: string): string[] {
  return [...new Set(codes)]
    .filter(code => !known.has(code))
    .map(code => `${noun} ${code} ${problem}.`);
}

function sentTwice(path: string, noun: string, values: string[]): Violation[] {
  const repeated = new Set(values.filter((value, index) => values.indexOf(value) !== index));
  return [...repeated].map(value => ({ path, message: `${noun} ${value} is sent twice.` }));
}
