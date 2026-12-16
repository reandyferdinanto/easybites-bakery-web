import 'server-only';

import { getDb } from './db';

export type EntryRecord = {
  kind: string;
  id: string;
  payload: string;
  rev: number;
};

/** Small data-access layer shared by content and recipes. */

export function listEntries(kind: string): EntryRecord[] {
  return getDb()
    .prepare('SELECT kind, id, payload, rev FROM entry WHERE kind = ? ORDER BY rowid')
    .all(kind) as EntryRecord[];
}

export function findEntry(kind: string, id: string): EntryRecord | undefined {
  return getDb()
    .prepare('SELECT kind, id, payload, rev FROM entry WHERE kind = ? AND id = ?')
    .get(kind, id) as EntryRecord | undefined;
}

export function insertEntry(kind: string, id: string, payload: unknown) {
  getDb()
    .prepare('INSERT INTO entry(kind, id, payload) VALUES(?, ?, ?)')
    .run(kind, id, JSON.stringify(payload));
}

/** Returns false when the revision no longer matches (optimistic locking). */
export function updateEntry(kind: string, id: string, payload: unknown, rev: number): boolean {
  const result = getDb()
    .prepare('UPDATE entry SET payload = ?, rev = rev + 1 WHERE kind = ? AND id = ? AND rev = ?')
    .run(JSON.stringify(payload), kind, id, rev);
  return Number(result.changes) > 0;
}

/** Returns false when the revision no longer matches. */
export function removeEntry(kind: string, id: string, rev: number): boolean {
  const result = getDb()
    .prepare('DELETE FROM entry WHERE kind = ? AND id = ? AND rev = ?')
    .run(kind, id, rev);
  return Number(result.changes) > 0;
}
