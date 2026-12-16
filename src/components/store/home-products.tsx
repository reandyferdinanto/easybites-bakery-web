'use client';

import { useState } from 'react';

import { useFavorites } from '@/hooks/use-favorites';
import { pickHomeProducts } from '@/lib/content/selection';
import type { Product } from '@/lib/content/types';
import { DetailDialog } from './detail-dialog';
import { ProductGrid } from './product-grid';

type HomeProductsProps = {
  products: Product[];
  instagram: string;
};

export function HomeProducts({ products, instagram }: HomeProductsProps) {
  const preview = pickHomeProducts(products);
  const { favorites, toggle } = useFavorites();
  const [selected, setSelected] = useState<Product | null>(null);

  return (
    <>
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
        onClose={() => setSelected(null)}
      />
    </>
  );
}
