import type { Metadata } from 'next';

import { ArticleList } from '@/components/store/article-list';
import { getPublicSnapshot } from '@/lib/content/queries';
import { newestFirst } from '@/lib/content/selection';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tips & resep',
  description: 'Temukan tips membuat dan menyimpan kue kering, serta resep rumahan dari nastar hingga prol roti tawar kukus.'
};

export default function JournalPage() {
  const { articles } = getPublicSnapshot();

  return (
    <main className="wrap" id="utama" tabIndex={-1}>
      <section className="journal" id="jurnal" aria-labelledby="journal-title">
        <div className="section-top">
          <h1 id="journal-title">Tips &amp; resep</h1>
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
