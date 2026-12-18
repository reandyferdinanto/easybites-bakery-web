import type { Metadata } from 'next';
import Link from 'next/link';

import { Icon } from '@/components/ui/icon';
import { products } from '@/lib/content/seed';
import { HoverProduct, LiquidDemo } from './liquid-demo';
import '@/styles/store.css';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Gelombang madu',
  robots: { index: false }
};

export default function UiPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link className="brand" href="/" aria-label="EasyBites, beranda">
          <img src="/images/logo.png" alt="EasyBites Home-Baked" />
        </Link>
        <Link href="/" className={styles.back}><Icon name="arrow-left" /> Kembali ke toko</Link>
      </header>
      <main>
        <LiquidDemo product={products.find(product => product.id === 'sagu-keju')!} />
        <section className={styles.gallery} aria-labelledby="hover-title">
          <h2 id="hover-title">Coba di kartu produk</h2>
          <p>Arahkan kursor ke kartu atau ketuk untuk mengisi. Geser kursor keluar atau ketuk lagi untuk mengosongkan.</p>
          <div className={`product-grid ${styles.grid}`}>
            {products.filter(product => product.category === 'Kue kering').map(product => (
              <HoverProduct key={product.id} product={product} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
