/**
 * The checks of a publication across its articles, made before anything is written: the whole request is refused
 * with one violation per problem (PUB-05). The checks of one field are in the schema of libs/shared.
 */
import { ERROR_CODES, ProblemError, type PublishArticlesInput, type Violation } from '@mva/shared';

// The internal links of an article, as the corpus writes them: [text](/code).
const LINK = /\]\(\/([a-z0-9-]+)\)/g;
// The pages of the site, not articles, that a text may link: the list of the cars.
const SITE_PAGES = new Set(['vehicules']);
// SEL-03: the links of a product in the text, as the corpus writes them: [text](produit:code).
const PRODUCT_LINK = /\]\(produit:([a-z0-9-]+)\)/g;

export function checkPublication(input: PublishArticlesInput): void {
  const violations = [...checkCategories(input), ...checkArticles(input), ...checkImages(input)];
  if (violations.length > 0) throw new ProblemError(ERROR_CODES.VALIDATION_FAILED, {}, violations);
}

function checkCategories(input: PublishArticlesInput): Violation[] {
  const codes = input.categories.map(category => category.code);
  return duplicates(codes).map(code => ({
    path: 'categories',
    message: `Category ${code} is declared twice.`,
  }));
}

function checkArticles(input: PublishArticlesInput): Violation[] {
  const codes = new Set(input.articles.map(article => article.code));
  const categories = new Set(input.categories.map(category => category.code));
  const violations = duplicates(input.articles.map(article => article.code)).map(code => ({
    path: 'articles',
    message: `Article ${code} is sent twice.`,
  }));
  // PUB-27: the address of a lesson leads to one article only.
  const formerCodes = input.articles.flatMap(article => article.formerCodes);
  for (const code of duplicates(formerCodes)) {
    violations.push({ path: 'articles', message: `Former code ${code} is taken over twice.` });
  }
  for (const [index, article] of input.articles.entries()) {
    const path = `articles.${index}`;
    const text = article.chapters.map(chapter => chapter.content).join('\n');
    const productLinks = article.productLinks.map(link => link.code);
    const problems = [
      categories.has(article.category) ? '' : `Category ${article.category} is not declared.`,
      ...article.related
        .filter(code => !codes.has(code))
        .map(code => `Related article ${code} is not sent.`),
      !article.activity || codes.has(article.activity)
        ? ''
        : `Activity article ${article.activity} is not sent.`,
      ...linkedCodes(text, LINK)
        .filter(code => !codes.has(code) && !SITE_PAGES.has(code))
        .map(code => `Link /${code} names no article sent.`),
      ...linkedCodes(text, PRODUCT_LINK)
        .filter(code => !productLinks.includes(code))
        .map(code => `Link produit:${code} has no entry in productLinks.`),
      ...duplicates(productLinks).map(code => `Product link ${code} is sent twice.`),
      ...sheetCodes(article)
        .filter(code => !codes.has(code))
        .map(code => `Product sheet ${code} is not sent.`),
      ...duplicates(article.entities).map(code => `Entity ${code} is listed twice.`),
      (article.type === 'product') === (article.product !== null)
        ? ''
        : 'Product is for a product only.',
      ...duplicates(article.chapters.map(chapter => chapter.id)).map(
        id => `Chapter ${id} is not unique.`,
      ),
      ...duplicates(article.photos).map(name => `Photo ${name} is listed twice.`),
    ];
    violations.push(
      ...problems.filter(message => message !== '').map(message => ({ path, message })),
    );
  }
  return violations;
}

function checkImages(input: PublishArticlesInput): Violation[] {
  const digests = new Map<string, Set<string>>();
  for (const article of input.articles) {
    if (!article.image) continue;
    const known = digests.get(article.image.name) ?? new Set<string>();
    known.add(article.image.digest);
    digests.set(article.image.name, known);
  }
  return [...digests]
    .filter(([, known]) => known.size > 1)
    .map(([name]) => ({ path: 'articles', message: `Image ${name} has more than one digest.` }));
}

/** The product sheets that the article names: those of its product blocks and of its product links (SEL-03). */
function sheetCodes(article: PublishArticlesInput['articles'][number]): string[] {
  return [
    ...article.chapters
      .flatMap(chapter => chapter.blocks)
      .map(block => (block.type === 'product' ? block.sheet : null)),
    ...article.productLinks.map(link => link.sheet),
  ].filter(sheet => sheet !== null);
}

function linkedCodes(body: string, pattern: RegExp): string[] {
  return [...new Set([...body.matchAll(pattern)].map(match => match[1] ?? ''))];
}

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
}
