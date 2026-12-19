import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { setup } from './helpers.ts'

async function deliver(path: string, mode: string, batch = 'one') {
  const worker = fileURLToPath(new URL('./worker.ts', import.meta.url))
  const child = spawn(process.execPath, [worker, path, mode, batch], {stdio:'inherit'})
  assert.equal((await once(child, 'exit'))[0], 0)
}
for (const mode of ['control','durable']) {
  test(mode + ' replay after process exit', async t => {
    const {path, totals} = setup(t)
    await deliver(path, mode, 'both')
    assert.deepEqual(totals(), [2,10])
    await deliver(path, mode)
    t.diagnostic('rows, units = ' + totals())
    assert.deepEqual(totals(), mode === 'control' ? [3,14] : [2,10])
  })
}
test('two concurrent producers', async t => {
  const {path, totals} = setup(t)
  await Promise.all([deliver(path,'durable'), deliver(path,'durable')])
  assert.deepEqual(totals(), [1,4])
})
