/**
 * « Continuer la lecture », the wall of reads under an article (GART-05, DEC-226): first the guides near it, then a mix of the
 * other published guides, the categories in turn, so that the reader strolls from subject to subject.
 * The mix rotates every hour: it is shuffled with a seed made of the code of the article and the hour, so that the
 * order stays the same within an hour and changes over the day.
 */
import type { StoredArticleItem } from '../firestore/articles.js';
import { hourOf, randomOf, shuffled } from './seeded-random.js';

/** DEC-231: three reads under the conversation, so that the page stays short (20 before, DEC-228). */
export const WALL_ARTICLES = 3;
/** The guides of `related` that come first. */
const WALL_NEAR_ARTICLES = 4;

type Article = { code: string; category: string };

export function wallOf(
  article: Article,
  related: StoredArticleItem[],
  published: StoredArticleItem[],
  now: Date,
): StoredArticleItem[] {
  const near = related
    .filter(item => item.type === 'guide' && item.code !== article.code)
    .slice(0, WALL_NEAR_ARTICLES);
  const taken = new Set([article.code, ...near.map(item => item.code)]);
  const others = published.filter(item => item.type === 'guide' && !taken.has(item.code));
  const random = randomOf(`${article.code}:${hourOf(now)}`);
  const mix = inTurn(categoriesOf(others, article.category, random));
  return [...near, ...mix].slice(0, WALL_ARTICLES);
}

/** The articles grouped by category, each group shuffled; the other categories first, shuffled, then the article's. */
function categoriesOf(
  items: StoredArticleItem[],
  ownCategory: string,
  random: () => number,
): StoredArticleItem[][] {
  const groups = new Map<string, StoredArticleItem[]>();
  for (const item of items) groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
  const others = shuffled(
    [...groups.keys()].filter(category => category !== ownCategory),
    random,
  );
  return [...others, ownCategory].map(category => shuffled(groups.get(category) ?? [], random));
}

/** One article of each category in turn, until every category is empty. */
function inTurn(groups: StoredArticleItem[][]): StoredArticleItem[] {
  const longest = Math.max(0, ...groups.map(group => group.length));
  return Array.from({ length: longest }, (_, rank) =>
    groups.flatMap(group => group[rank] ?? []),
  ).flat();
}
