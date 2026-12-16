import 'server-only';

import { randomUUID } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { requireAdmin } from '@/lib/auth';
import { REQUEST_LIMITS, UPLOADS_DIR } from '@/lib/env';
import {
  assertSameOrigin,
  errorResponse,
  fail,
  json,
  readBody
} from '@/lib/http';

export const dynamic = 'force-dynamic';

const JPEG = Buffer.from([0xff, 0xd8, 0xff]);
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');

/** Magic-byte detection keeps the accepted types explicit without a mime parser. */
function extensionOf(bytes: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (bytes.subarray(0, 3).equals(JPEG)) return 'jpg';
  if (bytes.subarray(0, 8).equals(PNG)) return 'png';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
    return 'webp';
  }
  return null;
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdmin();

    const bytes = await readBody(request, REQUEST_LIMITS.upload);
    const extension = extensionOf(bytes);
    if (!extension) fail(400, 'Gunakan gambar JPG, PNG, atau WebP.');

    const filename = `${randomUUID()}.${extension}`;
    writeFileSync(join(UPLOADS_DIR, filename), bytes, { flag: 'wx' });
    return json({ image: `/uploads/${filename}` }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
