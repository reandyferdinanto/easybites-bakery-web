import { StoreShell } from '@/components/store/store-shell';
import { readHome } from '@/lib/content/queries';

import '@/styles/store.css';

export const dynamic = 'force-dynamic';

/** Storefront chrome shared by every public page. */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  const home = readHome();
  return <StoreShell instagram={home.instagram}>{children}</StoreShell>;
}
