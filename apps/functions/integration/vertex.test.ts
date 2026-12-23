/**
 * The functions on the resources of DEV: the real models of Vertex AI, and the knowledge that the corpus published
 * (CHAT-03, RET-01 to RET-06). The tests only read, except the question of the chat, which counts against the quota
 * of a visitor of its own and appends its event, as any question of the site.
 */
import { randomInt } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { embedText } from '../src/clients/vertex-embedding.js';
import { rankRecords } from '../src/clients/vertex-ranking.js';
import { retrieveKnowledge } from '../src/knowledge/retrieve-knowledge.js';
import * as askQuestion from '../src/operations/ask-question.js';
import * as getArticle from '../src/operations/get-article.js';

describe('Vertex AI', () => {
  it('embeds a text in 768 dimensions', async () => {
    const vector = await embedText('dormir dans sa voiture sous la pluie', 'RETRIEVAL_QUERY');
    expect(vector).toHaveLength(768);
  });

  it('ranks the relevant record first', async () => {
    const scores = await rankRecords('garder sa glacière au frais', [
      {
        id: 'pluie',
        title: 'Dormir sous la pluie',
        content: 'Garder les vitres entrouvertes quand il pleut.',
      },
      {
        id: 'glaciere',
        title: 'Choisir sa glacière',
        content: 'Une glacière garde les aliments au frais.',
      },
    ]);
    expect(scores.get('glaciere')).toBeGreaterThan(scores.get('pluie') ?? 1);
  });
});

describe('the knowledge of DEV', () => {
  it('reads a published article with its related articles', async () => {
    const article = await getArticle.execute({ code: 'buee-voiture' });
    expect(article.chapters.length).toBeGreaterThan(1);
    expect(article.related.length).toBeGreaterThan(0);
  });

  it('finds the expected article first, with its communities', async () => {
    const { knowledge } = await retrieveKnowledge({
      queryText: 'Comment éviter la buée dans la voiture le matin ?',
      topK: 5,
      maxReferences: 10,
      nodeCutoffRatio: 0.2,
      chapterCutoffRatio: 0.3,
    });
    expect(knowledge.anchorNodes[0]?.code).toBe('buee-voiture');
    expect(knowledge.rerankedChapters[0]?.document).toBe('buee-voiture');
    expect(knowledge.communitySummaries.length).toBeGreaterThan(0);
  });

  it('answers a question in French from the knowledge, with its sources', async () => {
    // A visitor of its own for each run, so that the daily quota of a visitor never refuses the test.
    const visitorAddress = `198.51.100.${randomInt(1, 255)}`;
    const answer = await askQuestion.execute(
      { question: 'Comment dormir dans sa voiture quand il pleut ?' },
      { actor: 'SITE', visitorAddress },
    );
    expect(answer.answer.length).toBeGreaterThan(100);
    expect(answer.sources.map(source => source.code)).toContain('dormir-sous-la-pluie');
  });
});
