/**
 * The checks of a publication of the showrooms across its parts, made before anything is written: the whole request
 * is refused with one violation per problem (SHOW-02). The checks of one field are in the schema of libs/shared.
 */
import {
  ERROR_CODES,
  ProblemError,
  type ArticleType,
  type PublishShowroomsInput,
  type Violation,
} from '@mva/shared';

/** `published`: the type of each published article that the request names, by code. */
export function checkShowrooms(
  input: PublishShowroomsInput,
  published: Map<string, ArticleType>,
): void {
  const violations: Violation[] = [
    ...duplicates(input.shops.map(shop => shop.name)).map(name => ({
      path: 'shops',
      message: `Shop ${name} is sent twice.`,
    })),
    ...duplicates(input.shops.flatMap(shop => shop.domains)).map(domain => ({
      path: 'shops',
      message: `Domain ${domain} belongs to two shops.`,
    })),
    ...checkSelections(input, published),
    // GLIST-03: the cookies of the readers keep the codes, so each one names a single item.
    ...duplicates(
      (input.gearList?.shelves ?? []).flatMap(shelf => shelf.items.map(item => item.code)),
    ).map(code => ({
      path: 'gearList',
      message: `Item ${code} is sent twice.`,
    })),
    ...duplicates(input.announcements.map(announcement => announcement.code)).map(code => ({
      path: 'announcements',
      message: `Announcement ${code} is sent twice.`,
    })),
    ...duplicates(input.showrooms.map(showroom => showroom.code)).map(code => ({
      path: 'showrooms',
      message: `Showroom ${code} is sent twice.`,
    })),
    ...duplicates(input.showrooms.map(showroom => String(showroom.order))).map(order => ({
      path: 'showrooms',
      message: `Order ${order} is given to two showrooms.`,
    })),
  ];
  const selections = new Set(input.selections.map(selection => selection.code));
  for (const [index, showroom] of input.showrooms.entries()) {
    const problems = [
      // The showrooms and the product sheets share the paths /tests-materiel/<code>.
      published.get(showroom.code) === 'product'
        ? `Code ${showroom.code} is the code of a product sheet.`
        : '',
      ...duplicates(showroom.sections.map(section => section.category)).map(
        category => `Section ${category} is not unique.`,
      ),
      ...showroom.selections
        .filter(code => !selections.has(code))
        .map(code => `List ${code} is not sent.`),
    ];
    violations.push(
      ...problems
        .filter(message => message !== '')
        .map(message => ({ path: `showrooms.${index}`, message })),
    );
  }
  if (violations.length > 0) throw new ProblemError(ERROR_CODES.VALIDATION_FAILED, {}, violations);
}

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
}

/**
 * SEL-01: a list is sent once, from a shop of the table, its address is on one of the domains of its shop, and the
 * guide of its kit is published (DEC-213).
 */
function checkSelections(
  input: PublishShowroomsInput,
  published: Map<string, ArticleType>,
): Violation[] {
  const shops = new Map(input.shops.map(shop => [shop.name, shop.domains]));
  const problems = duplicates(input.selections.map(selection => selection.code)).map(
    code => `List ${code} is sent twice.`,
  );
  for (const selection of input.selections) {
    const domains = shops.get(selection.shop);
    if (!domains)
      problems.push(`The shop ${selection.shop} of list ${selection.code} is not sent.`);
    else if (selection.url && !isOnDomains(selection.url, domains))
      problems.push(
        `The address of list ${selection.code} is not on a domain of ${selection.shop}.`,
      );
    if (selection.article && published.get(selection.article) !== 'guide')
      problems.push(
        `Article ${selection.article} of list ${selection.code} is not a published guide.`,
      );
  }
  return problems.map(message => ({ path: 'selections', message }));
}

function isOnDomains(url: string, domains: string[]): boolean {
  const host = new URL(url).hostname.toLowerCase();
  return domains.some(domain => host === domain || host.endsWith(`.${domain}`));
}
