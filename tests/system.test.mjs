import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
const program=fileURLToPath(new URL('../src/core.mjs',import.meta.url))

test('CORE reproduces the publication and validation outcomes shown in its own diagram',async t=>{
  const cwd=fs.mkdtempSync(join(tmpdir(),'core-publication-'))
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
  for (const entry of ['SPEC.md','ARCHITECTURE.md','agent','engine']) {
    fs.cpSync(new URL('../'+entry,import.meta.url),join(cwd,entry),{recursive:true})
  }
  const view=()=>promisify(execFile)(process.execPath,[program,'view','--json'],{cwd})
  const page=join(cwd,'.core/index.html')
  const read=()=>fs.readFileSync(page,'utf8')
  await view()
  const first=read()
  fs.utimesSync(page,1000,1000)
  await view()
  assert.equal(fs.statSync(page).mtimeMs,1000000)
  const root=join(cwd,'SPEC.md')
  fs.writeFileSync(root,fs.readFileSync(root,'utf8').replace(/question: .+/,'question: Can I refresh this view?'))
  await view()
  const updated=read()
  assert.notEqual(updated,first)
  assert.match(updated,/Can I refresh this view/)
  const spec=join(cwd,'engine/graph/diagram/SPEC.md')
  const saved=fs.readFileSync(spec,'utf8')
  for (const [changed,error] of [
    [saved.replace('depends_on: []','depends_on: [missing]'),/missing dependency missing/],
    [saved.replace('needs: match','another: match'),/missing inputs connection for needs/],
    [saved.replace('[needs, match, reject, error]','[match, needs, reject, error]'),/impossible scenario path/]
  ]) {
    fs.writeFileSync(spec,changed)
    await assert.rejects(view(),{code:2,stdout:error})
    assert.equal(read(),updated)
  }
  fs.writeFileSync(spec,saved)
  fs.appendFileSync(page,'manual correction')
  await assert.rejects(view(),{code:4})
  assert.equal(read(),updated+'manual correction')
})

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

test('desktop launchers receive one argument, including paths with spaces and punctuation',async()=>{
  const {launchPage}=await import('../src/publish.mjs')
  const file='/tmp/a b & c/#demo/index.html'
  const calls=[]
  const run=async (command,args)=>{
    calls.push([command,args])
    if (command==='wslview') throw Error('missing')
    return {stdout:'C:\\demo folder\\index.html\n'}
  }
  await launchPage(file,'linux',false,run)
  await launchPage(file,'darwin',false,run)
  await launchPage(file,'linux',true,run)
  await launchPage(file,'win32',false,run)
  await assert.rejects(launchPage(file,'linux',true,async command=>{
    if (command==='wslpath') return {stdout:'C:\\demo folder\\index.html\n'}
    throw Error('no desktop')
  }),{windowsPath:'C:\\demo folder\\index.html'})
  assert.deepEqual(calls,[
    ['xdg-open',['file:///tmp/a%20b%20&%20c/%23demo/index.html']],['open',[file]],
    ['wslview',[file]],['wslpath',['-w',file]],['explorer.exe',['C:\\demo folder\\index.html']],['explorer.exe',[file]]
  ])
})

test('open launches only after successful publication and preserves the URL without a browser',async t=>{
  const cwd=fs.mkdtempSync(join(tmpdir(),'core open '))
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
  const file=name=>join(cwd,name)
  const env={...process.env,PATH:cwd}
  fs.symlinkSync((await promisify(execFile)('which',['git'])).stdout.trim(),file('git'))
  for (const name of ['wslview','xdg-open','open','explorer.exe']) {
    fs.writeFileSync(file(name),'#!/bin/sh\ntest -s .core/index.html || exit 1\necho "$1" >> attempts\nexit "${STUB_STATUS:-0}"\n',{mode:0o755})
  }
  const run=async(...args)=>JSON.parse((await promisify(execFile)(process.execPath,[program,...args,'--json'],{cwd,env})).stdout).data
  const spec='---\nid: service\nkind: system\nparent: null\ncontract: {purpose: Demo}\n---\n# Demo'
  fs.writeFileSync(file('SPEC.md'),spec)
  await run('view')
  assert(!fs.existsSync(file('attempts')))
  assert.equal((await run('open')).openRequested,true)
  const log=()=>fs.readFileSync(file('attempts'),'utf8')
  const original=log()
  fs.writeFileSync(file('SPEC.md'),spec.replace('kind: system','kind: invalid'))
  await assert.rejects(run('view','--open'),{code:2})
  assert.equal(log(),original)
  fs.writeFileSync(file('SPEC.md'),spec)
  env.STUB_STATUS='1'
  const fallback=await run('view','--open')
  assert.equal(fallback.openRequested,false)
  assert.match(fallback.url,/index.html$/)
})
