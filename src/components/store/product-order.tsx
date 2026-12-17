import { orderProductCopy } from '@/lib/content/order';
import type { OrderPhase, OrderSettings, Product } from '@/lib/content/types';
import { formatPrice } from '@/lib/numbers';
import { Icon } from '@/components/ui/icon';

type OrderProps = {
  product: Product;
  instagram: string;
  order: OrderSettings;
  orderPhase: OrderPhase;
};

export function ProductOrder({ product, order, orderPhase, instagram }: OrderProps) {
  const copy = orderProductCopy(order, orderPhase);
  return (
    <>
      <p className="detail-availability" data-phase={orderPhase}>
        <span className="detail-dot" aria-hidden="true" />
        {copy.availability}
      </p>
      <p className="detail-price">{formatPrice(product)}</p>
      <a
        className="button primary"
        href={`https://www.instagram.com/${instagram}/`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="ig" /> {copy.cta}
      </a>
    </>
  );
}
