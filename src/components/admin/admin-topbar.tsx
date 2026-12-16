'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Icon } from '@/components/ui/icon';
import { apiRequest } from '@/lib/client/api';

type AdminTopbarProps = {
  signedIn: boolean;
  backToAdmin?: boolean;
};

export function AdminTopbar({ signedIn, backToAdmin = false }: AdminTopbarProps) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState('');

  async function logout() {
    setLeaving(true);
    setError('');
    try {
      await apiRequest('/api/logout', 'POST', {});
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal keluar.');
    } finally {
      setLeaving(false);
    }
  }

  return (
    <header className="atop">
      <div className="atop-inner">
        <Link
          className="brand"
          href={backToAdmin ? '/admin' : '/'}
          aria-label={backToAdmin ? 'EasyBites, kembali ke admin' : 'EasyBites, kembali ke toko'}
        >
          <img src="/images/logo.png" alt="EasyBites Home-Baked" />
        </Link>

        <div className="atop-actions">
          {backToAdmin ? (
            <Link className="tlink" href="/admin">
              <Icon name="arrow-left" />
              Kembali ke admin
            </Link>
          ) : (
            <Link className="tlink" href="/">
              <Icon name="arrow-up-right" />
              Lihat toko
            </Link>
          )}

          {signedIn && !backToAdmin && (
            <>
              <span className="atop-sep" aria-hidden="true" />
              <button className="tlink" type="button" onClick={logout} disabled={leaving}>
                Keluar
              </button>
            </>
          )}
          {error && (
            <span className="error" role="alert">
              {error}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
