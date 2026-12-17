import 'server-only';

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { PUBLIC_DIR, UPLOADS_DIR } from '../env';
import { fail, isRecord } from '../http';
import { CAROUSEL_INTERVALS, defaultPhoneCarousel } from './phone-carousel';
import {
  isArticleCategory,
  isOrderStatus,
  isProductCategory,
  type Article,
  type ArticleCategory,
  type ContentItem,
  type ContentKind,
  type HomeContent,
  type OrderSettings,
  type PhoneCarouselSettings,
  type PhoneSlideSettings,
  type Product,
  type ProductCategory
} from './types';

function textField(value: unknown, max: number, message: string, required = true): string {
  if (typeof value !== 'string' || value.trim().length > max || (required && !value.trim())) {
    fail(400, message);
  }
  return value.trim();
}

function phoneSlide(value: unknown): PhoneSlideSettings {
  if (!isRecord(value)) fail(400, 'Periksa slide ponsel.');
  const { destination } = value;
  if (destination !== 'Semua' && !isProductCategory(destination)) fail(400, 'Pilih tujuan tombol.');
  return {
    title: textField(value.title, 90, 'Periksa judul untuk ponsel.', false),
    caption: textField(value.caption, 100, 'Periksa keterangan untuk ponsel.', false),
    buttonLabel: textField(value.buttonLabel, 32, 'Isi teks tombol (maksimal 32 karakter).'),
    destination
  };
}

function phoneCarousel(value: unknown): PhoneCarouselSettings {
  if (!isRecord(value) || typeof value.autoplay !== 'boolean') fail(400, 'Periksa pengaturan carousel.');
  const { intervalSeconds } = value;
  if (typeof intervalSeconds !== 'number' || !CAROUSEL_INTERVALS.some((seconds) => seconds === intervalSeconds)) {
    fail(400, 'Pilih jeda antar-slide yang tersedia.');
  }
  return {
    autoplay: value.autoplay,
    intervalSeconds,
    bread: phoneSlide(value.bread),
    cookies: phoneSlide(value.cookies)
  };
}

function imageField(value: unknown, key: string): string {
  const image = textField(value, 150, `Periksa isian ${key}.`);
  if (!/^\/(images|uploads)\/[a-z0-9_-]+\.(jpg|png|webp)$/i.test(image)) {
    fail(400, 'Pilih gambar produk yang valid.');
  }
  const file = image.startsWith('/uploads/')
    ? join(UPLOADS_DIR, image.slice('/uploads/'.length))
    : join(PUBLIC_DIR, image.slice(1));
  if (!existsSync(file)) fail(400, 'Gambar belum tersedia.');
  return image;
}

/** Accepts an ISO date or an empty value, and rejects impossible dates. */
function dateField(value: unknown, message: string): string {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail(400, message);
  const time = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) {
    fail(400, message);
  }
  return value;
}

/**
 * Validates and normalises a content payload from the admin API.
 * `previous` keeps optional fields stable when an older client omits them.
 */
