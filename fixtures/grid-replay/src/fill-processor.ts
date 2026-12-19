import type { DatabaseSync } from 'node:sqlite'
import { decode } from './listener.ts'
import { record } from './store.ts'

export function processor(db: DatabaseSync, mode: 'control' | 'durable' = 'durable') {
  const seen = new Set<string>()
  return (input: unknown) => {
    const f = decode(input)
    const key = JSON.stringify([f.venue, f.account, f.market, f.order, f.execution])
    if (mode === 'control') {
      if (seen.has(key)) return
      record(db, null, f.quantity, f.level + 1)
      seen.add(key)
    } else record(db, key, f.quantity, f.level + 1)
  }
}
