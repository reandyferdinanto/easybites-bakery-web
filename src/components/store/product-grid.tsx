'use client';

import type { RefObject } from 'react';

import { ProductCard } from './product-card';
import type { Product } from '@/lib/content/types';

type ProductGridProps = {
  products: Product[];
  favorites: ReadonlySet<string>;
  onToggleFavorite: (id: string) => void;
  onOpen: (product: Product) => void;
  emptyMessage: string;
  gridRef?: RefObject<HTMLDivElement | null>;
};

export function ProductGrid({
  products,
  favorites,
  onToggleFavorite,
  onOpen,
  emptyMessage,
  gridRef
}: ProductGridProps) {
  return (
    <div className="product-grid" ref={gridRef}>
      {products.length ? (
        products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            favorite={favorites.has(product.id)}
            onToggleFavorite={onToggleFavorite}
            onOpen={onOpen}
          />
        ))
      ) : (
        <p className="empty">{emptyMessage}</p>
      )}
    </div>
  );
}
