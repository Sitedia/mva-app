/**
 * SEO-06, DEC-282: builds a schema.org `BreadcrumbList` for the structured data of a detail page, so that search
 * engines read the hierarchy of the site even without a visible breadcrumb (DEC-239).
 */
export type BreadcrumbItem = { name: string; path: string };

export function breadcrumbList(items: BreadcrumbItem[], siteUrl: string): object {
  const root = siteUrl.replace(/\/$/, '');
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.path === '/' ? `${root}/` : `${root}${item.path}`,
    })),
  };
}
