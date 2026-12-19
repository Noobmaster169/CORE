import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
const program=fileURLToPath(new URL('../src/core.mjs',import.meta.url))

test('scan preserves a corrected note, reports a changed source and protects an edited guide',async t=>{
  const cwd=fs.mkdtempSync(join(tmpdir(),'core-system-'))
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
  const run=(...args)=>promisify(execFile)(process.execPath,[program,...args],{cwd})
  const guide=join(cwd,'.core/README.md')
  const note=join(cwd,'.core/notes/overview.md')
  const source=join(cwd,'src/core.mjs')
  const read=file=>fs.readFileSync(file,'utf8')
  fs.mkdirSync(join(cwd,'src'))
  fs.copyFileSync(program,source)
  await run('analyze')
  assert.equal(fs.existsSync(note),false)
  fs.mkdirSync(join(cwd,'.core/notes'))
  fs.writeFileSync(note,'# Scan outputs\nA scan saves a guide.\n## Evidence\n- `src/core.mjs` generated\n')
  await run('review','overview','--apply')
  const correction=read(note).replace('a guide','a guide and preserves notes')
  fs.writeFileSync(note,correction)
  await run('analyze')
  assert.equal(read(note),correction)
  assert.match(read(guide),/notes\/overview.md/)
  await run('review','overview','--apply')
  fs.appendFileSync(source,'\n// comment only\n')
  const status=JSON.parse((await run('status','--json')).stdout)
  assert.equal(status.data.notes[0].state,'stale')
  assert.deepEqual(status.data.notes[0].changes,['src/core.mjs'])
  fs.appendFileSync(guide,'My correction')
  await assert.rejects(run('analyze'),{code:4})
  assert.ok(read(guide).endsWith('My correction'))
  assert.equal(read(note),correction)
})
