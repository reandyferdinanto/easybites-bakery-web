import 'server-only';
import { resolve } from 'node:path';

/**
 * All runtime paths are resolved once. EASYBITES_DATA keeps databases and
 * uploads outside the source tree so deployments can mount a volume there.
 */
export const DATA_DIR = resolve(/* turbopackIgnore: true */ process.env.EASYBITES_DATA || 'data');
export const DATABASE_FILE = resolve(DATA_DIR, 'shop.sqlite');
export const UPLOADS_DIR = resolve(DATA_DIR, 'uploads');
export const ADMIN_KEY_FILE = resolve(DATA_DIR, 'admin-key.txt');
export const PUBLIC_DIR = resolve('public');

export const SESSION_COOKIE = 'eb_session';
export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;
export const SECURE_COOKIES = process.env.EASYBITES_HTTPS === '1';

export const REQUEST_LIMITS = {
  json: 48_000,
  upload: 5 * 1024 * 1024
} as const;
