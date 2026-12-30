/** PAGE-14, DEC-437: the chapters that the table of contents of a sheet links to. */
import type { GetArticleAnswer } from '@mva/shared';

const MIN_CHAPTERS = 4;

type ContentsLink = { id: string; title: string };

/** None for a model of car, which has no number, nor for a sheet of fewer than 4 chapters. */
export function tableOfContents({
  order,
  chapters,
}: Pick<GetArticleAnswer, 'order' | 'chapters'>): ContentsLink[] {
  const isLongSheet = order !== null && chapters.length >= MIN_CHAPTERS;
  return isLongSheet ? chapters.map(({ id, title }) => ({ id, title })) : [];
}
