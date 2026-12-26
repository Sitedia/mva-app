/**
 * DEC-334, DEC-399: « Continuer la lecture », five pages at most to read after a page, always the same ones: the sheets
 * asked for, the cars around a model of car, then the lessons of the subject (DOC-19). DEC-299: on a translated page,
 * the translated sheets.
 */
import type { ArticleItem, Language, SheetLesson, TranslationItem } from '@mva/shared';
import { carsAround, sheetsOfPath } from '@/articles/sheets';
import { listAllArticles } from '@/backend/articles';
import { listSheetLessons } from '@/backend/documents';
import { listTranslations } from '@/backend/translations';
import { listPhotos } from '@/backend/travels';
import { articleCard, lessonCard, photoOf } from '@/components/cards/card-items';
import { CardList } from '@/components/cards/card-list';
import { Section } from '@/components/layout/section';
import { translationPath } from '@/languages/language-paths';
import { contentLanguageOf } from '@/languages/languages';
import { messagesOf } from '@/messages/all';
import { articlePath } from '@/navigation/paths';

/** DOC-19: the sheet whose lessons follow the sheets (its French code), and the lesson of the page, never listed. */
type Lessons = { sheet: string; except?: string };

export async function NextReads({
  language,
  orders,
  lessons,
  car,
  studies = [],
}: {
  language: Language;
  orders: number[];
  lessons?: Lessons;
  /** The French code of the model of car of the page, whose neighbours are listed. */
  car?: string;
  /** STUDY-03, DEC-409: the case study that takes the place of the last sheet under a model of car. */
  studies?: SheetLesson[];
}) {
  const content = contentLanguageOf(language);
  const [sheets, photos, sheetLessons] = await Promise.all([
    sheetsOf(language),
    listPhotos(true, content),
    lessons ? listSheetLessons(lessons.sheet, lessons.except, content) : studies,
  ]);
  const reads: (ArticleItem | TranslationItem)[] = [
    ...sheetsOfPath(sheets, studies.length > 0 ? orders.slice(0, -1) : orders),
    ...(car ? carsAround(sheets, car, frenchCodeOf) : []),
  ];
  if (reads.length === 0 && sheetLessons.length === 0) return null;
  const photosByName = new Map(photos.items.map(photo => [photo.name, photo]));
  return (
    <Section id="continuer" title={messagesOf(language).article.nextTitle} measure="pour-continuer">
      <CardList
        items={[
          ...reads.map(sheet => ({
            ...articleCard(sheet, {
              photo: photoOf(sheet, photosByName),
              href:
                language === 'fr' ? articlePath(sheet.code) : translationPath(language, sheet.code),
            }),
            measure: { 'data-mva-continue': 'wall' },
          })),
          ...sheetLessons.map(lesson => ({
            ...lessonCard(lesson, content, photosByName),
            measure: { 'data-mva-continue': 'lesson' },
          })),
        ]}
      />
    </Section>
  );
}

/** The guides in French; the translated sheets of the language otherwise. */
async function sheetsOf(language: Language): Promise<(ArticleItem | TranslationItem)[]> {
  return language === 'fr' ? listAllArticles('guide') : listTranslations(language);
}

function frenchCodeOf(sheet: ArticleItem | TranslationItem): string {
  return 'source' in sheet ? sheet.source : sheet.code;
}
