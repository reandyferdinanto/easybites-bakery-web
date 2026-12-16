import 'server-only';

import { NextResponse } from 'next/server';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function fail(status: number, message: string): never {
  throw new ApiError(status, message);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** JSON response with the same no-store policy the old server used. */
export function json(body: unknown, status = 200): NextResponse {
  const response = NextResponse.json(body, { status });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export function errorResponse(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return json({ error: error.message }, error.status);
  }
  console.error(error);
  return json({ error: 'Terjadi gangguan saat memuat toko.' }, 500);
}

export async function readBody(request: Request, limit: number): Promise<Buffer> {
  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > limit) {
    fail(413, 'Berkas terlalu besar.');
  }

  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length > limit) fail(413, 'Berkas terlalu besar.');
  return bytes;
}

export async function readJson(request: Request, limit: number): Promise<Record<string, unknown>> {
  const bytes = await readBody(request, limit);
  try {
    const value: unknown = JSON.parse(bytes.toString('utf8'));
    if (isRecord(value)) return value;
  } catch {
    // Fall through to the shared validation message.
  }
  fail(400, 'Isian tidak valid.');
}

/**
 * CSRF guard for mutating API calls: the Origin header must match the Host.
 * SameSite=Strict cookies are the second layer.
 */
export function assertSameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  try {
    if (!origin || !host || new URL(origin).host !== host) {
      fail(403, 'Muat ulang halaman untuk melanjutkan.');
    }
  } catch {
    fail(403, 'Muat ulang halaman untuk melanjutkan.');
  }
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || 'local';
}
