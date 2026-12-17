import 'server-only';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { refreshCatalogContent } from './content/refresh-catalog';
import { articles as seedArticles, home as seedHome, order as seedOrder, products as seedProducts } from './content/seed';
import { DATABASE_FILE, UPLOADS_DIR } from './env';
import { recipeSeeds } from './recipes/seed';

/**
 * One SQLite connection per server process. The connection is created lazily
 * so `next build` never touches the database file.
 */
let connection: DatabaseSync | null = null;

const SCHEMA_VERSION = 4;

export function getDb(): DatabaseSync {
  if (connection) return connection;

  mkdirSync(UPLOADS_DIR, { recursive: true });
  mkdirSync(dirname(DATABASE_FILE), { recursive: true });

  const db = new DatabaseSync(DATABASE_FILE);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS entry (
      kind TEXT NOT NULL,
      id TEXT NOT NULL,
      payload TEXT NOT NULL,
      rev INTEGER NOT NULL DEFAULT 1,
      PRIMARY KEY (kind, id)
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS session (
      id TEXT PRIMARY KEY,
      expires INTEGER NOT NULL
    );
  `);

  seedFirstRun(db);
  migrate(db);
  // A row is required before the admin can PUT the status; the insert is
  // idempotent, so it also repairs databases that reached the schema version
  // before this entry existed.
  seedOrderEntry(db);
  db.prepare('DELETE FROM session WHERE expires <= ?').run(Date.now());

  connection = db;
  return db;
}

type EntryRow = { id: string; payload: string; rev: number };

function seedFirstRun(db: DatabaseSync) {
  const existing = db
    .prepare("SELECT id FROM entry WHERE kind = 'home' AND id = 'home'")
    .get();
  if (existing) return;

  db.exec('BEGIN IMMEDIATE');
  try {
    const insert = db.prepare('INSERT INTO entry(kind, id, payload) VALUES(?, ?, ?)');
    insert.run('home', 'home', JSON.stringify(seedHome));
    for (const product of seedProducts) {
      insert.run('products', product.id, JSON.stringify(product));
    }
    for (const article of seedArticles) {
      insert.run('articles', article.id, JSON.stringify(article));
    }
    seedOrderEntry(db);
    seedRecipeEntries(db);
    setMeta(db, 'schema_version', String(SCHEMA_VERSION));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function getMeta(db: DatabaseSync, key: string): string | null {
  const row = db.prepare('SELECT value FROM app_meta WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  return row?.value ?? null;
}

function setMeta(db: DatabaseSync, key: string, value: string) {
  db.prepare(
    'INSERT INTO app_meta(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  ).run(key, value);
}

/**
 * Adds the order-status row once. Existing rows keep the owner's settings.
 */
function seedOrderEntry(db: DatabaseSync) {
  db.prepare(
    "INSERT INTO entry(kind, id, payload, rev) VALUES('order', 'order', ?, 1) ON CONFLICT(kind, id) DO NOTHING"
  ).run(JSON.stringify(seedOrder));
}

/**
 * Inserts the built-in recipes when both their id and name are missing.
 * Safe to call on every migration: owner edits are never overwritten and
 * databases that already hold a recipe with the same name are left alone.
 */
function seedRecipeEntries(db: DatabaseSync) {
  const existing = db
    .prepare("SELECT payload FROM entry WHERE kind = 'recipes'")
    .all() as Array<{ payload: string }>;
  const names = new Set<string>();
  for (const row of existing) {
    try {
      const payload = JSON.parse(row.payload) as { name?: unknown };
      if (typeof payload.name === 'string') names.add(payload.name);
    } catch {
      // Ignore malformed rows; validation elsewhere reports them.
    }
  }

  const insert = db.prepare(
    "INSERT INTO entry(kind, id, payload, rev) VALUES('recipes', ?, ?, 1) ON CONFLICT(kind, id) DO NOTHING"
  );
  for (const recipe of recipeSeeds) {
    if (names.has(recipe.name)) continue;
    insert.run(recipe.id, JSON.stringify(recipe));
  }
}

/**
 * Versioned, idempotent upgrades for databases created by older releases.
 * The first release stored only the cookie slide on the home content; this
 * migration adds the bread slide and the optional home Q&A fields without
 * overwriting copy the owner has already edited.
 */
function migrate(db: DatabaseSync) {
  const current = Number(getMeta(db, 'schema_version') ?? 0);
  if (current >= SCHEMA_VERSION) return;

  db.exec('BEGIN IMMEDIATE');
  try {
    if (current < 1) {
      const homeRow = db
        .prepare("SELECT id, payload, rev FROM entry WHERE kind = 'home' AND id = 'home'")
        .get() as EntryRow | undefined;
      const settings = homeRow ? JSON.parse(homeRow.payload) : {};

      if (!Object.hasOwn(settings, 'breadTitle')) {
        if (settings.title === 'Kue kecil,\nsenyum besar.') settings.title = seedHome.title;
        if (
          settings.description ===
          'Dari nastar isi nanas sampai salt bread yang gurih, pilih teman ngemilmu dari dapur EasyBites.'
        ) {
          settings.description = seedHome.description;
        }
        Object.assign(settings, {
          breadTitle: seedHome.breadTitle,
          breadDescription: seedHome.breadDescription,
          breadImage: seedHome.breadImage
        });
        db.prepare(
          "UPDATE entry SET payload = ?, rev = rev + 1 WHERE kind = 'home' AND id = 'home'"
        ).run(JSON.stringify(settings));
      }

      const seedTip = seedArticles.find((item) => item.id === 'simpan-kue');
      const tipRow = db
        .prepare("SELECT id, payload, rev FROM entry WHERE kind = 'articles' AND id = 'simpan-kue'")
        .get() as EntryRow | undefined;
      if (seedTip && tipRow) {
        const article = JSON.parse(tipRow.payload);
        if (
          !Object.hasOwn(article, 'question') &&
          article.description === seedTip.description &&
          article.category === 'Tips'
        ) {
          Object.assign(article, { question: seedTip.question, answer: seedTip.answer });
          db.prepare(
            "UPDATE entry SET payload = ?, rev = rev + 1 WHERE kind = 'articles' AND id = 'simpan-kue'"
          ).run(JSON.stringify(article));
        }
      }
    }

    if (current < 2) refreshCatalogContent(db);
    if (current < 3) seedRecipeEntries(db);
    if (current < 4) seedOrderEntry(db);
    setMeta(db, 'schema_version', String(SCHEMA_VERSION));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
