/**
 * DEC-243, DEC-436: the numbered sheets of the path in a language, in its order, without the models of car, each with
 * its address: the French guides, or the translated sheets.
 */
import 'server-only';
import type { ArticleItem, Language } from '@mva/shared';
import { listAllArticles } from '@/backend/articles';
import { listTranslations } from '@/backend/translations';
import { translationPath } from '@/languages/language-paths';
import { articlePath } from '@/navigation/paths';
import { sheetsInOrder } from './sheets';

export type PathSheet = { item: ArticleItem; href: string };

export async function listPathSheets(language: Language): Promise<PathSheet[]> {
  if (language === 'fr') {
    const guides = await listAllArticles('guide');
    return sheetsInOrder(guides).map(item => ({ item, href: articlePath(item.code) }));
  }
  const translations = await listTranslations(language);
  return sheetsInOrder(translations.filter(item => item.order !== null)).map(item => ({
    item,
    href: translationPath(language, item.code),
  }));
}
