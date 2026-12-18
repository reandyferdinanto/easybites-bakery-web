'use client';

import Link, { useLinkStatus } from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { Icon } from '@/components/ui/icon';
import { orderCopy } from '@/lib/content/order';
import type { OrderPhase, OrderSettings } from '@/lib/content/types';
import { OrderBanner } from './order-banner';

type StoreShellProps = {
  instagram: string;
  order: OrderSettings;
  orderPhase: OrderPhase;
  children: ReactNode;
};

const NAV_ITEMS = [
  { href: '/', label: 'Beranda', icon: 'home', page: 'home' },
  { href: '/katalog', label: 'Katalog', icon: 'grid', page: 'catalog' },
  { href: '/tips-resep', label: 'Tips & resep', icon: 'book', page: 'journal' }
] as const;

export function StoreShell({ instagram, order, orderPhase, children }: StoreShellProps) {
  const pathname = usePathname();
  const page = pathname === '/' ? 'home' : pathname.startsWith('/katalog') ? 'catalog' : 'journal';
  const instagramUrl = `https://www.instagram.com/${instagram}/`;
  const headerCta = orderCopy(order, orderPhase).headerCta;

  return (
    <div className="storefront" data-page={page} id="atas">
      <a className="skip" href="#utama">
        Langsung ke konten
      </a>

      <header className="mast">
        <div className="wrap nav">
          <Link className="brand" href="/" aria-label="EasyBites, beranda">
            <img src="/images/logo.png" alt="EasyBites Home-Baked" />
          </Link>

          {page !== 'home' && (
            <Suspense fallback={<SearchFallback />}>
              <HeaderSearch />
            </Suspense>
          )}

          <nav className="liquid-track" aria-label="Menu utama">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={page === item.page ? 'page' : undefined}
              >
                <NavLabel item={item} />
              </Link>
            ))}
          </nav>

          <a
            className="button primary"
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={headerCta}
            title={headerCta}
          >
            <Icon name="ig" />
          </a>
        </div>
      </header>

      <div className="wrap order-slot">
        <OrderBanner order={order} phase={orderPhase} instagram={instagram} />
      </div>

      {children}

      <footer className="store-footer">
        <div className="wrap">
          <div className="footer-main">
            <div className="footer-brand">
              <Link className="brand" href="/" aria-label="EasyBites, beranda">
                <img src="/images/logo.png" alt="EasyBites Home-Baked" />
              </Link>
              <p>Kue kering dan roti rumahan dari dapur EasyBites.</p>
            </div>
            <nav className="footer-column" aria-label="Jelajahi toko">
              <h2>Jelajahi toko</h2>
              {NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href}>{item.label}</Link>
              ))}
            </nav>
            <div className="footer-column">
              <h2>Pemesanan</h2>
              <p>Hubungi kami lewat Instagram.</p>
              <a className="footer-contact" href={instagramUrl} target="_blank" rel="noopener noreferrer">
                <Icon name="ig" /> @{instagram} <Icon name="arrow-up-right" />
              </a>
            </div>
          </div>
          <div className="footer-base">
            <small>© {new Date().getFullYear()} EasyBites Home-Baked</small>
            <Link href="/admin">Admin toko</Link>
            <a href="#atas">Kembali ke atas <Icon name="arrow-up-right" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function NavLabel({ item }: { item: (typeof NAV_ITEMS)[number] }) {
  const { pending } = useLinkStatus();
  const [pressed, setPressed] = useState(false);

  return (
    <span
      className="nav-label"
      data-pressed={pressed || undefined}
      data-pending={pending || undefined}
      onPointerDown={(event) => {
        if (event.isPrimary && event.button === 0) setPressed(true);
      }}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
    >
      <Icon name={item.icon} />
      {item.label}
    </span>
  );
}

function SearchFallback() {
  return (
    <form className="site-search" role="search" action="/katalog" method="get">
      <Icon name="search" />
      <input
        className="site-search-input"
        type="search"
        name="q"
        maxLength={120}
        aria-label="Cari kue atau roti"
        placeholder="Cari kue atau roti…"
        autoComplete="off"
        enterKeyHint="search"
      />
    </form>
  );
}

function HeaderSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const onCatalog = pathname === '/katalog';
  const urlQuery = onCatalog ? (searchParams.get('q') ?? '').slice(0, 120) : '';
  const [value, setValue] = useState(urlQuery);

  useEffect(() => {
    setValue(urlQuery);
  }, [urlQuery]);

  function commit(nextValue: string) {
    if (!onCatalog) return;
    const next = new URLSearchParams(searchParams.toString());
    if (nextValue.trim()) next.set('q', nextValue);
    else next.delete('q');
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!onCatalog) return; // The plain GET form navigates to /katalog.
    event.preventDefault();
    commit(value);
    // Dismiss the phone keyboard after a submitted search, but leave desktop
    // keyboard focus on the field so tabbing continues from there.
    if (window.matchMedia('(pointer: coarse)').matches) {
      (document.activeElement as HTMLElement | null)?.blur();
    }
    document.getElementById('katalog')?.scrollIntoView();
  }

  function clearSearch() {
    setValue('');
    commit('');
    inputRef.current?.focus();
  }

  return (
    <form className="site-search" role="search" action="/katalog" method="get" onSubmit={handleSubmit}>
      <Icon name="search" />
      <input
        ref={inputRef}
        className="site-search-input"
        type="search"
        name="q"
        maxLength={120}
        aria-label="Cari kue atau roti"
        placeholder="Cari kue atau roti…"
        autoComplete="off"
        enterKeyHint="search"
        value={value}
        onChange={(event) => {
          const nextValue = event.target.value;
          setValue(nextValue);
          commit(nextValue);
        }}
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          aria-label="Hapus pencarian"
          onClick={clearSearch}
        >
          <Icon name="close" />
        </button>
      )}
    </form>
  );
}
