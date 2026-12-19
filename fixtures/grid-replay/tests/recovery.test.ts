import test from 'node:test'
import assert from 'node:assert/strict'
import { processor } from '../src/fill-processor.ts'
import { sendNext } from '../src/executor.ts'
import { fakeVenue } from '../src/fake-venue.ts'
import { openStore } from '../src/store.ts'
import { setup, A } from './helpers.ts'

for (const fault of [undefined, 'loseReply', 'stopBeforeSend'] as const) {
  test(fault ?? 'pending work survives closing producer connection', t => {
    const {db, path} = setup(t)
    const producer = openStore(path)
    processor(producer)(A)
    producer.close()
    const venue = fakeVenue(path + '.ledger')
    t.after(() => venue.ledger.close())
    const attempt = () => sendNext(db, venue, fault)
    if (fault === 'loseReply') assert.throws(attempt, /reply lost/)
    else attempt()
    processor(db)(A)
    sendNext(db, venue)
    assert.equal(db.prepare('SELECT state FROM intents').get()?.state, fault ? 'unknown' : 'accepted')
    const sells = venue.ledger.prepare('SELECT quantity, level FROM sells').all()
    assert.deepEqual(sells.map(row => Object.values(row)), fault === 'stopBeforeSend' ? [] : [[4,3]])
  })
}
