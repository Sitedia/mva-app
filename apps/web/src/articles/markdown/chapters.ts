/** The anchor of a heading of an article (section 4.4 of the frontend specification). */
export function slugOf(title: string): string {
  return title
    .normalize('NFD')
    .replaceAll(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replaceAll(/[^a-z\d]+/g, '-')
    .replaceAll(/^-|-$/g, '');
}
