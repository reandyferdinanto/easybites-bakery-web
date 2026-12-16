'use client';

import { type FormEvent } from 'react';

import { apiRequest, uploadImage } from '@/lib/client/api';
import {
  PRODUCT_CATEGORIES,
  type Product,
  type Revisioned
} from '@/lib/content/types';
import { EditorDialog } from '@/components/ui/editor-dialog';
import { CheckField, SelectField, TextAreaField, TextField } from '@/components/ui/form-fields';
import { PhotoField } from '@/components/ui/photo-field';
import { formText, useEditorSubmit } from './use-editor-submit';

const DEFAULT_PRODUCT = {
  category: 'Kue kering' as Product['category'],
  image: '/images/nastar.jpg',
  published: false
};

type ProductFormProps = {
  item: Revisioned<Product> | null;
  onClose: () => void;
  onSaved: (message: string) => void;
  onUnauthorized: () => void;
};

export function ProductForm({ item, onClose, onSaved, onUnauthorized }: ProductFormProps) {
  const { saving, error, submit } = useEditorSubmit({ onSaved, onUnauthorized });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await submit(event, async (data) => {
      const priceText = formText(data, 'price');
      const price = priceText === '' ? null : Number(priceText);
      if (price !== null && !Number.isSafeInteger(price)) {
        throw new Error('Harga harus berupa rupiah bulat.');
      }

      const file = data.get('photo');
      const image =
        file instanceof File && file.size > 0
          ? await uploadImage(file)
          : item?.image ?? DEFAULT_PRODUCT.image;

      const payload = {
        name: formText(data, 'name'),
        category: formText(data, 'category'),
        description: formText(data, 'description'),
        price,
        unit: formText(data, 'unit'),
        image,
        published: data.get('published') === 'on',
        rev: item?.rev
      };

      await apiRequest(
        item ? `/api/admin/products/${encodeURIComponent(item.id)}` : '/api/admin/products',
        item ? 'PUT' : 'POST',
        payload
      );
      return item ? 'Perubahan tersimpan.' : 'Produk ditambahkan.';
    });
  }

  return (
    <EditorDialog
      eyebrow="Produk"
      title={item ? 'Edit produk' : 'Tambah produk'}
      error={error}
      saving={saving}
      saveLabel="Simpan"
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <fieldset className="group">
        <legend>Detail produk</legend>
        <div className="grid">
          <TextField
            label="Nama produk"
            name="name"
            required
            maxLength={100}
            defaultValue={item?.name ?? ''}
          />
          <SelectField
            label="Kategori"
            name="category"
            defaultValue={item?.category ?? DEFAULT_PRODUCT.category}
          >
            {PRODUCT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </SelectField>
          <TextAreaField
            label="Deskripsi"
            name="description"
            required
            rows={3}
            maxLength={1000}
            defaultValue={item?.description ?? ''}
          />
          <TextField
            label="Harga (Rp)"
            name="price"
            type="number"
            min={0}
            max={999_999_999}
            step={1}
            inputMode="numeric"
            defaultValue={item?.price ?? ''}
          />
          <TextField
            label="Satuan harga"
            name="unit"
            maxLength={40}
            placeholder="Misalnya, stoples 250 g"
            defaultValue={item?.unit ?? ''}
          />
        </div>
        <p className="hint">Kosongkan harga untuk menampilkan “Tanyakan harga”.</p>
      </fieldset>

      <fieldset className="group">
        <legend>Foto</legend>
        <div className="grid">
          <PhotoField
            name="photo"
            label="Foto produk"
            currentImage={item?.image ?? DEFAULT_PRODUCT.image}
          />
        </div>
      </fieldset>

      <fieldset className="group">
        <legend>Publikasi</legend>
        <CheckField
          label="Tampilkan di toko"
          name="published"
          defaultChecked={item?.published ?? DEFAULT_PRODUCT.published}
        />
      </fieldset>
    </EditorDialog>
  );
}
