import 'server-only';

import { requireAdmin } from '@/lib/auth';
import { getAdminSnapshot } from '@/lib/content/queries';
import { errorResponse, json } from '@/lib/http';

export const dynamic = 'force-dynamic';

/** Full admin snapshot: drafts included, with revisions for optimistic locking. */
export async function GET() {
  try {
    await requireAdmin();
    return json(getAdminSnapshot());
  } catch (error) {
    return errorResponse(error);
  }
}
