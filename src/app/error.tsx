'use client';

import Link from 'next/link';

/**
 * Route error boundary. Like the 404 page it only depends on base.css, so it
 * stays styled even when the failing route never mounted its stylesheet.
 */
export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="message-page" id="utama" tabIndex={-1}>
      <div className="message-card">
        <p className="message-eyebrow">Gangguan</p>
        <h1 id="error-title">Konten belum bisa dimuat.</h1>
        <p>Terjadi gangguan saat memuat toko. Coba muat ulang, atau kembali ke beranda.</p>
        <div className="message-actions">
          <button type="button" className="button cherry" onClick={reset}>
            Coba lagi
          </button>
          <Link className="button secondary" href="/">
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
