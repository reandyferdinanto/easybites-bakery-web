import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CatalogBrowser } from '@/components/store/catalog-browser';
import { StoreLoading } from '@/components/store/store-loading';
import { getPublicSnapshot } from '@/lib/content/queries';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }: PageProps<'/katalog'>): Promise<Metadata> {
  const { q, kategori } = await searchParams;
  const { products, home } = getPublicSnapshot();
  return pageMetadata({
    path: '/katalog',
    title: 'Katalog Kue Kering dan Roti',
    description: 'Cari kue kering dan roti EasyBites. Lihat foto, rasa, tekstur, dan ketersediaan setiap produk sebelum memesan lewat Instagram.',
    image: products[0]?.image ?? home.image,
    noIndex: q !== undefined || kategori === 'Favorit'
  });
}

export default function CatalogPage() {
  const { home, products, order, orderPhase } = getPublicSnapshot();

  return (
    <main className="wrap" id="utama" tabIndex={-1}>
      <Suspense fallback={<StoreLoading />}>
        <CatalogBrowser
          products={products}
          instagram={home.instagram}
          order={order}
          orderPhase={orderPhase}
        />
      </Suspense>
    </main>
  );
}
