/**
 * The command publish-testimonies: makes the published sheets of testimonies and their testimonies equal to the state
 * that the corpus sends (TESTI-01 to TESTI-06, DEC-182).
 */
import {
  publishTestimoniesInput,
  ERROR_CODES,
  ProblemError,
  type PublishTestimoniesAnswer,
  type PublishTestimoniesInput,
} from '@mva/shared';
import { checkTestimonies, citedArticles } from '../articles/check-testimonies.js';
import { compare, digestOf, hasChanges, summaryOf } from '../articles/compare-state.js';
import { readArticleItems } from '../firestore/articles.js';
import { appendEvent } from '../firestore/events.js';
import { writeNavigation } from '../firestore/publications.js';
import {
  readTestimonyDigests,
  readTopicDigests,
  writeTestimonies,
} from '../firestore/testimonies.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = publishTestimoniesInput;

const REMOVAL_LIMIT_RATIO = 0.1;

export async function execute(
  input: PublishTestimoniesInput,
  caller: Caller,
): Promise<PublishTestimoniesAnswer> {
  const published = await readArticleItems([...new Set(citedArticles(input))]);
  checkTestimonies(input, new Set(published.map(item => item.code)));
  const now = new Date();
  const topics = input.topics.map(topic => ({
    ...topic,
    contentDigest: digestOf(topic),
    publishedAt: now,
  }));
  const testimonies = input.testimonies.map(testimony => ({
    ...testimony,
    contentDigest: digestOf(testimony),
  }));
  const topicDigests = await readTopicDigests(input.language);
  const topicChanges = compare(topics, topic => topic.code, topicDigests);
  const testimonyChanges = compare(
    testimonies,
    testimony => testimony.code,
    await readTestimonyDigests(input.language),
  );
  // TESTI-02: an empty list of sheets sent by mistake can't empty the section.
  if (!input.force && topicChanges.removed.length > topicDigests.size * REMOVAL_LIMIT_RATIO) {
    throw new ProblemError(ERROR_CODES.TESTIMONY_REMOVAL_LIMIT_EXCEEDED, {
      count: topicChanges.removed.length,
      published: topicDigests.size,
    });
  }
  await writeTestimonies(
    input.language,
    { topics: topicChanges.written, testimonies: testimonyChanges.written },
    { topics: topicChanges.removed, testimonies: testimonyChanges.removed },
  );
  // DEC-303: the navigation stays the French one.
  if (input.language === 'fr') await writeNavigation({ testimonies: input.topics.length > 0 });
  if (hasChanges(topicChanges) || hasChanges(testimonyChanges)) {
    await appendEvent({
      type: 'TestimoniesPublishedEvent',
      actor: caller.actor,
      origin: null,
      payload: {
        topics: summaryOf(topicChanges),
        testimonies: summaryOf(testimonyChanges),
        force: input.force,
        ...(input.language !== 'fr' && { language: input.language }),
      },
    });
  }
  return {
    added: topicChanges.added,
    changed: topicChanges.changed,
    removed: topicChanges.removed,
    unchanged: topics.length - topicChanges.added.length - topicChanges.changed.length,
  };
}
