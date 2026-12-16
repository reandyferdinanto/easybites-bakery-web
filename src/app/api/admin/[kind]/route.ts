import 'server-only';

import { randomUUID } from 'node:crypto';

import { requireAdmin } from '@/lib/auth';
import { parseContent } from '@/lib/content/validation';
import { insertEntry } from '@/lib/entries';
import { listRecipes } from '@/lib/recipes/queries';
import { parseRecipe } from '@/lib/recipes/validation';
import {
  assertSameOrigin,
  errorResponse,
  fail,
  isRecord,
  json,
  readJson
} from '@/lib/http';
import { REQUEST_LIMITS } from '@/lib/env';

export const dynamic = 'force-dynamic';

const CREATE_KINDS = ['products', 'articles', 'recipes'] as const;

type Params = { params: Promise<{ kind: string }> };

/**
 * GET /api/admin/recipes keeps the legacy endpoint used by scripts.
 * POST /api/admin/{kind} creates a product, article or recipe.
 */
export async function GET(_request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { kind } = await params;
    if (kind !== 'recipes') fail(405, 'Metode tidak didukung.');
    return json(listRecipes());
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    assertSameOrigin(request);
    await requireAdmin();

    const { kind } = await params;
    if (!(CREATE_KINDS as readonly string[]).includes(kind)) {
      fail(405, 'Metode tidak didukung.');
    }

    const body = await readJson(request, REQUEST_LIMITS.json);
    if (!isRecord(body)) fail(400, 'Isian tidak valid.');

    const id = randomUUID();
    const item =
      kind === 'recipes'
        ? parseRecipe(body, id)
        : parseContent(kind as 'products' | 'articles', body, id, null);

    insertEntry(kind, id, item);
    return json({ id }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
