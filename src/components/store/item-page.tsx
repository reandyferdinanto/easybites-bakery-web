import Link from 'next/link';
import type { ReactNode } from 'react';

import { getSite } from '@/lib/seo';
import type { Article, Product } from '@/lib/content/types';
import { JsonLd } from './json-ld';

export async function ItemPage({ item, children }: { item: Product | Article; children: ReactNode }) {
  const { absoluteUrl } = await getSite();
  const product = 'price' in item;
  const section = product ? 'Katalog' : 'Tips & resep';
  const parent = product ? '/katalog' : '/tips-resep';
  return (
    <main className="wrap item-page" id="utama" tabIndex={-1}>
      <JsonLd data={{
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Beranda', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: section, item: absoluteUrl(parent) },
          { '@type': 'ListItem', position: 3, name: item.name }
        ]
      }} />
      <nav aria-label="Lokasi halaman" className="item-trail">
        <Link href="/">Beranda</Link><span aria-hidden="true">/</span>
        <Link href={parent}>{section}</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{item.name}</span>
      </nav>
      <article className="item-body">
        <img src={item.image} alt={item.name} fetchPriority="high" />
        <div>
          <span className="category">{item.category}</span>
          <h1>{item.name}</h1>
          {children}
        </div>
      </article>
    </main>
  );
}
