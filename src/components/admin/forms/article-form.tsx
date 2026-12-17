'use client';

import { type FormEvent } from 'react';

import { apiRequest, uploadImage } from '@/lib/client/api';
import { ARTICLE_CATEGORIES, type Article, type Revisioned } from '@/lib/content/types';
import { EditorDialog } from '@/components/ui/editor-dialog';
import { CheckField, SelectField, TextAreaField, TextField } from '@/components/ui/form-fields';
import { PhotoField } from '@/components/ui/photo-field';
import { formText, useEditorSubmit } from './use-editor-submit';

const DEFAULT_ARTICLE = {
  category: 'Tips' as Article['category'],
  image: '/images/hero.jpg',
  published: false
};

type ArticleFormProps = {
  item: Revisioned<Article> | null;
  onClose: () => void;
  onSaved: (message: string) => void;
  onUnauthorized: () => void;
};

export function ArticleForm({ item, onClose, onSaved, onUnauthorized }: ArticleFormProps) {
  const { saving, error, submit } = useEditorSubmit({ onSaved, onUnauthorized });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await submit(event, async (data) => {
      const question = formText(data, 'question');
      const answer = formText(data, 'answer');
      if (Boolean(question) !== Boolean(answer)) {
        throw new Error('Isi pertanyaan dan jawaban sekaligus atau kosongkan keduanya.');
      }

      const file = data.get('photo');
      const image =
        file instanceof File && file.size > 0
          ? await uploadImage(file)
          : item?.image ?? DEFAULT_ARTICLE.image;

      const payload = {
        name: formText(data, 'name'),
        category: formText(data, 'category'),
        description: formText(data, 'description'),
        question,
        answer,
        image,
        published: data.get('published') === 'on',
        rev: item?.rev
      };

      await apiRequest(
        item ? `/api/admin/articles/${encodeURIComponent(item.id)}` : '/api/admin/articles',
        item ? 'PUT' : 'POST',
        payload
      );
      return item ? 'Perubahan tersimpan.' : 'Artikel ditambahkan.';
    });
  }

  return (
    <EditorDialog
      eyebrow="Artikel"
      title={item ? 'Edit artikel' : 'Tambah artikel'}
      error={error}
      saving={saving}
      saveLabel="Simpan"
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <fieldset className="group">
        <legend>Detail artikel</legend>
        <div className="grid">
          <TextField
            label="Judul artikel"
            name="name"
            required
            maxLength={100}
            defaultValue={item?.name ?? ''}
          />
          <SelectField
            label="Kategori"
            name="category"
            defaultValue={item?.category ?? DEFAULT_ARTICLE.category}
          >
            {ARTICLE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </SelectField>
          <TextAreaField
            label="Isi artikel"
            name="description"
            required
            rows={8}
            maxLength={15_000}
            defaultValue={item?.description ?? ''}
          />
        </div>
      </fieldset>

      <fieldset className="group">
        <legend>Foto</legend>
        <div className="grid">
          <PhotoField
            name="photo"
            label="Foto artikel"
            currentImage={item?.image ?? DEFAULT_ARTICLE.image}
          />
        </div>
      </fieldset>

      <fieldset className="group">
        <legend>
          Tanya jawab beranda <span className="opt">opsional</span>
        </legend>
        <div className="grid">
          <TextField
            label="Pertanyaan"
            name="question"
            maxLength={140}
            defaultValue={item?.question ?? ''}
          />
          <TextAreaField
            label="Jawaban singkat"
            name="answer"
            maxLength={300}
            rows={3}
            defaultValue={item?.answer ?? ''}
          />
        </div>
        <p className="hint">
          Semua artikel yang tayang muncul bergantian di beranda. Jika kolom ini kosong,
          beranda menampilkan judul dan baris pertama artikel.
        </p>
      </fieldset>

      <fieldset className="group">
        <legend>Publikasi</legend>
        <CheckField
          label="Tampilkan di toko"
          name="published"
          defaultChecked={item?.published ?? DEFAULT_ARTICLE.published}
        />
      </fieldset>
    </EditorDialog>
  );
}
