import type { Metadata } from 'next';
import Link from 'next/link';

import { ArticleList } from '@/components/store/article-list';
import { HeroCarousel } from '@/components/store/hero-carousel';
import { PhoneHeroCarousel } from '@/components/store/phone-hero-carousel';
import { HomeProducts } from '@/components/store/home-products';
import { Icon } from '@/components/ui/icon';
import { getPublicSnapshot } from '@/lib/content/queries';
import { pickHomeArticles } from '@/lib/content/selection';
import { getSite, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/store/json-ld';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    path: '/',
    title: 'Kue Kering dan Roti Rumahan',
    description: 'Pilih nastar, kaastangel, sagu keju, kukis cokelat mete, dan salt bread dari EasyBites. Lihat jadwal pemesanan dan resep kue rumahan.',
    image: getPublicSnapshot().home.image
  });
}

export default async function HomePage() {
  const { absoluteUrl } = await getSite();
  const { home, products, articles, order, orderPhase } = getPublicSnapshot();
  const homeArticles = pickHomeArticles(articles);

  return (
    <main className="wrap home-layout" id="utama" tabIndex={-1}>
      <JsonLd data={{ '@graph': [
        {
          '@type': 'Organization', '@id': absoluteUrl('/#toko'),
          name: 'EasyBites Home-Baked', url: absoluteUrl('/'),
          logo: absoluteUrl('/images/logo.png'),
          sameAs: [`https://www.instagram.com/${home.instagram}/`]
        },
        {
          '@type': 'WebSite', name: 'EasyBites', alternateName: 'EasyBites Home-Baked',
          inLanguage: 'id-ID', url: absoluteUrl('/'), publisher: { '@id': absoluteUrl('/#toko') }
        }
      ] }} />
      <HeroCarousel home={home} />
      <PhoneHeroCarousel home={home} />

      <nav className="home-categories" aria-label="Kategori panggangan">
        {(['Kue kering', 'Roti'] as const).map((category) => (
          <Link key={category} href={`/katalog?kategori=${encodeURIComponent(category)}`}>
            <Icon name={category === 'Roti' ? 'bread' : 'cookie'} />
            <strong>{category}</strong>
            <small>{products.filter((item) => item.category === category).length} produk</small>
          </Link>
        ))}
      </nav>

      <section className="catalog" id="katalog" aria-labelledby="catalog-title">
        <div className="section-top">
          <h1 id="catalog-title">Kue kering dan roti</h1>
          <Link className="view-all" href="/katalog" aria-label="Lihat semua produk">
            Lihat semua
          </Link>
        </div>
        <HomeProducts
          products={products}
          instagram={home.instagram}
          order={order}
          orderPhase={orderPhase}
        />
      </section>

      <section className="journal" id="jurnal" aria-labelledby="journal-title">
        <div className="section-top">
          <h2 id="journal-title">Tips &amp; resep</h2>
          <Link
            className="view-all"
            href="/tips-resep"
            aria-label="Lihat semua tips dan resep"
          >
            Lihat semua
          </Link>
        </div>
        <ArticleList
          articles={homeArticles}
          variant="home"
          emptyMessage="Belum ada tips atau resep yang diterbitkan."
        />
      </section>
    </main>
  );
}
