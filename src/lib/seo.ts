import 'server-only';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { cache } from 'react';

// Canonical URLs always use the public origin, even behind a proxy or on localhost.
export const getSite = cache(async () => {
  const site = new URL(process.env.EASYBITES_SITE_URL || 'https://easybites.ebite.biz.id');
  if (!['https:', 'http:'].includes(site.protocol) || site.pathname !== '/' ||
      site.username || site.password || site.search || site.hash) {
    throw new Error('EASYBITES_SITE_URL harus berupa alamat utama situs, tanpa path atau parameter.');
  }

  const host = (await headers()).get('host') ?? '';
  const preview = process.env.NODE_ENV !== 'production' ||
    process.env.VERCEL_ENV === 'preview' || process.env.EASYBITES_NOINDEX === '1' ||
    /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host) ||
    ['localhost', '127.0.0.1', '[::1]'].includes(site.hostname);
  return { preview, absoluteUrl: (path: string) => new URL(path, site).href };
});

type PageInfo = {
  path: string;
  title: string;
  description: string;
  image: string;
  article?: boolean;
  noIndex?: boolean;
};

export async function pageMetadata(info: PageInfo): Promise<Metadata> {
  const { preview, absoluteUrl } = await getSite();
  const title = `${info.title} | EasyBites`;
  const url = absoluteUrl(info.path);
  const images = [{ url: absoluteUrl(info.image), alt: info.title }];
  const text = info.description.replace(/\s+/g, ' ').trim();
  const description = text.length > 160 ? text.slice(0, 157).replace(/\s+\S*$/, '') + '…' : text;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: preview || info.noIndex
      ? { index: false, follow: !preview }
      : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: {
      type: info.article ? 'article' : 'website',
      siteName: 'EasyBites Home-Baked', locale: 'id_ID', url, title, description, images
    },
    twitter: { card: 'summary_large_image', title, description, images }
  };
}
