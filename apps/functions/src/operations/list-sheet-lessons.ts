/**
 * The query list-sheet-lessons: the lessons of « Continuer la lecture » under a sheet or a lesson (DOC-18, DEC-399),
 * three at most, never the page itself.
 */
import {
  listSheetLessonsInput,
  type ListSheetLessonsAnswer,
  type ListSheetLessonsInput,
  type SheetLesson,
} from '@mva/shared';
import { readAllDocumentItems, type ListedDocument } from '../firestore/documents.js';

export const inputSchema = listSheetLessonsInput;

export async function execute(input: ListSheetLessonsInput): Promise<ListSheetLessonsAnswer> {
  const all = await readAllDocumentItems(input.language);
  return { items: sheetLessonsOf(all, input) };
}

/**
 * Always the same ones, so that a robot finds the same links at each visit, about the subject of the page only. Under a
 * sheet: the first lesson of its subject, which opens the path of its lessons, then the first other one that shows a
 * product, else the second. Under a lesson: the two that follow it in its subject, the first ones after the last, then
 * the first page of testimonies of the subject.
 */
export function sheetLessonsOf(
  all: ListedDocument[],
  input: Pick<ListSheetLessonsInput, 'sheet' | 'except'>,
): SheetLesson[] {
  const own = all
    .filter(item => item.indexable && !item.vehicle && item.pillar.slug === input.sheet)
    .toSorted((first, second) => first.rank - second.rank || first.code.localeCompare(second.code));
  const lessons = own.filter(item => (item.kind ?? 'lecon') === 'lecon');
  const listed = input.except ? lessonsAfter(input.except, own, lessons) : firstLessons(lessons);
  return listed.map(item => sheetLessonOf(item));
}

function firstLessons(lessons: ListedDocument[]): ListedDocument[] {
  const [first, ...others] = lessons;
  if (!first) return [];
  const second = others.find(item => (item.productCount ?? 0) > 0) ?? others[0];
  return second ? [first, second] : [first];
}

function lessonsAfter(
  page: string,
  own: ListedDocument[],
  lessons: ListedDocument[],
): ListedDocument[] {
  const rank = own.find(item => item.code === page)?.rank ?? -1;
  const others = lessons.filter(item => item.code !== page);
  const following = [
    ...others.filter(item => item.rank > rank),
    ...others.filter(item => item.rank <= rank),
  ].slice(0, 2);
  const testimonies = own.find(item => item.kind === 'temoignages' && item.code !== page);
  return testimonies ? [...following, testimonies] : following;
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
