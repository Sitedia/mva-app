/**
 * Reads the query of a list page (LIST-01, LIST-04): the page number, and the search of 2 to 100 characters.
 */
export function pageOf(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(page) && page >= 1 && page <= 1000 ? page : 1;
}

export function queryOf(value: string | string[] | undefined): string {
  const query = (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
  return query.length >= 2 && query.length <= 100 ? query : '';
}

/** The text of a parameter of the query, or undefined when absent or empty (`?categorie=`, `?zone=`). */
export function choiceOf(value: string | string[] | undefined): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}
