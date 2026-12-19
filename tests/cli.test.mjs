import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {tmpdir} from 'node:os'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
const exec=promisify(execFile)
const bin=fileURLToPath(new URL('../src/core.mjs',import.meta.url))
async function project(t) {
  const cwd=fs.mkdtempSync(path.join(tmpdir(),'CORE test '))
  t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
  await exec('git',['init','-q'],{cwd})
  const file=name=>path.join(cwd,name)
  const write=(name,value)=>{
    fs.mkdirSync(path.dirname(file(name)),{recursive:true})
    fs.writeFileSync(file(name),value)
  }
  const read=name=>fs.readFileSync(file(name),'utf8')
  const exists=name=>fs.existsSync(file(name))
  async function run(...args) {
    const result=await exec(process.execPath,[args[0]==='init'?bin:file('.core/core.mjs'),...args,'--json'],{cwd}).catch(e=>e)
    if (!result.stdout) throw Error(result.stderr||String(result))
    const parsed=JSON.parse(result.stdout)
    if(result.code) throw Object.assign(Error(parsed.data.error?.message ?? JSON.stringify(parsed.data.notes)),{code:result.code})
    return parsed.data
  }
  write('AGENTS.md','Existing rules\n')
  write('main.py','print("hi")')
  write('.gitignore','ignored.py\n')
  write('ignored.py','ignored')
  write('.env.local','sensitive')
  const note=(p='main.py')=>write('.core/notes/hello.md','# First greeting\nThe entry point prints hi.\n## Evidence\n- `'+p+'` entry\n')
  return {cwd,run,file,read,write,exists,note}
}
test('preview, preserve instructions, repeat installation, inventory exclusions',async t=>{
  const {run,read,exists}=await project(t)
  const preview=await run('init','--dry-run')
  assert(!exists('.core'))
  assert.equal(read('AGENTS.md'),'Existing rules\n')
  const applied=await run('init','--apply')
  assert.deepEqual(applied.files,preview.files)
  assert(!exists('.core/notes'))
  assert(read('AGENTS.md').startsWith('Existing rules\n'))
  assert(exists('.agents/skills/core/SKILL.md'))
  assert.equal((await run('init','--apply')).files.length,0)
  assert.equal((await run('status')).total,0)
  const map=await run('map')
  assert.deepEqual(map.paths.starts,['main.py'])
  assert(!JSON.stringify(map).includes('ignored.py'))
  assert(!JSON.stringify(map).includes('.env.local'))
})
test('new processes recover a topic, identify only changed references and surface deleted notes',async t=>{
  const {run,note,write,file,read}=await project(t)
  await run('init','--apply','--no-native')
  assert(read('AGENTS.md').includes('.core/skill/SKILL.md'))
  note()
  assert.equal((await run('context','hello')).state,'unreviewed')
  await run('review','hello')
  assert.equal((await run('status')).notes[0].state,'unreviewed')
  await run('review','hello','--apply')
  write('unrelated.py','changed')
  assert.equal((await run('diff')).notes.length,0)
  const saved=read('.core/notes/hello.md')
  write('main.py','print("bye")')
  assert.deepEqual((await run('diff')).notes[0].changes,['main.py'])
  const ctx=await run('context','hello')
  assert.equal(ctx.state,'stale')
  assert.equal(ctx.text,saved)
  fs.unlinkSync(file('main.py'))
  await assert.rejects(run('validate'),{code:1})
  await assert.rejects(run('review','hello','--apply'),{code:1})
  fs.unlinkSync(file('.core/notes/hello.md'))
  assert.equal((await run('diff')).notes[0].state,'incomplete')
  await assert.rejects(run('context','hello'),{code:3})
})
test('unsafe links, traversal, ignored evidence and malformed notes fail closed',async t=>{
  const {run,note,write,file}=await project(t)
  await run('init','--apply')
  fs.symlinkSync('main.py',file('link.py'))
  for(const bad of ['link.py','../main.py','/etc/passwd','.env.local','a/../b']) {
    note(bad)
    await assert.rejects(run('validate'),{code:2})
  }
  note('ignored.py')
  await assert.rejects(run('validate'),{code:1})
  write('.core/notes/hello.md','no evidence')
  await assert.rejects(run('validate'),{code:2})
})
test('setup never overwrites a conflicting file', async t=>{
  const {file,run,write,read,exists}=await project(t)
  fs.mkdirSync(file('.agents/skills/core'),{recursive:true})
  write('.agents/skills/core/SKILL.md','mine')
  await assert.rejects(run('init','--apply'),{code:4})
  assert(!exists('.core'))
  assert.equal(read('AGENTS.md'),'Existing rules\n')
})
test('setup refuses symlinked instructions and out-of-root writes',async t=>{
  const {file,run,exists}=await project(t)
  fs.symlinkSync('..',file('.core'))
  await assert.rejects(run('init','--apply'),{code:2})
  fs.unlinkSync(file('.core'))
  fs.unlinkSync(file('AGENTS.md'))
  fs.symlinkSync('main.py',file('AGENTS.md'))
  await assert.rejects(run('init','--apply'),{code:2})
  assert(!exists('.core'))
})
test('analyze writes a linked report, detects local imports and protects edits', async t=>{
  const {run,file,read,write,exists}=await project(t)
  await run('init','--apply')
  write('start.ts',"import {pay} from './pay'\n")
  write('pay.ts','export function pay() {}')
  write('ignored.py','raise RuntimeError("do not execute")')
  fs.symlinkSync('pay.ts',file('outside.ts'))
  const plan=await run('analyze','--dry-run')
  assert(!exists('.core/README.md'))
  assert.equal(plan.written,false)
  const result=await run('analyze')
  const first=read('.core/README.md')
  assert.equal(result.written,true)
  assert(!exists('.core/explorer.html'))
  await assert.rejects(run('view'),{code:3})
  assert.match(first,/start.ts.*→.*pay.ts/)
  assert.doesNotMatch(first,/outside.ts|ignored.py|\.env.local/)
  await run('analyze')
  assert.equal(read('.core/README.md'),first)
  write('.core/README.md',first+'my notes')
  await assert.rejects(run('analyze'),{code:4})
  assert.equal(read('.core/README.md'),first+'my notes')
})
test('no checkout, existing overview and stale evidence',async t=>{
  const {run,file,read,write,exists}=await project(t)
  await run('init','--apply','--no-native')
  fs.rmSync(file('.git'),{recursive:true})
  write('.core/notes/overview.md','# Our application\nA greeting.\n## Evidence\n- `main.py` startup\n')
  await run('review','overview','--apply')
  write('main.py','changed')
  await run('analyze')
  const report=read('.core/README.md')
  assert.match(report,/notes\/overview.md/)
  assert.match(report,/stale/)
  assert.match(report,/main.py/)
  assert.doesNotMatch(report,/ignored.py/)
  assert(!exists('.git'))
  assert.deepEqual((await run('map')).paths.starts,['main.py'])
})
test('design validation, source drift, inert HTML and protected generated output',async t=>{
  const {run,read,write,exists}=await project(t)
  await run('init','--apply')
  const step={name:'Entry',job:'Show a greeting',rule:'Print hi',transfer:'Text',via:'stdout',source:'main.py',anchor:'print(',check:'main.py'}
  const design={title:'</script><script>alert(1)</script>',flows:[{name:'Greet',question:'What happens?',why:'Example',limit:'No execution',steps:[step],cases:[{name:'Hello',trigger:'Start',result:'hi',trace:['Print hi']}]}]}
  const save=()=>write('.core/design.json',JSON.stringify(design))
  save()
  await run('analyze','--dry-run')
  assert(!exists('.core/explorer.html'))
  await run('view')
  const html=read('.core/explorer.html')
  assert(!html.includes(design.title))
  assert(html.includes('"line":1'))
  write('main.py','changed')
  await run('analyze')
  assert.match(read('.core/explorer.html'),/Recheck this source/)
  step.source='../main.py'
  save()
  await assert.rejects(run('analyze'),{code:2})
  step.source='main.py'
  save()
  write('.core/explorer.html','manual changes')
  const before=read('.core/README.md')
  await assert.rejects(run('view'),{code:4})
  assert.equal(read('.core/README.md'),before)
  assert.equal(read('.core/explorer.html'),'manual changes')
})
test('existing system contract is the first destination and survives regeneration',async t=>{
  const {run,read,write}=await project(t)
  const contract='# Original system\n\nOwner decision.\n'
  write('SPEC.md',contract)
  await run('init','--apply')
  await run('analyze')
  const guide=read('.core/README.md')
  assert.equal(guide.match(/\]\(([^)]+)\)/)[1],'../SPEC.md')
  assert.equal(read('SPEC.md'),contract)
  assert.match(guide,/<details><summary>Possible imports/)
  assert.doesNotMatch(guide,/explorer.html|Project areas/)
})

