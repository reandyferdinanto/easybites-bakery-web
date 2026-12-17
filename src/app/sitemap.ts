import type { MetadataRoute } from 'next';
import { articlePath, productPath } from '@/lib/content/paths';
import { getPublicSnapshot } from '@/lib/content/queries';
import { getSite } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { absoluteUrl } = await getSite();
  const { products, articles } = getPublicSnapshot();
  return [
    ...['/', '/katalog', '/tips-resep'].map((path) => ({ url: absoluteUrl(path) })),
    ...products.map((item) => ({
      url: absoluteUrl(productPath(item.id)), images: [absoluteUrl(item.image)]
    })),
    ...articles.map((item) => ({
      url: absoluteUrl(articlePath(item.id)), images: [absoluteUrl(item.image)]
    }))
  ];
}
