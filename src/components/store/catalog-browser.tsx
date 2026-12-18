'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { startTransition, useOptimistic, useRef, useState } from 'react';

import { useFavorites } from '@/hooks/use-favorites';
import { Icon, type IconName } from '@/components/ui/icon';
import type { OrderPhase, OrderSettings, Product } from '@/lib/content/types';
import { DetailDialog } from './detail-dialog';
import { ProductGrid } from './product-grid';

const TABS: Array<{ name: string; icon: IconName }> = [
  { name: 'Semua', icon: 'grid' },
  { name: 'Kue kering', icon: 'cookie' },
  { name: 'Roti', icon: 'bread' },
  { name: 'Favorit', icon: 'heart' }
];

const CATEGORY_SAMPLES: Record<string, string> = {
  'Kue kering': 'nastar',
  Roti: 'salt-bread'
};

type CatalogBrowserProps = {
  products: Product[];
  instagram: string;
  order: OrderSettings;
  orderPhase: OrderPhase;
};

export function CatalogBrowser({ products, instagram, order, orderPhase }: CatalogBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { favorites, toggle } = useFavorites();
  const [selected, setSelected] = useState<Product | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const requested = searchParams.get('kategori');
  const [category, showCategory] = useOptimistic(
    TABS.some((tab) => tab.name === requested) ? requested! : 'Semua'
  );
  const query = (searchParams.get('q') ?? '').slice(0, 120);
  const search = query.trim().toLocaleLowerCase('id');

  const items = products.filter((item) => {
    const included =
      category === 'Semua' ||
      (category === 'Favorit' ? favorites.has(item.id) : item.category === category);
    return (
      included && `${item.name} ${item.category}`.toLocaleLowerCase('id').includes(search)
    );
  });

  const emptyMessage = search
    ? 'Tidak ada produk yang cocok. Coba kata lain atau pilih kategori Semua.'
    : category === 'Favorit'
      ? 'Belum ada favorit. Ketuk ikon hati pada produk yang ingin disimpan.'
      : 'Belum ada produk dalam kategori ini.';

  function selectCategory(nextCategory: string) {
    if (nextCategory === category) return;
    const next = new URLSearchParams(searchParams.toString());
    if (nextCategory === 'Semua') next.delete('kategori');
    else next.set('kategori', nextCategory);
    const nextQuery = next.toString();
    // Move the indicator and filter the local products while the URL catches up.
    startTransition(() => {
      showCategory(nextCategory);
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
    });
  }

  function handleFavorite(id: string) {
    if (category !== 'Favorit') {
      toggle(id);
      return;
    }

    const buttons = Array.from(
      gridRef.current?.querySelectorAll<HTMLButtonElement>('[data-favorite]') ?? []
    );
    const index = buttons.findIndex((button) => button.dataset.favorite === id);
    toggle(id);

    requestAnimationFrame(() => {
      const remaining = Array.from(
        gridRef.current?.querySelectorAll<HTMLButtonElement>('[data-favorite]') ?? []
      );
      const fallback = document.querySelector<HTMLButtonElement>('[data-category="Favorit"]');
      (remaining[Math.min(index, remaining.length - 1)] ?? fallback)?.focus({
        preventScroll: true
      });
    });
  }

  function categoryPhoto(name: string): string | null {
    const sampleId = CATEGORY_SAMPLES[name];
    const sample =
      products.find((item) => item.category === name && item.id === sampleId) ??
      products.find((item) => item.category === name);
    return sample?.image ?? null;
  }

  return (
    <>
      <section className="catalog" id="katalog" aria-labelledby="catalog-title">
        <div className="section-top">
          <div className="heading-group">
            <h1 id="catalog-title">Katalog kue dan roti</h1>
            <span className="item-count" aria-live="polite">
              {items.length} produk
            </span>
          </div>

          <div className="tabs liquid-track" role="group" aria-label="Filter katalog">
            {TABS.map((tab) => {
              const photo = tab.name === 'Semua' || tab.name === 'Favorit' ? null : categoryPhoto(tab.name);
              return (
                <button
                  key={tab.name}
                  type="button"
                  data-category={tab.name}
                  aria-pressed={tab.name === category}
                  onClick={() => selectCategory(tab.name)}
                >
                  <span className="category-disc">
                    {photo ? <img src={photo} alt="" /> : <Icon name={tab.icon} />}
                  </span>
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>

        <ProductGrid
          products={items}
          favorites={favorites}
          onToggleFavorite={handleFavorite}
          onOpen={setSelected}
          emptyMessage={emptyMessage}
          gridRef={gridRef}
        />
      </section>

      <DetailDialog
        kind="product"
        item={selected}
        instagram={instagram}
        order={order}
        orderPhase={orderPhase}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
