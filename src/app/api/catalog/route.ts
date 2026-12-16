import 'server-only';

import { getPublicSnapshot } from '@/lib/content/queries';
import { errorResponse, json } from '@/lib/http';

export const dynamic = 'force-dynamic';

/** Public storefront snapshot used by the home and catalogue pages. */
export async function GET() {
  try {
    return json(getPublicSnapshot());
  } catch (error) {
    return errorResponse(error);
  }
}
