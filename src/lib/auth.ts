import 'server-only';

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { cookies } from 'next/headers';

import { getDb } from './db';
import {
  ADMIN_KEY_FILE,
  SECURE_COOKIES,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS
} from './env';
import { fail } from './http';

const digest = (value: string) => createHash('sha256').update(value).digest();
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

let cachedAdminKeyHash: Buffer | null = null;

function adminKeyHash(): Buffer {
  if (cachedAdminKeyHash) return cachedAdminKeyHash;

  if (!process.env.EASYBITES_ADMIN_KEY && !existsSync(ADMIN_KEY_FILE)) {
    try {
      writeFileSync(ADMIN_KEY_FILE, randomBytes(24).toString('base64url'), {
        flag: 'wx',
        mode: 0o600
      });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
  }

  const key = process.env.EASYBITES_ADMIN_KEY || readFileSync(ADMIN_KEY_FILE, 'utf8').trim();
  cachedAdminKeyHash = digest(key);
  return cachedAdminKeyHash;
}

export function verifyAdminKey(input: string): boolean {
  return timingSafeEqual(digest(input), adminKeyHash());
}

/** Re-enter the admin key for sensitive recipe mutations; 403 keeps the session intact. */
export function requireAdminKey(input: unknown) {
  if (typeof input !== 'string' || !verifyAdminKey(input)) {
    fail(403, 'Kunci admin belum sesuai.');
  }
}

/** Reads the session cookie. Safe in Server Components. */
export async function isSignedIn(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return false;

  const row = getDb()
    .prepare('SELECT expires FROM session WHERE id = ?')
    .get(hashToken(token)) as { expires: number } | undefined;

  if (!row) return false;
  if (Number(row.expires) <= Date.now()) {
    getDb().prepare('DELETE FROM session WHERE id = ?').run(hashToken(token));
    return false;
  }
  return true;
}

/** Must run inside a Route Handler or Server Action. */
export async function startSession() {
  const token = randomBytes(32).toString('hex');
  const expires = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const db = getDb();

  db.prepare('DELETE FROM session WHERE expires <= ?').run(Date.now());
  db.prepare('INSERT INTO session(id, expires) VALUES(?, ?)').run(hashToken(token), expires);

  const jar = await cookies();
  jar.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: SECURE_COOKIES
  });
}

/** Must run inside a Route Handler or Server Action. */
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    getDb().prepare('DELETE FROM session WHERE id = ?').run(hashToken(token));
  }
  jar.delete(SESSION_COOKIE);
}

/** Route-handler guard for /api/admin/*. */
export async function requireAdmin() {
  if (!(await isSignedIn())) fail(401, 'Masuk untuk mengelola toko.');
}

const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attempts = new Map<string, { count: number; expires: number }>();

function pruneAttempts(now: number) {
  for (const [key, attempt] of attempts) {
    if (attempt.expires <= now) attempts.delete(key);
  }
}

export function assertLoginAllowed(clientKey: string) {
  const now = Date.now();
  pruneAttempts(now);
  const attempt = attempts.get(clientKey);
  if (attempt && attempt.count >= MAX_ATTEMPTS && attempt.expires > now) {
    fail(429, 'Terlalu banyak percobaan. Coba lagi dalam 10 menit.');
  }
}

export function recordLoginFailure(clientKey: string) {
  const now = Date.now();
  pruneAttempts(now);
  const previous = attempts.get(clientKey);
  attempts.set(clientKey, {
    count: (previous?.expires ?? 0) > now ? previous!.count + 1 : 1,
    expires: now + ATTEMPT_WINDOW_MS
  });
}

export function clearLoginAttempts(clientKey: string) {
  attempts.delete(clientKey);
}
