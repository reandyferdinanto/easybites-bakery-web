'use client';

import Link from 'next/link';

import { Icon } from '@/components/ui/icon';
import { orderCopy } from '@/lib/content/order';
import type { OrderPhase, OrderSettings } from '@/lib/content/types';

type OrderBannerProps = {
  order: OrderSettings;
  phase: OrderPhase;
  instagram: string;
  /** Renders the same strip in the admin without navigating away. */
  preview?: boolean;
};

export function OrderBanner({ order, phase, instagram, preview = false }: OrderBannerProps) {
  const copy = orderCopy(order, phase);
  const instagramUrl = `https://www.instagram.com/${instagram}/`;

  return (
    <section className="order-banner" data-phase={phase} aria-label="Status pesanan">
      <span className="order-banner-disc" aria-hidden="true">
        <Icon name="calendar" />
      </span>

      <div className="order-banner-copy">
        <p className="order-banner-eyebrow">
          <span className="order-dot" aria-hidden="true" />
          {copy.label}
        </p>
        <p className="order-banner-title">
          <span className="order-title-long">{copy.title}</span>
          <span className="order-title-short">{copy.shortTitle}</span>
        </p>
        <p className="order-banner-note">{copy.note}</p>
      </div>

      <div className="order-banner-actions" inert={preview}>
        <a
          className="order-banner-cta"
          href={instagramUrl}
          target={preview ? undefined : '_blank'}
          rel={preview ? undefined : 'noopener noreferrer'}
        >
          <Icon name="ig" />
          <span className="order-cta-long">{copy.cta}</span>
          <span className="order-cta-short">{copy.shortCta}</span>
        </a>
        <Link className="order-banner-more" href="/katalog">
          Lihat katalog
        </Link>
      </div>
    </section>
  );
}
