/**
 * The query list-sheet-lessons: the lessons of « Continuer la lecture » under a sheet or a lesson (DOC-18, DEC-399),
 * three at most, never the page itself. STUDY-03, DEC-409: a case study that shows the subject of the page takes the place
 * of the last lesson; under a case study, the two that follow it.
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
  const studies = all
    .filter(item => item.indexable && item.kind === 'etude')
    .toSorted((first, second) => first.code.localeCompare(second.code));
  if (studies.some(item => item.code === input.except)) {
    return studiesAfter(studies, input.except).map(item => sheetLessonOf(item));
  }
  const own = all
    .filter(item => item.indexable && !item.vehicle && item.pillar.slug === input.sheet)
    .toSorted((first, second) => first.rank - second.rank || first.code.localeCompare(second.code));
  const lessons = own.filter(item => (item.kind ?? 'lecon') === 'lecon');
  const listed = input.except ? lessonsAfter(input.except, own, lessons) : firstLessons(lessons);
  const study = studyOf(studies, input.except ?? input.sheet);
  return withStudy(listed, study).map(item => sheetLessonOf(item));
}

/** The study of the car of the page, else the first one that shows its subject. */
function studyOf(studies: ListedDocument[], page: string): ListedDocument | undefined {
  return (
    studies.find(item => item.study?.car === page) ??
    studies.find(item => item.study?.illustrates.includes(page))
  );
}

/** The study stands after the first lesson, in the place of the second one: the number of links doesn't change. */
function withStudy(listed: ListedDocument[], study?: ListedDocument): ListedDocument[] {
  if (!study) return listed;
  return listed.length < 2 ? [...listed, study] : listed.with(1, study);
}

/** The first studies follow the last ones, so that every study is linked from two others. */
function studiesAfter(studies: ListedDocument[], page?: string): ListedDocument[] {
  const index = studies.findIndex(item => item.code === page);
  return [...studies.slice(index + 1), ...studies.slice(0, index)].slice(0, 2);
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
    car: item.study?.car ?? null,
    videoId: item.kind === 'etude' ? (item.videoId ?? null) : null,
  };
}
