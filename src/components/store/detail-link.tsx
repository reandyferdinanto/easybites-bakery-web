'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';

// Keep quick views on ordinary clicks. Copy link, new tab and navigation
// without JavaScript all use the complete public detail page.
export function DetailLink({
  onOpen, ...props
}: ComponentProps<typeof Link> & { onOpen: () => void }) {
  return <Link {...props} prefetch={false} onNavigate={(event) => {
    event.preventDefault();
    onOpen();
  }} />;
}
