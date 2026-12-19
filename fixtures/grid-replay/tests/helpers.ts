import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { TestContext } from 'node:test'
import { openStore } from '../src/store.ts'

export const A = {venue:'fake', account:'one', market:'pair', order:'O', execution:'A', quantity:4, level:2}
export const B = {...A, execution:'B', quantity:6}
export function setup(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'replay-'))
  const path = join(dir, 'local.sqlite')
  const db = openStore(path)
  t.after(() => {
    db.close()
    rmSync(dir, {recursive:true})
  })
  const totals = () => Object.values(db.prepare(
    'SELECT count(*), coalesce(sum(quantity),0) FROM intents'
  ).get()!)
  return {db, path, totals}
}
