import { notFound } from 'next/navigation';

import { ItemPage } from '@/components/store/item-page';
import { JsonLd } from '@/components/store/json-ld';
import { ProductOrder } from '@/components/store/product-order';
import { productPath } from '@/lib/content/paths';
import { getPublicSnapshot } from '@/lib/content/queries';
import { getSite, pageMetadata } from '@/lib/seo';

type Props = PageProps<'/katalog/[id]'>;

function getProduct(id: string) {
  return getPublicSnapshot().products.find((item) => item.id === id) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const product = getProduct((await params).id);
  return pageMetadata({
    path: productPath(product.id),
    title: `${product.name} – ${product.category}`,
    description: product.description,
    image: product.image
  });
}

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).id);
  const { home, order, orderPhase } = getPublicSnapshot();
  const { absoluteUrl } = await getSite();
  const url = absoluteUrl(productPath(product.id));
  return (
    <ItemPage item={product}>
      <JsonLd data={{
        '@type': 'Product', name: product.name, url,
        description: product.description, category: product.category,
        image: absoluteUrl(product.image), brand: { '@type': 'Brand', name: 'EasyBites' },
        offers: product.price === null ? undefined : {
          '@type': 'Offer', url, priceCurrency: 'IDR', price: product.price,
          availability: orderPhase === 'open' ? 'https://schema.org/InStock' : undefined
        }
      }} />
      <p className="multiline">{product.description}</p>
      <ProductOrder product={product} instagram={home.instagram} order={order} orderPhase={orderPhase} />
    </ItemPage>
  );
}
