'use client';

import { useRef } from 'react';

import { Icon } from '@/components/ui/icon';
import { formatPrice } from '@/lib/numbers';

export type ListingItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  image: string;
  published: boolean;
  price?: number | null;
  unit?: string;
};

type ContentListingProps = {
  kind: 'products' | 'articles';
  items: ListingItem[];
  query: string;
  onQueryChange: (value: string) => void;
  onAdd: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};

const NOUN = { products: 'produk', articles: 'artikel' } as const;
const SEARCH_LABEL = {
  products: 'Cari nama produk…',
  articles: 'Cari judul artikel…'
} as const;

export function ContentListing({
  kind,
  items,
  query,
  onQueryChange,
  onAdd,
  onEdit,
  onDelete
}: ContentListingProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const search = query.trim().toLowerCase();
  const shown = search
    ? items.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(search))
    : items;
  const noun = NOUN[kind];

  function clearSearch() {
    onQueryChange('');
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <div className="listing">
      <div className="toolbar">
        <div className="search">
          <Icon name="search" />
          <input
            ref={inputRef}
            id="filter"
            type="search"
            value={query}
            placeholder={SEARCH_LABEL[kind]}
            aria-label={SEARCH_LABEL[kind]}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => onQueryChange(event.target.value)}
          />
          <button
            type="button"
            className="search-clear"
            aria-label="Bersihkan pencarian"
            hidden={!query}
            onClick={clearSearch}
          >
            <Icon name="close" />
          </button>
        </div>
        <p className="toolbar-count" id="result-count" role="status">
          {search && `${shown.length} dari ${items.length} ${noun}`}
        </p>
      </div>

      <div id="rows">
        {shown.length ? (
          <div className="rows-card">
            <div className="row-head" aria-hidden="true">
              <span>Nama</span>
              <span className="cell-price">{kind === 'products' ? 'Harga' : 'Kategori'}</span>
              <span>Status</span>
              <span className="ta-end">Tindakan</span>
            </div>
            <ul className="rows">
              {shown.map((item) => {
                const meta =
                  kind === 'products'
                    ? item.category
                    : item.description.replace(/\s+/g, ' ').trim();
                return (
                  <li className="row" key={item.id}>
                    <div className="cell cell-name">
                      <img className="row-thumb" src={item.image} alt="" loading="lazy" />
                      <span className="name-block">
                        <strong>{item.name}</strong>
                        {meta && <small>{meta}</small>}
                      </span>
                    </div>

                    <div className="cell cell-price">
                      {kind === 'products'
                        ? formatPrice({ price: item.price ?? null, unit: item.unit ?? '' })
                        : item.category}
                    </div>

                    <div className="cell cell-status">
                      {item.published ? (
                        <span className="pill is-live">
                          <span className="dot" aria-hidden="true" />
                          Tayang
                        </span>
                      ) : (
                        <span className="pill is-draft">
                          <span className="dot" aria-hidden="true" />
                          Draf
                        </span>
                      )}
                    </div>

                    <div className="cell cell-actions">
                      <button
                        type="button"
                        className="row-action"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => onEdit(item.id)}
                      >
                        <Icon name="pencil" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="row-action is-danger"
                        aria-label={`Hapus ${item.name}`}
                        onClick={() => onDelete(item.id)}
                      >
                        <Icon name="trash" />
                        Hapus
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : items.length ? (
          <div className="blank">
            <span className="blank-disc">
              <Icon name="search" />
            </span>
            <h2>Tidak ada hasil</h2>
            <p>
              Tidak ada {noun} yang cocok dengan “{query}”.
            </p>
            <button type="button" className="plain" onClick={clearSearch}>
              Bersihkan pencarian
            </button>
          </div>
        ) : (
          <div className="blank">
            <span className="blank-disc">
              <Icon name={kind === 'products' ? 'cookie' : 'book'} />
            </span>
            <h2>Belum ada {noun}</h2>
            <p>
              {kind === 'products'
                ? 'Tambahkan kue atau roti pertama supaya katalog toko mulai terisi.'
                : 'Tulis tips atau resep pertama supaya jurnal di beranda punya isi.'}
            </p>
            <button type="button" className="button cherry" onClick={onAdd}>
              {kind === 'products' ? 'Tambah produk' : 'Tulis artikel'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
