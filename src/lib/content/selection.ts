import type { Article, Product } from './types';

/**
 * The home page shows a small, balanced preview: two cookies, two breads,
 * then other published products until four tiles are filled.
 */
export function pickHomeProducts(products: Product[]): Product[] {
  const picks = ['Kue kering', 'Roti'].flatMap((group) =>
    products.filter((item) => item.category === group).slice(0, 2)
  );
  return [...new Set([...picks, ...products])].slice(0, 4);
}

export function newestFirst<T>(items: T[]): T[] {
  return [...items].reverse();
}

/** Newest published article that has a home Q&A, otherwise the newest article. */
export function pickFeaturedArticle(articles: Article[]): Article | null {
  const newest = newestFirst(articles);
  return newest.find((item) => item.question && item.answer) ?? newest[0] ?? null;
}

/** Homepage rotation: the question-formatted tip leads, then every other article, newest first. */
export function pickHomeArticles(articles: Article[]): Article[] {
  const featured = pickFeaturedArticle(articles);
  if (!featured) return [];
  return [featured, ...newestFirst(articles).filter((item) => item.id !== featured.id)];
}
