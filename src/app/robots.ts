import type { MetadataRoute } from 'next';
import { getSite } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { absoluteUrl } = await getSite();
  // Let crawlers read the noindex directives on the admin and API responses.
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: absoluteUrl('/sitemap.xml')
  };
}
