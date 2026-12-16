import Link from 'next/link';

/**
 * Root fallback. It renders inside the root layout only, so it relies on
 * base.css alone instead of the storefront stylesheet.
 */
export default function NotFound() {
  return (
    <main className="message-page" id="utama" tabIndex={-1}>
      <div className="message-card">
        <p className="message-eyebrow">Error 404</p>
        <h1 id="not-found-title">Halaman tidak ditemukan.</h1>
        <p>Tautan ini mungkin sudah berpindah, atau alamatnya salah ketik.</p>
        <div className="message-actions">
          <Link className="button cherry" href="/">
            Kembali ke beranda
          </Link>
          <Link className="button secondary" href="/katalog">
            Lihat katalog
          </Link>
        </div>
      </div>
    </main>
  );
}
