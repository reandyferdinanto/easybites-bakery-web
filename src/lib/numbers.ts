import type { Product } from './content/types';

const DECIMAL_PATTERN = /^(?:\d+(?:[,.]\d+)?|[,.]\d+)$/;

/** Accepts Indonesian ("1.234,5") or plain ("1234.5") decimal input. */
export function parseDecimal(value: string): number {
  return DECIMAL_PATTERN.test(value.trim()) ? Number(value.trim().replace(',', '.')) : Number.NaN;
}

function groupThousands(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatNumber(value: number, significantDigits = 12): string {
  if (!Number.isFinite(value)) return '—';
  const rounded = Number(value.toPrecision(significantDigits));
  const text = String(rounded);
  if (text.includes('e') || text.includes('E')) {
    return new Intl.NumberFormat('id-ID', { maximumSignificantDigits: significantDigits }).format(
      value
    );
  }
  const [whole, fraction] = text.split('.');
  return fraction ? `${groupThousands(whole)},${fraction}` : groupThousands(whole);
}

/** Number for an input field: comma decimal, no thousands separators. */
export function formatEditableNumber(value: number): string {
  if (!Number.isFinite(value)) return '';
  const text = String(value);
  if (text.includes('e') || text.includes('E')) {
    return value.toFixed(12).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');
  }
  return text.replace('.', ',');
}

export function formatRupiah(value: number): string {
  return `Rp ${groupThousands(String(Math.trunc(value)))}`;
}

export function formatPrice(product: Pick<Product, 'price' | 'unit'>): string {
  if (product.price === null) return 'Tanyakan harga';
  return product.unit ? `${formatRupiah(product.price)} / ${product.unit}` : formatRupiah(product.price);
}
