export class ClientApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ClientApiError';
    this.status = status;
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

const OFFLINE_MESSAGE = 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.';

async function request(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    // Browsers throw a generic "Failed to fetch"; the UI speaks Indonesian.
    throw new ClientApiError(0, OFFLINE_MESSAGE);
  }
}

export async function apiRequest<T>(
  url: string,
  method: Method = 'GET',
  body?: unknown
): Promise<T> {
  const response = await request(url, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new ClientApiError(response.status, data.error || 'Permintaan gagal.');
  }
  return data as T;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export async function uploadImage(file: File): Promise<string> {
  if (file.size > MAX_UPLOAD_BYTES) throw new ClientApiError(413, 'Foto melebihi 5 MB.');

  const response = await request('/api/upload', { method: 'POST', body: file });
  const data = (await response.json().catch(() => ({}))) as { image?: string; error?: string };
  if (!response.ok || !data.image) {
    throw new ClientApiError(response.status, data.error || 'Foto gagal diunggah.');
  }
  return data.image;
}
