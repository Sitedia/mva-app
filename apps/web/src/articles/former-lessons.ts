/** The sheet that took over a former page: a lesson (DEC-374), or a case study (CAR-02, DEC-412). */
import type { ArticleItem } from '@mva/shared';

export function sheetOfFormerLesson(
  code: string,
  sheets: Pick<ArticleItem, 'code' | 'formerCodes'>[],
): string | null {
  return sheets.find(sheet => sheet.formerCodes.includes(code))?.code ?? null;
}

/**
 * DEC-413: the page that carries the code of an entity without a lesson, for its former address under `/savoir`: its
 * sheet first, else the page of its product; null for a code that no page carries.
 */
export function pageOfFormerNotion(
  code: string,
  sheets: Pick<ArticleItem, 'code'>[],
  products: string[],
): { kind: 'sheet' | 'product'; code: string } | null {
  if (sheets.some(sheet => sheet.code === code)) return { kind: 'sheet', code };
  return products.includes(code) ? { kind: 'product', code } : null;
}

/** CAR-02: the code of a former case study ends with the one of its car (`lilian-mrc-citroen-c3-1`): the longest one. */
export function carOfFormerStudy(
  study: string,
  sheets: Pick<ArticleItem, 'code' | 'contentType'>[],
): string | null {
  return (
    sheets
      .filter(sheet => sheet.contentType === 'vehicle' && study.endsWith(`-${sheet.code}`))
      .toSorted((first, second) => second.code.length - first.code.length)[0]?.code ?? null
  );
}
