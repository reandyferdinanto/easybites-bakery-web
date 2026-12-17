'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Icon } from '@/components/ui/icon';
import { apiRequest, ClientApiError } from '@/lib/client/api';
import { ORDER_STATUS_LABELS } from '@/lib/content/order';
import type {
  AdminSnapshot,
  Article,
  HomeContent,
  OrderSettings,
  Product,
  Revisioned
} from '@/lib/content/types';
import { ArticleForm } from './forms/article-form';
import { HomeForm } from './forms/home-form';
import { OrderForm } from './forms/order-form';
import { ProductForm } from './forms/product-form';
import { ContentListing } from './content-listing';
import { HomePreview } from './home-preview';
import { OrderPreview } from './order-preview';

type Tab = 'products' | 'articles' | 'home' | 'order';

type EditorState =
  | { kind: 'products'; item: Revisioned<Product> | null }
  | { kind: 'articles'; item: Revisioned<Article> | null }
  | { kind: 'home'; item: Revisioned<HomeContent> }
  | { kind: 'order'; item: Revisioned<OrderSettings> };

type RemoveState = {
  kind: 'products' | 'articles';
  item: Revisioned<Product> | Revisioned<Article>;
};

const TAB_COPY = {
  products: { label: 'Produk', add: 'Tambah produk' },
  articles: { label: 'Tips & resep', add: 'Tulis artikel' },
  home: { label: 'Beranda toko', add: 'Edit beranda' },
  order: { label: 'Status order', add: 'Atur status order' }
} as const;

