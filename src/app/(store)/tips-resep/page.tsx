import type { Metadata } from 'next';

import { ArticleList } from '@/components/store/article-list';
import { getPublicSnapshot } from '@/lib/content/queries';
import { newestFirst } from '@/lib/content/selection';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Promise<Metadata> {
  const { articles, home } = getPublicSnapshot();
  return pageMetadata({
    path: '/tips-resep',
    title: 'Tips Membuat Kue dan Resep Rumahan',
    description: 'Pelajari cara membuat dan menyimpan kue kering. Coba resep nastar, kastengel, sagu keju, dan prol roti tawar kukus lengkap dengan takaran bahan.',
    image: articles.at(-1)?.image ?? home.image
  });
}

export default function JournalPage() {
  const { articles } = getPublicSnapshot();

  return (
    <main className="wrap" id="utama" tabIndex={-1}>
      <section className="journal" id="jurnal" aria-labelledby="journal-title">
        <div className="section-top">
          <h1 id="journal-title">Tips dan resep kue</h1>
        </div>
        <ArticleList
          articles={newestFirst(articles)}
          variant="journal"
          emptyMessage="Belum ada tips atau resep yang diterbitkan."
        />
      </section>
    </main>
  );
}
