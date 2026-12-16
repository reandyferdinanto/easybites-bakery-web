import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { AdminTopbar } from '@/components/admin/admin-topbar';
import { RecipeBook } from '@/components/recipes/recipe-book';
import { isSignedIn } from '@/lib/auth';
import { listRecipes } from '@/lib/recipes/queries';

import '@/styles/recipes.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Buku resep · Admin EasyBites' }
};

export default async function RecipeBookPage() {
  if (!(await isSignedIn())) redirect('/admin?next=buku-resep');

  return (
    <div className="admin cookbook">
      <a className="skip" href="#utama">
        Langsung ke konten
      </a>

      <AdminTopbar signedIn={false} backToAdmin />

      <main className="ashell" id="utama" tabIndex={-1}>
        <RecipeBook initialRecipes={listRecipes()} />
      </main>
    </div>
  );
}
