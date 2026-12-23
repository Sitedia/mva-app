/** DEC-374: the code of the sheet that took a lesson over, or null. */
import type { ArticleItem } from '@mva/shared';

export function sheetOfFormerLesson(
  code: string,
  sheets: Pick<ArticleItem, 'code' | 'formerCodes'>[],
): string | null {
  return sheets.find(sheet => sheet.formerCodes.includes(code))?.code ?? null;
}
