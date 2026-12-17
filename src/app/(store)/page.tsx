import type { Metadata } from 'next';
import Link from 'next/link';

import { ArticleList } from '@/components/store/article-list';
import { HeroCarousel } from '@/components/store/hero-carousel';
import { PhoneHeroCarousel } from '@/components/store/phone-hero-carousel';
import { HomeProducts } from '@/components/store/home-products';
import { Icon } from '@/components/ui/icon';
import { getPublicSnapshot } from '@/lib/content/queries';
import { pickHomeArticles } from '@/lib/content/selection';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  description:
    'Pilih nastar, kaastangel, sagu keju, kukis cokelat mete, dan roti EasyBites. Temukan juga tips dan resep kue rumahan.'
};

export default function HomePage() {
  const { home, products, articles, order, orderPhase } = getPublicSnapshot();
  const homeArticles = pickHomeArticles(articles);

  return (
    <main className="wrap home-layout" id="utama" tabIndex={-1}>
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
          <h2 id="catalog-title">Pilihan dari katalog</h2>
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
