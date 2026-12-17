import 'server-only';
import { cache } from 'react';

import { findEntry, listEntries } from '../entries';
import { resolveOrderPhase } from './order';
import { home as seedHome, order as seedOrder } from './seed';
import type {
  AdminSnapshot,
  Article,
  HomeContent,
  OrderSettings,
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

export function readOrder(): OrderSettings {
  const row = findEntry('order', 'order');
  return row ? { ...seedOrder, ...parse<OrderSettings>(row.payload) } : seedOrder;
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

// Layout, page and metadata share one snapshot per render, never across requests.
export const getPublicSnapshot = cache(function getPublicSnapshot(): PublicSnapshot {
  const order = readOrder();
  return {
    home: readHome(),
    order,
    orderPhase: resolveOrderPhase(order),
    products: listEntries('products')
      .map((row) => parse<Product>(row.payload))
      .filter((product) => product.published),
    articles: listEntries('articles')
      .map((row) => parse<Article>(row.payload))
      .filter((article) => article.published)
  };
});

export function getAdminSnapshot(): AdminSnapshot {
  const homeRow = findEntry('home', 'home');
  const home: Revisioned<HomeContent> = homeRow
    ? { ...seedHome, ...parse<HomeContent>(homeRow.payload), rev: homeRow.rev }
    : { ...seedHome, rev: 0 };

  const orderRow = findEntry('order', 'order');
  const order: Revisioned<OrderSettings> = orderRow
    ? { ...seedOrder, ...parse<OrderSettings>(orderRow.payload), rev: orderRow.rev }
    : { ...seedOrder, rev: 0 };

  return {
    home,
    order,
    orderPhase: resolveOrderPhase(order),
    products: listProducts(),
    articles: listArticles()
  };
}
