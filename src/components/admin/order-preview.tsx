import { OrderBanner } from '@/components/store/order-banner';
import { Icon } from '@/components/ui/icon';
import { ORDER_STATUS_LABELS, formatOrderDate, orderCopy } from '@/lib/content/order';
import type { OrderPhase, OrderSettings, Revisioned } from '@/lib/content/types';

type OrderPreviewProps = {
  order: Revisioned<OrderSettings>;
  phase: OrderPhase;
  instagram: string;
};

export function OrderPreview({ order, phase, instagram }: OrderPreviewProps) {
  const copy = orderCopy(order, phase);
  const automatic = order.status !== phase;
  const facts = [
    { label: 'Status tersimpan', value: ORDER_STATUS_LABELS[order.status] },
    { label: 'Batch', value: order.batchName || 'Belum dinamai' },
    { label: 'Tanggal buka', value: formatOrderDate(order.opensAt) || 'Belum diatur' },
    { label: 'Tanggal tutup', value: formatOrderDate(order.closesAt) || 'Belum diatur' },
    {
      label: 'Sisa slot',
      value: order.slots === null ? 'Tidak ditampilkan' : `${order.slots.toLocaleString('id-ID')} slot`
    },
    { label: 'Tombol header', value: copy.headerCta }
  ];

  return (
    <div className="order-admin">
      <p className="preview-note">
        <Icon name="calendar" />
        <span>Pratinjau strip status di toko. Tautan dinonaktifkan di halaman ini.</span>
      </p>

      <OrderBanner order={order} phase={phase} instagram={instagram} preview />

      <dl className="order-facts">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>

      {automatic && (
        <p className="preview-note">
          <Icon name="calendar" />
          <span>
            Status tersimpan “{ORDER_STATUS_LABELS[order.status]}”, tetapi tanggal batch membuat toko
            menampilkan “{ORDER_STATUS_LABELS[phase]}”.
          </span>
        </p>
      )}

      <div className="order-help">
        <strong>Toko tetap hidup meski order ditutup.</strong>
        <p>
          Katalog, tips, dan resep tetap bisa dijelajahi. Strip di atas selalu menyediakan tombol
          menuju Instagram, termasuk untuk pesanan besar atau waitlist batch berikutnya.
        </p>
      </div>
    </div>
  );
}
