/**
 * DEC-440: « Passer à la fiche suivante », the next sheet of the path alone; then DEC-334, DEC-399:
 * « Continuer la lecture », five pages at most to read after a page, always the same ones: the sheets
 * asked for, the cars around a model of car, then the lessons of the subject (DOC-19). DEC-299: on a translated page,
 * the translated sheets.
 */
import type { ArticleItem, Language, TranslationItem } from '@mva/shared';
import { type SheetToRead, carsAround, frenchCodeOf, sheetsOfPath } from '@/articles/sheets';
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
  next = [],
  reads: asked,
  lessons,
  car,
}: {
  language: Language;
  /** DEC-440: the next sheet, alone in its own section, never repeated in the others. */
  next?: SheetToRead[];
  /** The sheets to read first, by their rank or their French code. */
  reads: SheetToRead[];
  lessons?: Lessons;
  /** The French code of the model of car of the page, whose neighbours are listed. */
  car?: string;
}) {
  const content = contentLanguageOf(language);
  const [sheets, photos, sheetLessons] = await Promise.all([
    sheetsOf(language),
    listPhotos(true, content),
    lessons ? listSheetLessons(lessons.sheet, lessons.except, content) : [],
  ]);
  const nextSheets = sheetsOfPath(sheets, next);
  const reads: (ArticleItem | TranslationItem)[] = [
    ...sheetsOfPath(sheets, asked).filter(sheet => !nextSheets.includes(sheet)),
    ...(car ? carsAround(sheets, car, frenchCodeOf) : []),
  ];
  const photosByName = new Map(photos.items.map(photo => [photo.name, photo]));
  const messages = messagesOf(language).article;
  const cardOf = (sheet: ArticleItem | TranslationItem) => ({
    ...articleCard(sheet, {
      photo: photoOf(sheet, photosByName),
      href: language === 'fr' ? articlePath(sheet.code) : translationPath(language, sheet.code),
    }),
    measure: { 'data-mva-continue': 'wall' },
  });
  return (
    <>
      {nextSheets.length > 0 && (
        <Section id="fiche-suivante" title={messages.nextSheetTitle} measure="fiche-suivante">
          <CardList items={nextSheets.map(sheet => cardOf(sheet))} />
        </Section>
      )}
      {reads.length + sheetLessons.length > 0 && (
        <Section id="continuer" title={messages.nextTitle} measure="pour-continuer">
          <CardList
            items={[
              ...reads.map(sheet => cardOf(sheet)),
              ...sheetLessons.map(lesson => ({
                ...lessonCard(lesson, content, photosByName),
                measure: { 'data-mva-continue': 'lesson' },
              })),
            ]}
          />
        </Section>
      )}
    </>
  );
}

/** The guides in French; the translated sheets of the language otherwise. */
export async function sheetsOf(language: Language): Promise<(ArticleItem | TranslationItem)[]> {
  return language === 'fr' ? listAllArticles('guide') : listTranslations(language);
}
