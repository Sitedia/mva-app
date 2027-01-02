/**
 * DOC-21, DEC-451: the sheet of a lesson, in a tile after its first chapter: the lesson answers one detail, and its sheet
 * is the entry of the subject, with the gear it asks for. On a translated page, the translated sheet.
 */
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ContentLanguage } from '@mva/shared';
import { sheetsOfPath } from '@/articles/sheets';
import { listPhotos } from '@/backend/travels';
import { sheetsOf } from '@/components/articles/next-reads';
import { articleCard, photoOf } from '@/components/cards/card-items';
import { CardList } from '@/components/cards/card-list';
import { translationPath } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { articlePath } from '@/navigation/paths';

/** `sheet`: the French code of the sheet of the lesson. Nothing when the language has no such sheet. */
export async function LessonSheet({
  sheet: code,
  language,
}: {
  sheet: string;
  language: ContentLanguage;
}) {
  const [sheets, photos] = await Promise.all([sheetsOf(language), listPhotos(true, language)]);
  const [sheet] = sheetsOfPath(sheets, [code]);
  if (!sheet) return null;
  const photosByName = new Map(photos.items.map(photo => [photo.name, photo]));
  const card = articleCard(sheet, {
    photo: photoOf(sheet, photosByName),
    href: language === 'fr' ? articlePath(sheet.code) : translationPath(language, sheet.code),
  });
  return (
    <Box sx={{ '& ul': { m: 0, p: 0 }, '& h3': { typography: 'h3', m: 0 } }}>
      <Typography component="p" sx={{ '&&': { mb: 1 }, fontSize: 15, color: 'text.secondary' }}>
        {messagesOf(language).documents.sheetTitle}
      </Typography>
      <CardList items={[{ ...card, measure: { 'data-mva-continue': 'wall' } }]} />
    </Box>
  );
}
