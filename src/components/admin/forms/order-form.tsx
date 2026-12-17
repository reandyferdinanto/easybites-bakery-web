'use client';

import { type FormEvent } from 'react';

import { apiRequest } from '@/lib/client/api';
import { ORDER_STATUS_LABELS } from '@/lib/content/order';
import {
  ORDER_STATUSES,
  type OrderSettings,
  type Revisioned
} from '@/lib/content/types';
import { EditorDialog } from '@/components/ui/editor-dialog';
import { SelectField, TextAreaField, TextField } from '@/components/ui/form-fields';
import { formText, useEditorSubmit } from './use-editor-submit';

type OrderFormProps = {
  item: Revisioned<OrderSettings>;
  onClose: () => void;
  onSaved: (message: string) => void;
  onUnauthorized: () => void;
};

export function OrderForm({ item, onClose, onSaved, onUnauthorized }: OrderFormProps) {
  const { saving, error, submit } = useEditorSubmit({ onSaved, onUnauthorized });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await submit(event, async (data) => {
      const slots = formText(data, 'slots');
      await apiRequest('/api/admin/order/order', 'PUT', {
        status: formText(data, 'status'),
        batchName: formText(data, 'batchName'),
        opensAt: formText(data, 'opensAt'),
        closesAt: formText(data, 'closesAt'),
        slots: slots ? Number(slots) : null,
        note: formText(data, 'note'),
        rev: item.rev
      });
      return 'Status order tersimpan.';
    });
  }

  return (
    <EditorDialog
      eyebrow="Status order"
      title="Atur pembukaan order"
      error={error}
      saving={saving}
      saveLabel="Simpan status"
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <fieldset className="group">
        <legend>Batch</legend>
        <div className="grid">
          <SelectField
            name="status"
            label="Status order"
            defaultValue={item.status}
            hint="Terjadwal otomatis tampil dibuka saat tanggal buka tiba."
          >
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {ORDER_STATUS_LABELS[status]}
              </option>
            ))}
          </SelectField>
          <TextField
            name="batchName"
            label="Nama batch (opsional)"
            maxLength={60}
            defaultValue={item.batchName}
            placeholder="Batch Lebaran 2027"
            hint="Tampil di strip status dan detail produk."
          />
          <TextField
            type="date"
            name="opensAt"
            label="Tanggal buka (opsional)"
            defaultValue={item.opensAt}
            hint="Dipakai untuk status terjadwal dan teks otomatis."
          />
          <TextField
            type="date"
            name="closesAt"
            label="Tanggal tutup (opsional)"
            defaultValue={item.closesAt}
            hint="Setelah tanggal ini, batch terbuka tampil penuh."
          />
          <TextField
            type="number"
            name="slots"
            label="Sisa slot (opsional)"
            inputMode="numeric"
            min={0}
            max={5000}
            step={1}
            defaultValue={item.slots ?? ''}
            placeholder="12"
            hint="Kosongkan bila jumlah slot tidak ingin ditampilkan."
          />
        </div>
      </fieldset>

      <fieldset className="group">
        <legend>Kalimat pengumuman</legend>
        <div className="grid">
          <TextAreaField
            name="note"
            label="Catatan untuk pengunjung (opsional)"
            maxLength={160}
            rows={2}
            defaultValue={item.note}
            hint="Kosongkan untuk memakai kalimat otomatis yang menyesuaikan status dan tanggal."
          />
        </div>
      </fieldset>

      <p className="preview-note">
        Pesanan besar tetap bisa diajukan lewat Instagram meski batch reguler belum dibuka.
      </p>
    </EditorDialog>
  );
}