export function AdminWorkspace({ initial }: { initial: AdminSnapshot }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('products');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<EditorState | null>(null);
  const [removing, setRemoving] = useState<RemoveState | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 5200);
    return () => clearTimeout(timer);
  }, [notice]);

  function selectTab(next: Tab) {
    setTab(next);
    setQuery('');
    setNotice('');
  }

  function openAdd() {
    if (tab === 'home') setEditing({ kind: 'home', item: initial.home });
    else if (tab === 'order') setEditing({ kind: 'order', item: initial.order });
    else if (tab === 'products') setEditing({ kind: 'products', item: null });
    else setEditing({ kind: 'articles', item: null });
  }

  function editItem(id: string) {
    if (tab === 'products') {
      const item = initial.products.find((entry) => entry.id === id);
      if (item) setEditing({ kind: 'products', item });
    } else if (tab === 'articles') {
      const item = initial.articles.find((entry) => entry.id === id);
      if (item) setEditing({ kind: 'articles', item });
    }
  }

  function askRemove(id: string) {
    setDeleteError('');
    if (tab === 'products') {
      const item = initial.products.find((entry) => entry.id === id);
      if (item) setRemoving({ kind: 'products', item });
    } else if (tab === 'articles') {
      const item = initial.articles.find((entry) => entry.id === id);
      if (item) setRemoving({ kind: 'articles', item });
    }
  }

  function handleSaved(message: string) {
    setEditing(null);
    setNotice(message);
    router.refresh();
  }

  function handleUnauthorized() {
    setEditing(null);
    setRemoving(null);
    router.refresh();
  }

  async function confirmRemove() {
    if (!removing || deleting) return;

    setDeleting(true);
    setDeleteError('');
    try {
      await apiRequest(
        `/api/admin/${removing.kind}/${encodeURIComponent(removing.item.id)}`,
        'DELETE',
        { rev: removing.item.rev }
      );
      setRemoving(null);
      setNotice('Konten dihapus.');
      router.refresh();
    } catch (caught) {
      if (caught instanceof ClientApiError && caught.status === 401) {
        handleUnauthorized();
        return;
      }
      setDeleteError(caught instanceof Error ? caught.message : 'Konten gagal dihapus.');
    } finally {
      setDeleting(false);
    }
  }

  const copy = TAB_COPY[tab];
  const entries = tab === 'products' ? initial.products : tab === 'articles' ? initial.articles : [];
  const total = entries.length;
  const live = entries.filter((item) => item.published).length;
  const percent = total ? Math.round(live / total * 100) : 0;
  const noun = tab === 'products' ? 'produk' : 'artikel';
  const subtitle =
    tab === 'home'
      ? 'Dua slide yang tampil paling atas di beranda toko.'
      : tab === 'order'
        ? initial.order.batchName
          ? `${ORDER_STATUS_LABELS[initial.orderPhase]} · ${initial.order.batchName}`
          : `${ORDER_STATUS_LABELS[initial.orderPhase]} · Nama batch belum diisi`
        : total
          ? `${total} ${noun} · ${live} tayang · ${total - live} draf`
          : `Belum ada ${noun} tersimpan di toko.`;

  return (
    <div className="aworkspace">
      <aside className="rail">
        <nav className="rail-nav" aria-label="Pengelolaan toko">
          <button
            className="rail-item"
            type="button"
            aria-current={tab === 'products' ? 'true' : undefined}
            onClick={() => selectTab('products')}
          >
            <Icon name="cookie" />
            <span>Produk</span>
            <span className="rail-count">{initial.products.length}</span>
          </button>
          <button
            className="rail-item"
            type="button"
            aria-current={tab === 'articles' ? 'true' : undefined}
            onClick={() => selectTab('articles')}
          >
            <Icon name="book" />
            <span>Tips &amp; resep</span>
            <span className="rail-count">{initial.articles.length}</span>
          </button>
          <button
            className="rail-item"
            type="button"
            aria-current={tab === 'home' ? 'true' : undefined}
            onClick={() => selectTab('home')}
          >
            <Icon name="home" />
            <span>
              <span className="rail-label-short">Beranda</span>
              <span className="rail-label-long">Beranda toko</span>
            </span>
          </button>
          <button
            className="rail-item"
            type="button"
            aria-current={tab === 'order' ? 'true' : undefined}
            onClick={() => selectTab('order')}
          >
            <Icon name="calendar" />
            <span>
              <span className="rail-label-order-short">Order</span>
              <span className="rail-label-order-long">Status order</span>
            </span>
          </button>
        </nav>

        <a className="rail-tool" href="/admin/buku-resep" aria-label="Buku resep">
          <span className="rail-tool-disc">
            <Icon name="bread" />
          </span>
          <span className="rail-tool-copy">
            <strong>Buku resep</strong>
            <small>Kalkulator takaran bahan</small>
          </span>
          <Icon name="chevron-right" className="icon rail-tool-go" />
        </a>
      </aside>

      <section className="acontent" aria-labelledby="section-title">
        <header className="phead">
          {tab !== 'order' && total > 0 && (
            <span className="publication-ring" aria-hidden="true" title={`${percent}% tayang`}
              style={{ backgroundImage: `conic-gradient(var(--brand-gold) ${percent}%, var(--field) 0)` }}>
              <span>{percent}%</span>
            </span>
          )}
          <div className="phead-copy">
            <h1 id="section-title">{copy.label}</h1>
            <p className="plead" id="section-sub">
              {subtitle}
            </p>
          </div>
          <button className="button cherry" type="button" onClick={openAdd}>
            {copy.add}
          </button>
        </header>

        <p id="notice" className="notice" role="status" aria-live="polite">
          {notice}
        </p>

        {tab === 'home' ? (
          <HomePreview home={initial.home} />
        ) : tab === 'order' ? (
          <OrderPreview
            order={initial.order}
            phase={initial.orderPhase}
            instagram={initial.home.instagram}
          />
        ) : (
          <ContentListing
            kind={tab}
            items={tab === 'products' ? initial.products : initial.articles}
            query={query}
            onQueryChange={setQuery}
            onAdd={openAdd}
            onEdit={editItem}
            onDelete={askRemove}
          />
        )}
      </section>

      {editing?.kind === 'products' && (
        <ProductForm
          key={editing.item?.id ?? 'new-product'}
          item={editing.item}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
          onUnauthorized={handleUnauthorized}
        />
      )}
      {editing?.kind === 'articles' && (
        <ArticleForm
          key={editing.item?.id ?? 'new-article'}
          item={editing.item}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
          onUnauthorized={handleUnauthorized}
        />
      )}
      {editing?.kind === 'home' && (
        <HomeForm
          key={editing.item.rev}
          item={editing.item}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
          onUnauthorized={handleUnauthorized}
        />
      )}
      {editing?.kind === 'order' && (
        <OrderForm
          key={editing.item.rev}
          item={editing.item}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
          onUnauthorized={handleUnauthorized}
        />
      )}

      <ConfirmDialog
        open={Boolean(removing)}
        title="Hapus konten?"
        message={
          removing
            ? `“${removing.item.name}” akan dihapus dari toko. Tindakan ini tidak bisa dibatalkan.`
            : ''
        }
        confirmLabel="Hapus"
        error={deleteError}
        busy={deleting}
        onCancel={() => setRemoving(null)}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
