import 'server-only';

import { findEntry, listEntries } from '../entries';
import { home as seedHome } from './seed';
import type {
  AdminSnapshot,
  Article,
  HomeContent,
  Product,
  PublicSnapshot,
  Revisioned
} from './types';

function parse<T>(payload: string): T {
  return JSON.parse(payload) as T;
}

export function readHome(): HomeContent {
  const row = findEntry('home', 'home');
  return row ? { ...seedHome, ...parse<HomeContent>(row.payload) } : seedHome;
}

export function listProducts(): Revisioned<Product>[] {
  return listEntries('products').map((row) => ({
    ...parse<Product>(row.payload),
    rev: row.rev
  }));
}

export function listArticles(): Revisioned<Article>[] {
  return listEntries('articles').map((row) => ({
    ...parse<Article>(row.payload),
    rev: row.rev
  }));
}

export function getPublicSnapshot(): PublicSnapshot {
  return {
    home: readHome(),
    products: listEntries('products')
      .map((row) => parse<Product>(row.payload))
      .filter((product) => product.published),
    articles: listEntries('articles')
      .map((row) => parse<Article>(row.payload))
      .filter((article) => article.published)
  };
}

export function getAdminSnapshot(): AdminSnapshot {
  const homeRow = findEntry('home', 'home');
  const home: Revisioned<HomeContent> = homeRow
    ? { ...seedHome, ...parse<HomeContent>(homeRow.payload), rev: homeRow.rev }
    : { ...seedHome, rev: 0 };

  return { home, products: listProducts(), articles: listArticles() };
}
