import type { DatabaseSync } from 'node:sqlite'
import type { fakeVenue } from './fake-venue.ts'

export function sendNext(db: DatabaseSync, venue: ReturnType<typeof fakeVenue>,
                         fault?: 'stopBeforeSend' | 'loseReply') {
  // A stopped worker leaves a visible unknown. Never retry it automatically.
  const row = db.prepare(`UPDATE intents SET state='unknown' WHERE id=(
    SELECT id FROM intents WHERE state='pending' ORDER BY id LIMIT 1
  ) RETURNING id, quantity, sellLevel`).get()
  if (!row || fault === 'stopBeforeSend') return
  const {id, quantity, sellLevel} = row as Record<string, number>
  venue.submit(id, quantity, sellLevel, fault === 'loseReply')
  db.prepare("UPDATE intents SET state='accepted' WHERE id=?").run(id)
}
