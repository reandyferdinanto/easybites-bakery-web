import type { OrderPhase, OrderSettings } from './types';

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export const ORDER_STATUS_LABELS: Record<OrderPhase, string> = {
  closed: 'Order belum dibuka',
  scheduled: 'Batch terjadwal',
  open: 'Order dibuka',
  full: 'Batch penuh'
};

/** Formats a stored YYYY-MM-DD date without time-zone drift. */
export function formatOrderDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return '';
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return '';
  return `${Number(match[3])} ${month} ${match[1]}`;
}

/** Compact variant for the phone strip, where every character counts. */
export function formatOrderDateShort(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return '';
  const month = MONTHS_SHORT[Number(match[2]) - 1];
  if (!month) return '';
  return `${Number(match[3])} ${month} ${match[1]}`;
}

/** Today in Jakarta, so a batch opens on the date the owner typed. */
export function orderToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).formatToParts(now);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('year')}-${pick('month')}-${pick('day')}`;
}

/**
 * Scheduled batches open on their date and an open batch closes after its end
 * date, so the storefront never promises a batch the calendar has moved past.
 */
export function resolveOrderPhase(order: OrderSettings, now = new Date()): OrderPhase {
  const today = orderToday(now);
  const pastClose = Boolean(order.closesAt) && today > order.closesAt;

  if (order.status === 'scheduled' && order.opensAt && today >= order.opensAt) {
    return pastClose ? 'full' : 'open';
  }
  if (order.status === 'open' && pastClose) return 'full';
  return order.status;
}

export type OrderCopy = {
  label: string;
  title: string;
  shortTitle: string;
  note: string;
  cta: string;
  shortCta: string;
  headerCta: string;
};

/**
 * One source of truth for the strip below the header and the header button.
 * A custom note replaces the automatic sentence; the CTA never disappears,
 * so a closed batch still offers a next step instead of a dead end.
 */
export function orderCopy(order: OrderSettings, phase: OrderPhase): OrderCopy {
  const batch = order.batchName.trim();
  const opens = formatOrderDate(order.opensAt);
  const closes = formatOrderDate(order.closesAt);
  const shortOpens = formatOrderDateShort(order.opensAt);
  const shortCloses = formatOrderDateShort(order.closesAt);
  const slots = order.slots === null ? '' : `Sisa ${order.slots.toLocaleString('id-ID')} slot.`;
  const note = order.note.trim();

  if (phase === 'open') {
    return {
      label: ORDER_STATUS_LABELS.open,
      title: batch || 'Order sedang dibuka',
      shortTitle:
        batch ||
        (order.slots !== null
          ? `${order.slots.toLocaleString('id-ID')} slot tersisa`
          : shortCloses
            ? `Tutup ${shortCloses}`
            : 'Sedang dibuka'),
      note: note || [closes && `Ditutup ${closes}.`, slots, 'Pesan lewat Instagram.']
        .filter(Boolean)
        .join(' '),
      cta: 'Pesan via Instagram',
      shortCta: 'Pesan',
      headerCta: 'Pesan via IG'
    };
  }

  if (phase === 'scheduled') {
    return {
      label: ORDER_STATUS_LABELS.scheduled,
      title: batch || 'Batch berikutnya',
      shortTitle: batch || (shortOpens ? `Dibuka ${shortOpens}` : 'Segera dibuka'),
      note:
        note ||
        (opens
          ? `Dibuka ${opens}. Katalog dan resep tetap bisa dijelajahi.`
          : 'Tanggal buka belum diumumkan. Katalog dan resep tetap bisa dijelajahi.'),
      cta: 'Ingatkan saya',
      shortCta: 'Ingatkan',
      headerCta: 'Ingatkan saya'
    };
  }

  if (phase === 'full') {
    return {
      label: ORDER_STATUS_LABELS.full,
      title: batch || 'Batch ini sudah penuh',
      shortTitle: batch || 'Kuota habis',
      note:
        note ||
        'Masuk waitlist untuk kabar batch berikutnya. Katalog dan resep tetap bisa dijelajahi.',
      cta: 'Masuk waitlist',
      shortCta: 'Waitlist',
      headerCta: 'Waitlist'
    };
  }

  return {
    label: ORDER_STATUS_LABELS.closed,
    title: batch || 'Batch berikutnya sedang disiapkan',
    shortTitle: batch || 'Batch berikutnya',
    note: note || 'Pesanan besar tetap bisa diajukan. Katalog dan resep tetap bisa dijelajahi.',
    cta: 'Tanya pesanan besar',
    shortCta: 'Tanya',
    headerCta: 'Tanya via IG'
  };
}

/** Availability line and CTA inside a product detail sheet. */
export function orderProductCopy(
  order: OrderSettings,
  phase: OrderPhase
): { availability: string; cta: string } {
  const batch = order.batchName.trim();

  if (phase === 'open') {
    return {
      availability: batch ? `Tersedia di ${batch}` : 'Sedang bisa dipesan',
      cta: 'Tanyakan via Instagram'
    };
  }
  if (phase === 'scheduled') {
    const opens = formatOrderDate(order.opensAt);
    return {
      availability: opens ? `Tersedia mulai ${opens}` : 'Batch berikutnya segera dibuka',
      cta: 'Tanya ketersediaan'
    };
  }
  if (phase === 'full') {
    return { availability: 'Kuota batch ini penuh', cta: 'Masuk waitlist' };
  }
  return { availability: 'Order batch belum dibuka', cta: 'Tanya untuk pesanan besar' };
}
