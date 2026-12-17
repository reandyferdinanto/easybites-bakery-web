'use client';

import { useState } from 'react';

import { useFavorites } from '@/hooks/use-favorites';
import { pickHomeProducts } from '@/lib/content/selection';
import {
  PRODUCT_CATEGORIES,
  type OrderPhase,
  type OrderSettings,
  type Product,
  type ProductCategory
} from '@/lib/content/types';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';
import { DetailDialog } from './detail-dialog';
import { ProductGrid } from './product-grid';

type HomeProductsProps = {
  products: Product[];
  instagram: string;
  order: OrderSettings;
  orderPhase: OrderPhase;
};

export function HomeProducts({ products, instagram, order, orderPhase }: HomeProductsProps) {
  const preview = pickHomeProducts(products);
  const { favorites, toggle } = useFavorites();
  const [selected, setSelected] = useState<Product | null>(null);
  const [category, setCategory] = useState<ProductCategory | 'Semua'>('Semua');
  const featuredBread = products.find((product) => product.id === 'salt-bread' && product.category === 'Roti');
  const phonePreview = [
    ...new Set([...preview.filter((item) => item.category === 'Kue kering').slice(0, 2),
      ...(featuredBread ? [featuredBread] : []), ...preview])
  ].slice(0, 3);
  const rows = category === 'Semua' ? phonePreview : products.filter((item) => item.category === category);

  return (
    <>
      <div className="phone-catalog">
        <div className="phone-filters" role="group" aria-label="Filter pilihan katalog">
          {(['Semua', ...PRODUCT_CATEGORIES] as const).map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>
              {name}
            </button>
          ))}
        </div>
        <div className="phone-products">
          {rows.map((product) => (
            <button key={product.id} type="button" className="phone-product" onClick={() => setSelected(product)}>
              <img src={product.image} alt="" loading="lazy" />
              <span><strong>{product.name}</strong><small>{product.description}</small></span>
              <Icon name="chevron-right" />
            </button>
          ))}
          {!rows.length && <p className="empty">Belum ada produk dalam kategori ini.</p>}
        </div>
        <Link className="phone-catalog-link" href={category === 'Semua' ? '/katalog' : `/katalog?kategori=${encodeURIComponent(category)}`}>
          Lihat semua produk <Icon name="chevron-right" />
        </Link>
      </div>
      <ProductGrid
        products={preview}
        favorites={favorites}
        onToggleFavorite={toggle}
        onOpen={setSelected}
        emptyMessage="Belum ada produk yang diterbitkan."
      />
      <DetailDialog
        kind="product"
        item={selected}
        instagram={instagram}
        order={order}
        orderPhase={orderPhase}
        favoriteAction={selected && (
          <button type="button" className="button secondary phone-favorite" aria-pressed={favorites.has(selected.id)} onClick={() => toggle(selected.id)}>
            <Icon name="heart" /> {favorites.has(selected.id) ? 'Tersimpan di favorit' : 'Simpan favorit'}
          </button>
        )}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
