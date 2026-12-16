import 'server-only';

import {
  assertLoginAllowed,
  clearLoginAttempts,
  recordLoginFailure,
  startSession,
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

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);

    const client = clientIp(request);
    assertLoginAllowed(client);

    const body = await readJson(request, REQUEST_LIMITS.json);
    if (typeof body.key !== 'string' || !verifyAdminKey(body.key)) {
      recordLoginFailure(client);
      fail(401, 'Kunci admin belum sesuai.');
    }

    clearLoginAttempts(client);
    await startSession();
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
