'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { Honey, useCardLiquid, waveHeight } from './card-liquid';

// Keep quick views on ordinary clicks. Copy link, new tab and navigation
// without JavaScript all use the complete public detail page.
export function DetailLink({
  onOpen, children, ...props
}: ComponentProps<typeof Link> & { onOpen: () => void }) {
  const { frame, activate } = useCardLiquid();
  return (
    <Link
      {...props}
      prefetch={false}
      data-filled={frame.level >= 45 || undefined}
      onPointerEnter={event => { if (event.pointerType === 'mouse') activate(true); }}
      onPointerLeave={event => { if (!event.currentTarget.matches(':focus-visible')) activate(false); }}
      onPointerDown={event => { if (event.pointerType !== 'mouse') activate(true); }}
      onPointerUp={event => { if (event.pointerType !== 'mouse') activate(false); }}
      onPointerCancel={() => activate(false)}
      onFocus={event => { if (event.currentTarget.matches(':focus-visible')) activate(true); }}
      onBlur={() => activate(false)}
      onNavigate={event => {
        event.preventDefault();
        activate(false);
        onOpen();
      }}
    >
      {frame.level > 0 && <Honey {...frame} height={waveHeight} />}
      {children}
    </Link>
  );
}
