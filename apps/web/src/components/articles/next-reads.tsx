/**
 * DEC-334: « Continuer la lecture », the sheets of the path to read after a page, as in the list of the home page:
 * under a sheet, sheet 36 first, then the previous and the next. DEC-299: on a translated page, the translated sheets.
 * DEC-358: after them, the lessons of the sheet of the page that show a product, 10 at most, completed at random up to 5
 * (DOC-19).
 */
import type { Language } from '@mva/shared';
import { sheetsOfPath } from '@/articles/sheets';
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

/**
 * DOC-19: the sheet whose lessons follow the sheets (its French code; the code of the page out of the path, which draws
 * its lessons at random), and the lesson of the page, never listed.
 */
type Lessons = { sheet: string; except?: string };

export async function NextReads({
  language,
  orders,
  lessons,
}: {
  language: Language;
  orders: number[];
  lessons: Lessons;
}) {
  const content = contentLanguageOf(language);
  const [sheets, photos, sheetLessons] = await Promise.all([
    sheetsOf(language),
    listPhotos(true, content),
    listSheetLessons(lessons.sheet, lessons.except, content),
  ]);
  const reads = sheetsOfPath(sheets, orders);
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
async function sheetsOf(language: Language) {
  if (language === 'fr') return listAllArticles('guide');
  const translations = await listTranslations();
  return translations.filter(item => item.language === language);
}
