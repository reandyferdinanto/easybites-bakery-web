import 'server-only';

import { requireAdmin, requireAdminKey } from '@/lib/auth';
import { parseContent } from '@/lib/content/validation';
import type { ContentItem, ContentKind } from '@/lib/content/types';
import { findEntry, removeEntry, updateEntry } from '@/lib/entries';
import { parseRecipe } from '@/lib/recipes/validation';
import {
  assertSameOrigin,
  errorResponse,
  fail,
  json,
  readJson
} from '@/lib/http';
import { REQUEST_LIMITS } from '@/lib/env';

export const dynamic = 'force-dynamic';

const KINDS = ['products', 'articles', 'home', 'order', 'recipes'] as const;
const ID_PATTERN = /^[a-z0-9-]+$/i;

type Params = { params: Promise<{ kind: string; id: string }> };

function revisionOf(body: Record<string, unknown>): number {
  return Number.isSafeInteger(body.rev) ? (body.rev as number) : -1;
}

export async function PUT(request: Request, { params }: Params) {
  try {
    assertSameOrigin(request);
    await requireAdmin();

    const { kind, id } = await params;
    if (!(KINDS as readonly string[]).includes(kind) || !ID_PATTERN.test(id)) {
      fail(404, 'Konten tidak ditemukan.');
    }

    const existing = findEntry(kind, id);
    if (!existing) fail(404, 'Konten tidak ditemukan.');

    const body = await readJson(request, REQUEST_LIMITS.json);
    if (kind === 'recipes') requireAdminKey(body.key);
    const previous = JSON.parse(existing.payload) as ContentItem;

    const item =
      kind === 'recipes'
        ? parseRecipe(body, id)
        : parseContent(kind as ContentKind, body, id, previous);

    if (!updateEntry(kind, id, item, revisionOf(body))) {
      fail(409, 'Konten telah berubah. Tutup formulir dan muat ulang sebelum menyimpan.');
    }
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    assertSameOrigin(request);
    await requireAdmin();

    const { kind, id } = await params;
    if (
      kind === 'home' ||
      kind === 'order' ||
      !(KINDS as readonly string[]).includes(kind) ||
      !ID_PATTERN.test(id)
    ) {
      fail(405, 'Metode tidak didukung.');
    }
    if (!findEntry(kind, id)) fail(404, 'Konten tidak ditemukan.');

    const body = await readJson(request, REQUEST_LIMITS.json);
    if (kind === 'recipes') requireAdminKey(body.key);
    if (!removeEntry(kind, id, revisionOf(body))) {
      fail(409, 'Konten telah berubah. Tutup formulir dan muat ulang sebelum menyimpan.');
    }
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
