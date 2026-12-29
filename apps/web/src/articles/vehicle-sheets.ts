/** The published vehicle sheets of a language with their address (DEC-282, DEC-303): the French guides, or their translations. */
import 'server-only';
import type { ArticleItem, ContentLanguage } from '@mva/shared';
import { listAllArticles } from '@/backend/articles';
import { listTranslations } from '@/backend/translations';
import { translationPath } from '@/languages/language-paths';
import { articlePath } from '@/navigation/paths';

export type VehicleSheet = { item: ArticleItem; href: string };

export async function listVehicleSheets(language: ContentLanguage): Promise<VehicleSheet[]> {
  const sheets = await (language === 'fr' ? listAllArticles('guide') : listTranslations(language));
  return sheets
    .filter(item => item.contentType === 'vehicle')
    .map(item => ({
      item,
      href: language === 'fr' ? articlePath(item.code) : translationPath(language, item.code),
    }));
}