test('first run gives one question, then a saved answer without generating files',async t=>{
  const {cwd,run,write,exists,note}=await project(t)
  write('SPEC.md','# Product rules')
  const first=(await exec(process.execPath,[bin],{cwd})).stdout
  assert.match(first,/Ask your coding agent/)
  assert.match(first,/SPEC.md/)
  assert(!exists('.core'))
  await run('init','--apply')
  note()
  assert.match((await run()).text,/prints hi/)
  write('.core/notes/news.md','# News today\nNew greeting.\n## Evidence\n- `main.py` startup\n')
  assert.deepEqual((await run()).notes.map(n=>n.id),['hello','news'])
  write('.core/notes/overview.md','# What appears first?\nThe overview wins.\n## Evidence\n- `main.py` startup\n')
  assert.equal((await run()).id,'overview')
  assert(!exists('.core/README.md'))
  assert(!exists('.core/reviews'))
  const installed=path.join(cwd,'.core/core.mjs')
  assert.match((await exec(process.execPath,[installed],{cwd})).stdout,/The overview wins/)
  write('.core/notes/overview.md','broken')
  await assert.rejects(run(),{code:2})
  const help=await run('--help')
  assert.match(help.usage,/core init/)
})

test('a change points to the claim and current line, even when the rule moves',async t=>{
  const {cwd,run,write,read,file}=await project(t)
  await run('init','--apply')
  write('.core/notes/hello.md','# Why is there a greeting?\nThe program prints hi.\n## Evidence\n- `main.py` @`print(` The greeting goes to the terminal.\n')
  await run('review','hello','--apply')
  const saved=read('.core/reviews/hello.json')
  write('main.py','# moved\nprint("bye")')
  const diff=(await exec(process.execPath,[file('.core/core.mjs'),'diff'],{cwd})).stdout
  assert.match(diff,/main.py:2.*The greeting goes to the terminal/)
  assert.equal((await run()).state,'stale')
  write('main.py','print(1)\nprint(2)')
  assert.match((await run()).problems.join(' '),/multiple lines/)
  write('main.py','pass')
  assert.equal((await run()).state,'incomplete')
  await assert.rejects(run('review','hello','--apply'),{code:1})
  assert.equal(read('.core/reviews/hello.json'),saved)
})

