import 'server-only';

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { UPLOADS_DIR } from '@/lib/env';
import { errorResponse, fail } from '@/lib/http';

export const dynamic = 'force-dynamic';

const MIME = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp'
} as const;

type Params = { params: Promise<{ name: string }> };

/** Serves owner-uploaded photos, which live outside /public on the data volume. */
export async function GET(_request: Request, { params }: Params) {
  try {
    const { name } = await params;
    const match = /^([a-z0-9-]+)\.(jpg|png|webp)$/i.exec(name);
    if (!match) fail(404, 'Halaman tidak ditemukan.');

    const bytes = await readFile(join(UPLOADS_DIR, name)).catch(() => null);
    if (!bytes) fail(404, 'Halaman tidak ditemukan.');

    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        'Content-Type': MIME[match[2].toLowerCase() as keyof typeof MIME],
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff'
      }
    });
  } catch (error) {
    return errorResponse(error);
  }
}
