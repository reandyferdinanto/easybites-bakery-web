import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CatalogBrowser } from '@/components/store/catalog-browser';
import { getPublicSnapshot } from '@/lib/content/queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Katalog kue & roti',
  description:
    'Telusuri semua kue kering dan roti EasyBites. Cari produk, pilih kategori, atau lihat favorit.'
};

export default function CatalogPage() {
  const { home, products, order, orderPhase } = getPublicSnapshot();

  return (
    <main className="wrap" id="utama" tabIndex={-1}>
      <Suspense fallback={null}>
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
