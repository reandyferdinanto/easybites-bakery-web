'use client';

import { Icon } from '@/components/ui/icon';
import { formatPrice } from '@/lib/numbers';
import type { Product } from '@/lib/content/types';

type ProductCardProps = {
  product: Product;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
  onOpen: (product: Product) => void;
};

export function ProductCard({ product, favorite, onToggleFavorite, onOpen }: ProductCardProps) {
  const favoriteLabel =
    (favorite ? 'Hapus dari favorit: ' : 'Simpan favorit: ') + product.name;

  return (
    <article className="product-tile">
      <button type="button" className="product" onClick={() => onOpen(product)}>
        <span className="card-copy">
          <span className="category">{product.category}</span>
          <strong className="product-name">{product.name}</strong>
          <span className="card-price">{formatPrice(product)}</span>
          <span className="open-icon">
            <Icon name="chevron-right" />
          </span>
        </span>
        <span className="product-photo">
          <img loading="lazy" src={product.image} alt="" />
        </span>
      </button>

      <button
        type="button"
        className="favorite"
        data-favorite={product.id}
        aria-label={favoriteLabel}
        aria-pressed={favorite}
        onClick={() => onToggleFavorite(product.id)}
      >
        <Icon name="heart" />
      </button>
    </article>
  );
}
