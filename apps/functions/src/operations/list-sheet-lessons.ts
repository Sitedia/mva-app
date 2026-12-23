/**
 * The query list-sheet-lessons: the lessons of « Continuer la lecture » under a page (DOC-18, DEC-358). First the lessons
 * that deepen its numbered sheet and show at least one product, in their global order, 10 at most; when they are fewer
 * than 5, other lessons drawn at random complete them up to 5. Never a lesson on a model of car, a page of testimonies,
 * nor the page itself. The draw changes once an hour, like the wall of an article, so that the links of a page reach
 * every lesson over the days.
 */
import {
  MAX_SHEET_LESSONS,
  MIN_SHEET_LESSONS,
  listSheetLessonsInput,
  type ListSheetLessonsAnswer,
  type ListSheetLessonsInput,
  type SheetLesson,
} from '@mva/shared';
import { hourOf, randomOf, shuffled } from '../articles/seeded-random.js';
import { readAllDocumentItems, type ListedDocument } from '../firestore/documents.js';

export const inputSchema = listSheetLessonsInput;

export async function execute(input: ListSheetLessonsInput): Promise<ListSheetLessonsAnswer> {
  const all = await readAllDocumentItems(input.language);
  return { items: sheetLessonsOf(all, input, new Date()) };
}

/** The lessons of a page among the tiles of every document, drawn with the hour of `now`. */
export function sheetLessonsOf(
  all: ListedDocument[],
  input: Pick<ListSheetLessonsInput, 'sheet' | 'except'>,
  now: Date,
): SheetLesson[] {
  // A document stored before the kinds is a lesson (DEC-287); a list written before DOC-18 knows no product.
  const lessons = all.filter(
    item =>
      (item.kind ?? 'lecon') === 'lecon' &&
      item.indexable &&
      !item.vehicle &&
      item.code !== input.except,
  );
  const own = lessons
    .filter(item => item.pillar.slug === input.sheet && (item.productCount ?? 0) > 0)
    .toSorted((first, second) => first.rank - second.rank || first.code.localeCompare(second.code))
    .slice(0, MAX_SHEET_LESSONS);
  const missing = MIN_SHEET_LESSONS - own.length;
  const taken = new Set(own.map(item => item.code));
  const random = randomOf(`${input.sheet}:${input.except ?? ''}:${hourOf(now)}`);
  const drawn =
    missing > 0
      ? shuffled(
          lessons.filter(item => !taken.has(item.code)),
          random,
        ).slice(0, missing)
      : [];
  return [...own, ...drawn].map(item => sheetLessonOf(item));
}

function sheetLessonOf(item: ListedDocument): SheetLesson {
  return {
    code: item.code,
    name: item.name,
    description: item.description,
    photo: item.productPhoto ?? null,
    pagePhoto: item.pagePhoto ?? null,
  };
}
