import test from 'node:test'
import assert from 'node:assert/strict'
import { processor } from '../src/fill-processor.ts'
import { setup, A, B } from './helpers.ts'

for (const mode of ['control','durable'] as const) {
  test(mode + ' distinguishes replays from equal-size fills', t => {
    const {db, totals} = setup(t)
    const receive = processor(db, mode)
    receive(A)
    receive(A)
    assert.deepEqual(totals(), [1,4])
    receive({...B, quantity:4})
    assert.deepEqual(totals(), [2,8])
  })
}
test('reject bad inputs and surface changed payloads', t => {
  const {db, totals} = setup(t)
  const receive = processor(db)
  for (const bad of [{execution:''},{order:null},{account:' '},{quantity:1.1},{quantity:0}])
    assert.throws(() => receive({...A, ...bad}))
  assert.deepEqual(totals(), [0,0])
  receive(A)
  assert.throws(() => receive({...A, quantity:9}), /conflicting/)
  receive({...A, account:'two'})
  assert.deepEqual(totals(), [2,8])
})
