import { DatabaseSync } from 'node:sqlite'

export function openStore(path: string) {
  const db = new DatabaseSync(path)
  db.exec(`PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS intents (
      id INTEGER PRIMARY KEY, identity TEXT UNIQUE, quantity INTEGER NOT NULL,
      sellLevel INTEGER NOT NULL, state TEXT DEFAULT 'pending'
    ) STRICT`)
  return db
}

export function record(db: DatabaseSync, key: string | null, quantity: number, level: number) {
  db.prepare(`INSERT INTO intents(identity, quantity, sellLevel) VALUES (?, ?, ?)
    ON CONFLICT(identity) DO NOTHING`).run(key, quantity, level)
  if (key !== null && !db.prepare(
    'SELECT id FROM intents WHERE identity=? AND quantity=? AND sellLevel=?'
  ).get(key, quantity, level)) throw Error('conflicting replay')
}
