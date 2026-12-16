import 'server-only';

import { endSession } from '@/lib/auth';
import { assertSameOrigin, errorResponse, json } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await endSession();
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
