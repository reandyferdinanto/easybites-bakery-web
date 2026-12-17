'use client';

import { type FormEvent } from 'react';

import { apiRequest, uploadImage } from '@/lib/client/api';
import { PRODUCT_CATEGORIES, type HomeContent, type PhoneSlideSettings, type Revisioned } from '@/lib/content/types';
import { CAROUSEL_INTERVALS } from '@/lib/content/phone-carousel';
import { EditorDialog } from '@/components/ui/editor-dialog';
import { CheckField, SelectField, TextAreaField, TextField } from '@/components/ui/form-fields';
import { PhotoField } from '@/components/ui/photo-field';
import { formText, useEditorSubmit } from './use-editor-submit';

type HomeFormProps = {
  item: Revisioned<HomeContent>;
  onClose: () => void;
  onSaved: (message: string) => void;
  onUnauthorized: () => void;
};

function PhoneSlideFields({ prefix, settings, title }: {
  prefix: string;
  settings: PhoneSlideSettings;
  title: string;
}) {
  return (
    <>
      <TextAreaField name={`${prefix}-title`} label="Judul khusus ponsel" maxLength={90} rows={2}
        defaultValue={settings.title} placeholder={title} hint="Kosongkan untuk memakai judul slide di atas." />
      <TextField wide name={`${prefix}-caption`} label="Keterangan singkat di ponsel (opsional)"
        maxLength={100} defaultValue={settings.caption} />
      <TextField name={`${prefix}-button`} label="Teks tombol di ponsel" required maxLength={32}
        defaultValue={settings.buttonLabel} />
      <SelectField name={`${prefix}-destination`} label="Tujuan tombol di ponsel" defaultValue={settings.destination}>
        <option value="Semua">Semua produk</option>
        {PRODUCT_CATEGORIES.map((name) => <option key={name}>{name}</option>)}
      </SelectField>
    </>
  );
}

function readPhoneSlide(data: FormData, prefix: string) {
  return {
    title: formText(data, `${prefix}-title`),
    caption: formText(data, `${prefix}-caption`),
    buttonLabel: formText(data, `${prefix}-button`),
    destination: formText(data, `${prefix}-destination`)
  };
}

export function HomeForm({ item, onClose, onSaved, onUnauthorized }: HomeFormProps) {
  const { saving, error, submit } = useEditorSubmit({ onSaved, onUnauthorized });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await submit(event, async (data) => {
      const file = data.get('photo');
      const breadFile = data.get('bread-photo');
      const image =
        file instanceof File && file.size > 0 ? await uploadImage(file) : item.image;
      const breadImage =
        breadFile instanceof File && breadFile.size > 0
          ? await uploadImage(breadFile)
          : item.breadImage;

      const payload = {
        title: formText(data, 'title'),
        description: formText(data, 'description'),
        image,
        instagram: formText(data, 'instagram'),
        breadTitle: formText(data, 'breadTitle'),
        breadDescription: formText(data, 'breadDescription'),
        breadImage,
        phoneCarousel: {
          autoplay: data.has('phoneAutoplay'),
          intervalSeconds: Number(formText(data, 'phoneInterval')),
          bread: readPhoneSlide(data, 'phoneBread'),
          cookies: readPhoneSlide(data, 'phoneCookies')
        },
        rev: item.rev
      };

      await apiRequest('/api/admin/home/home', 'PUT', payload);
      return 'Perubahan tersimpan.';
    });
  }

  return (
    <EditorDialog
      eyebrow="Beranda toko"
      title="Edit beranda"
      error={error}
      saving={saving}
      saveLabel="Simpan"
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <fieldset className="group">
        <legend>Slide kue kering</legend>
        <div className="grid">
          <TextAreaField
            label="Judul slide"
            name="title"
            required
            maxLength={90}
            rows={2}
            defaultValue={item.title}
          />
          <TextAreaField
            label="Teks slide"
            name="description"
            required
            maxLength={400}
            rows={3}
            defaultValue={item.description}
          />
          <TextField
            label="Akun Instagram"
            name="instagram"
            required
            maxLength={30}
            pattern="[A-Za-z0-9._]+"
            defaultValue={item.instagram}
          />
          <PhotoField name="photo" label="Foto kue kering" currentImage={item.image} />
          <PhoneSlideFields prefix="phoneCookies" settings={item.phoneCarousel.cookies} title={item.title} />
        </div>
      </fieldset>

      <fieldset className="group">
        <legend>Slide roti</legend>
        <div className="grid">
          <TextAreaField
            label="Judul slide roti"
            name="breadTitle"
            required
            maxLength={90}
            rows={2}
            defaultValue={item.breadTitle}
          />
          <TextAreaField
            label="Teks slide roti"
            name="breadDescription"
            required
            maxLength={400}
            rows={3}
            defaultValue={item.breadDescription}
          />
          <PhotoField
            name="bread-photo"
            label="Foto roti"
            currentImage={item.breadImage}
          />
          <PhoneSlideFields prefix="phoneBread" settings={item.phoneCarousel.bread} title={item.breadTitle} />
        </div>
      </fieldset>
      <fieldset className="group">
        <legend>Carousel ponsel</legend>
        <div className="grid">
          <CheckField name="phoneAutoplay" label="Ganti slide otomatis" defaultChecked={item.phoneCarousel.autoplay} />
          <SelectField name="phoneInterval" label="Jeda antar-slide" defaultValue={item.phoneCarousel.intervalSeconds}>
            {CAROUSEL_INTERVALS.map((seconds) => (
              <option key={seconds} value={seconds}>{seconds.toLocaleString('id-ID')} detik</option>
            ))}
          </SelectField>
        </div>
      </fieldset>
    </EditorDialog>
  );
}
