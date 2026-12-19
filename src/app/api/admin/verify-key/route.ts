import 'server-only';

import {
  assertLoginAllowed,
  clearLoginAttempts,
  recordLoginFailure,
  requireAdmin,
  verifyAdminKey
} from '@/lib/auth';
import { REQUEST_LIMITS } from '@/lib/env';
import {
  assertSameOrigin,
  clientIp,
  errorResponse,
  fail,
  json,
  readJson
} from '@/lib/http';

export const dynamic = 'force-dynamic';

/** Re-authenticates the signed-in admin before sensitive actions like editing a recipe. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdmin();

    const client = clientIp(request);
    assertLoginAllowed(client);

    const body = await readJson(request, REQUEST_LIMITS.json);
    if (typeof body.key !== 'string' || !verifyAdminKey(body.key)) {
      recordLoginFailure(client);
      fail(403, 'Kunci admin belum sesuai.');
    }

    clearLoginAttempts(client);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