export function parseContent(
  kind: ContentKind,
  raw: Record<string, unknown>,
  id: string,
  previous: ContentItem | null
): ContentItem {
  if (kind === 'order') {
    const before = (previous as OrderSettings | null) ?? null;
    const status = raw.status ?? before?.status;
    if (!isOrderStatus(status)) fail(400, 'Pilih status order yang tersedia.');

    const opensAt = raw.opensAt === undefined ? before?.opensAt ?? '' : dateField(raw.opensAt, 'Periksa tanggal buka.');
    const closesAt = raw.closesAt === undefined ? before?.closesAt ?? '' : dateField(raw.closesAt, 'Periksa tanggal tutup.');
    if (opensAt && closesAt && opensAt > closesAt) {
      fail(400, 'Tanggal tutup harus setelah tanggal buka.');
    }

    const slots = raw.slots === undefined ? before?.slots ?? null : raw.slots;
    if (
      slots !== null &&
      (!Number.isSafeInteger(slots) || (slots as number) < 0 || (slots as number) > 5000)
    ) {
      fail(400, 'Sisa slot harus angka bulat 0 sampai 5000, atau dikosongkan.');
    }

    return {
      status,
      batchName:
        raw.batchName === undefined
          ? before?.batchName ?? ''
          : textField(raw.batchName, 60, 'Periksa nama batch.', false),
      opensAt,
      closesAt,
      slots: slots as number | null,
      note:
        raw.note === undefined
          ? before?.note ?? ''
          : textField(raw.note, 160, 'Periksa catatan status order.', false)
    } satisfies OrderSettings;
  }

  const image = imageField(raw.image, 'image');

  if (kind === 'home') {
    const before = (previous as HomeContent | null) ?? null;
    const instagram = textField(raw.instagram, 30, 'Periksa isian instagram.');
    if (!/^[a-z0-9._]+$/i.test(instagram)) {
      fail(400, 'Periksa nama akun Instagram.');
    }

    return {
      phoneCarousel: raw.phoneCarousel === undefined
        ? before?.phoneCarousel ?? defaultPhoneCarousel
        : phoneCarousel(raw.phoneCarousel),
      title: textField(raw.title, 90, 'Periksa isian title.'),
      description: textField(raw.description, 400, 'Periksa isian description.'),
      image,
      instagram,
      breadTitle:
        raw.breadTitle === undefined
          ? before?.breadTitle ?? fail(400, 'Periksa isian breadTitle.')
          : textField(raw.breadTitle, 90, 'Periksa isian breadTitle.'),
      breadDescription:
        raw.breadDescription === undefined
          ? before?.breadDescription ?? fail(400, 'Periksa isian breadDescription.')
          : textField(raw.breadDescription, 400, 'Periksa isian breadDescription.'),
      breadImage:
        raw.breadImage === undefined
          ? before?.breadImage ?? fail(400, 'Periksa isian breadImage.')
          : imageField(raw.breadImage, 'breadImage')
    } satisfies HomeContent;
  }

  if (typeof raw.published !== 'boolean') {
    fail(400, 'Kategori atau status tidak valid.');
  }

  const category = textField(raw.category, 25, 'Periksa isian category.');
  const base = {
    id,
    name: textField(raw.name, 100, 'Periksa isian name.'),
    description: textField(
      raw.description,
      kind === 'products' ? 1000 : 15_000,
      'Periksa isian description.'
    ),
    image,
    published: raw.published
  };

  if (kind === 'products') {
    if (!isProductCategory(category)) fail(400, 'Kategori atau status tidak valid.');
    if (
      raw.price !== null &&
      (!Number.isSafeInteger(raw.price) ||
        (raw.price as number) < 0 ||
        (raw.price as number) > 999_999_999)
    ) {
      fail(400, 'Harga harus berupa rupiah bulat positif atau nol.');
    }

    return {
      ...base,
      category: category as ProductCategory,
      price: raw.price as number | null,
      unit: textField(raw.unit, 40, 'Periksa isian unit.', false)
    } satisfies Product;
  }

  if (!isArticleCategory(category)) {
    fail(400, 'Kategori atau status tidak valid.');
  }

  const before = (previous as Article | null) ?? null;
  const question =
    raw.question === undefined
      ? before?.question || ''
      : textField(raw.question, 140, 'Periksa isian question.', false);
  const answer =
    raw.answer === undefined
      ? before?.answer || ''
      : textField(raw.answer, 300, 'Periksa isian answer.', false);

  if (Boolean(question) !== Boolean(answer)) {
    fail(400, 'Isi pertanyaan dan jawaban sekaligus atau kosongkan keduanya.');
  }

  return {
    ...base,
    category: category as ArticleCategory,
    question,
    answer
  } satisfies Article;
}