test('one overview builds a navigable hierarchy, protects edits and warns about changed evidence',async t=>{
  const {run,read,write,exists}=await project(t)
  await run('init','--apply')
  assert.match(read('AGENTS.md'),/Assume no prior knowledge/)
  assert.match(read('.agents/skills/core/analyze.md'),/service hierarchy/)
  assert.match((await run()).prompt,/hierarchy of responsibilities/)
  write('.core/notes/overview.md',[
    '# A small service', 'What can a visitor do?', '## Greet a visitor',
    'The service writes a greeting.', '### Choose the words',
    'Print `hi` <script>alert(1)</script>', '## Evidence',
    '- `main.py` @`print(` Select the greeting'
  ].join('\n'))
  await run('analyze','--dry-run')
  assert(!exists('.core/index.html'))
  await run('review','overview','--apply')
  const result=await run('view')
  assert.match(result.url,/index.html$/)
  assert(!exists('.core/explorer.html'))
  assert.match(read('.core/README.md'),/\(index.html\)/)
  const page=read(result.page)
  assert.match(page,/href="#part-1">Greet a visitor/)
  assert.match(page,/<h3 id="part-2">Choose the words/)
  assert.match(page,/main.py · line 1/)
  assert.doesNotMatch(page,/<script>/)
  write('main.py','# changed\nprint("hello")')
  await run('view')
  assert.match(read(result.page),/Recheck this explanation/)
  assert.match(read(result.page),/main.py · line 2/)
  write(result.page,'my changes')
  const before=read(result.file)
  write('main.py','other')
  await assert.rejects(run('view'),{code:4})
  assert.equal(read(result.file),before)
  assert.equal(read(result.page),'my changes')
})

test('a personal skill works in an existing project without installing into it',async t=>{
  const {cwd,write,read,exists}=await project(t)
  const home=fs.mkdtempSync(path.join(tmpdir(),'CORE home '))
  t.after(()=>fs.rmSync(home,{recursive:true,force:true}))
  const env={...process.env,CODEX_HOME:home}
  const install=async(...flags)=>JSON.parse((await exec(process.execPath,[bin,'install-skill',...flags,'--json'],{cwd,env})).stdout).data
  const dest=path.join(home,'skills','core')
  const runtime=path.join(dest,'scripts/core.mjs')
  const skillFile=path.join(dest,'SKILL.md')
  assert.equal((await install('--dry-run')).written,false)
  assert(!fs.existsSync(dest))
  assert.equal((await install()).path,dest)
  assert.equal((await install()).written,false)
  assert(!exists('.agents'))
  assert(!exists('.core'))
  assert.equal(read('AGENTS.md'),'Existing rules\n')
  for(const name of ['analyze.md','workflow.md','agents/openai.yaml','templates/contract.md','scripts/vendor/LICENSE'])
    assert(fs.statSync(path.join(dest,name)).isFile(),name)
  const run=(command)=>exec(process.execPath,[runtime,command],{cwd,env})
  await assert.rejects(run('view'),{code:3})
  assert(!exists('.core'))
  write('SPEC.md',`---
id: greet
kind: system
parent: null
contract: {purpose: Print a greeting}
design:
  diagram:
    question: Where does the greeting appear?
    nodes:
      greeting: {at: [0, 0], label: Greeting}
      terminal: {at: [1, 0], label: Terminal, kind: actor}
    edges: [[greeting, terminal, hi]]
---
# Hello`)
  await run('validate')
  const built=await run('view')
  assert.match(built.stdout,/index.html/)
  assert.deepEqual(fs.readdirSync(path.join(cwd,'.core')),['index.html'])
  assert.match(read('.core/index.html'),/Where does the greeting appear/)
  assert.equal(read('AGENTS.md'),'Existing rules\n')
  assert.equal(read('main.py'),'print("hi")')
  fs.writeFileSync(skillFile,'user changes')
  await assert.rejects(install(),{code:4})
  assert.equal(fs.readFileSync(skillFile,'utf8'),'user changes')
})
