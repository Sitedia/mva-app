/**
 * The chapters of the articles of the anchors (the articles that list them), reranked against the question, above the cutoff (RET-06, RET-08).
 */
import type { RerankedChapter } from '@mva/shared';
import { rankRecords } from '../clients/vertex-ranking.js';
import { withoutVideoLinks } from '../articles/video-links.js';
import { readChaptersOfEntities } from '../firestore/articles.js';

export async function rerankChapters(
  queryText: string,
  anchorCodes: string[],
  maxReferences: number,
  cutoffRatio: number,
): Promise<{
  chapters: RerankedChapter[];
  // The score of each chapter, in the same order: they stay out of the knowledge (RET-09).
  scores: number[];
  droppedChapterCount: number;
}> {
  const chaptersByArticle = await readChaptersOfEntities(anchorCodes);
  const chapters = [...chaptersByArticle].flatMap(([code, articleChapters]) =>
    articleChapters.map(chapter => ({
      id: `${code}#${chapter.id}`,
      chapter: {
        document: code,
        chunk: chapter.id,
        chapter: chapter.title,
        content: withoutVideoLinks(chapter.content),
      },
    })),
  );
  const scores = await rankRecords(
    queryText,
    chapters.map(({ id, chapter }) => ({ id, title: chapter.chapter, content: chapter.content })),
  );
  const ranked = chapters
    .map(({ id, chapter }) => ({ chapter, score: scores.get(id) ?? 0 }))
    .toSorted((first, second) => second.score - first.score);
  const best = ranked[0]?.score ?? 0;
  const aboveCutoff = best > 0 ? ranked.filter(entry => entry.score >= best * cutoffRatio) : [];
  const kept = aboveCutoff.slice(0, maxReferences);
  return {
    chapters: kept.map(entry => entry.chapter),
    scores: kept.map(entry => entry.score),
    droppedChapterCount: chapters.length - aboveCutoff.length,
  };
}
