import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { AdminTopbar } from '@/components/admin/admin-topbar';
import { AdminWorkspace } from '@/components/admin/admin-workspace';
import { LoginForm } from '@/components/admin/login-form';
import { isSignedIn } from '@/lib/auth';
import { getAdminSnapshot } from '@/lib/content/queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Admin toko · EasyBites' }
};

type AdminPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const requested = (await searchParams).next;
  const next = typeof requested === 'string' ? requested : null;
  const signedIn = await isSignedIn();

  // The recipe book link keeps its old deep link: sign in here, land there.
  if (signedIn && next === 'buku-resep') redirect('/admin/buku-resep');

  return (
    <div className="admin">
      <a className="skip" href="#utama">
        Langsung ke konten
      </a>

      <AdminTopbar signedIn={signedIn} />

      <main className="ashell" id="utama" tabIndex={-1}>
        {signedIn ? (
          <AdminWorkspace initial={getAdminSnapshot()} />
        ) : (
          <LoginForm nextPath={next === 'buku-resep' ? '/admin/buku-resep' : null} />
        )}
      </main>
    </div>
  );
}
