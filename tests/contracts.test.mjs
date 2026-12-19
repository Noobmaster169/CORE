import test from 'node:test'
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'

const source=fileURLToPath(new URL('../src/core.mjs',import.meta.url))
const exec=promisify(execFile)
function sample(t) {
  const root=fs.mkdtempSync(join(tmpdir(),'core-architecture-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const file=p=>join(root,p)
  function write(p,text) {
    fs.mkdirSync(dirname(file(p)),{recursive:true})
    fs.writeFileSync(file(p),text)
  }
  const read=p=>fs.readFileSync(file(p),'utf8')
  async function run(...args) {
    const program=args[0]==='init'?source:file('.core/core.mjs')
    const result=await exec(process.execPath,[program,...args,'--json'],{cwd:root}).catch(err=>err)
    const {data}=JSON.parse(result.stdout)
    if(result.code) throw Error(data.error.message)
    return data
  }
  write('SPEC.md','---\nid: library\nkind: system\nparent: null\ncontract: {purpose: Borrow a book}\ndesign: {children: [desk, records]}\n---\n# Library')
  write('ARCHITECTURE.md','A copy has one borrower at a time.')
  write('desk/SPEC.md','---\nid: desk\nkind: container\nparent: library\ncontract: {provides: [Loans]}\ndesign: {children: [desk.loan]}\n---\n# Desk')
  write('records/SPEC.md','---\nid: records\nkind: container\nparent: library\ncontract: {provides: [Availability]}\ndesign: {children: [records.copies]}\n---\n# Records')
  write('desk/loan/SPEC.md','---\nid: desk.loan\nkind: component\nparent: desk\ncontract: {provides: [Issue a loan]}\ndepends_on: [records.copies]\ncode: [loan.js]\ncustom: preserve\n---\n# Lending')
  write('records/copies/SPEC.md','---\nid: records.copies\nkind: component\nparent: records\ncontract: {provides: [Reserve one copy]}\ncode: [copy.js]\n---\n# Copies')
  write('loan.js','')
  write('copy.js','')
  return {write,read,file,run}
}

test('installed builder preserves SGE metadata, follows ancestors and reverse dependencies, and blocks broken publication',async t=>{
  const {write,read,file,run}=sample(t)
  await run('init','--apply')
  const loan=read('desk/loan/SPEC.md')
  write('.core/notes/overview.md','A broken earlier note must not replace architecture')
  const focused=await run('context','desk.loan')
  assert.deepEqual(focused.ancestors.map(n=>n.id),['library','desk'])
  assert.equal(focused.dependencies[0].contract.provides[0],'Reserve one copy')
  assert.equal((await run('context','records.copies')).consumers[0].id,'desk.loan')
  assert.match(focused.constraints,/one borrower/)
  await run('analyze','--dry-run')
  assert(!fs.existsSync(file('.core/index.html')))
  const {page}=await run('view')
  assert.equal(read('desk/loan/SPEC.md'),loan)
  assert.match(read(page),/node-records.copies/)
  write('desk/loan/SPEC.md',loan.replace('Lending','Loans <script>window.bad=1</script>'))
  await run('view')
  const last=read(page)
  assert.match(last,/Loans &lt;script&gt;/)
  assert.doesNotMatch(last,/<script>/)
  write('desk/loan/SPEC.md',loan.replace('records.copies','records.removed'))
  await assert.rejects(run('view'),/desk.loan requires missing dependency records.removed/)
  assert.equal(read(page),last)
  write('desk/loan/SPEC.md',loan)
  write(page,'local correction')
  await assert.rejects(run('view'),/Preserving edited/)
  assert.equal(read(page),'local correction')
})

test('invalid ownership, duplicate identity, cycles and conflicting source ownership stop the build',async t=>{
  const {write,read,run}=sample(t)
  await run('init','--apply','--no-native')
  const copies=read('records/copies/SPEC.md')
  for(const [from,to,message] of [
    ['parent: records','parent: missing',/missing parent/],
    ['id: records.copies','id: desk.loan',/Duplicate ID/],
    ['code:','depends_on: [desk.loan]\ncode:',/Dependency cycle/],
    ['copy.js','loan.js',/Conflicting owners/]
  ]) {
    write('records/copies/SPEC.md',copies.replace(from,to))
    await assert.rejects(run('validate'),message)
  }
})

test('a diagram in an installed project checks drawing errors before replacing the page',async t=>{
  const {read,write,run,file}=sample(t)
  await run('init','--apply')
  const initial=read('SPEC.md').replace('design: {children: [desk, records]}',`design:
  children: [desk, records]
  diagram:
    question: 'Can a visitor borrow this copy?'
    nodes:
      borrower: {at: [0, 0], label: 'Reader <script>', kind: actor}
      desk: {at: [1, 0], detail: 'Check <availability>'}
      records: {at: [2, 0]}
    edges:
    - [borrower, desk, request]
    - [desk, records, 'copy & reader']`)
  write('SPEC.md',initial)
  const {page}=await run('view')
  const html=read(page)
  assert(!fs.existsSync(file('.core/README.md')))
  write('.core/README.md','older guide')
  await run('view')
  assert.equal(read('.core/README.md'),'older guide')
  assert.match(html,/Reader &lt;script&gt;/)
  assert.match(html,/Check &lt;availability&gt;/)
  assert.match(html,/copy &amp; reader/)
  assert.match(html,/href="#node-desk.loan"/)
  for(const [from,to,reason] of [
    ['desk, records,','desk, missing,',/invalid endpoint/],
    ['[1, 0]','[2, 0]',/overlaps/],
    ['[1, 0]','[-1, 0]',/invalid position/],
    ['kind: actor','kind: bad',/unknown shape/],
    ['records: {at','copies: {label: Copies, at',/missing child records/],
    ['    edges:', '      unknown: {at: [1, 1]}\n    edges:',/unknown component/],
    ['    edges:', '      isolated: {at: [1, 1], label: Alone}\n    edges:',/disconnected/],
    ['request]', 'request, sideways]',/unknown turn/]
  ]) {
    write('SPEC.md',initial.replace(from,to))
    await assert.rejects(run('view'),reason)
    assert.equal(read(page),html)
  }
  // A former grid crossing is rerouted without changing the meaning of the edge.
  write('SPEC.md',initial.replace('borrower, desk','borrower, records'))
  await run('view')
  assert.notEqual(read(page),html)
  // A return arrow is a data flow. It does not reverse the dependency.
  write('SPEC.md',initial.replace('---\n# Library',"    - [records, desk, loan]\n---\n# Library"))
  await run('validate')
})

test('parent transfers and scenario routes stay consistent after a contract changes',async t=>{
  const {run,read,write}=sample(t)
  await run('init','--apply')
  const parent=read('SPEC.md').replace('design: {children: [desk, records]}',`design:
  children: [desk, records]
  diagram:
    question: Where does a loan start?
    nodes:
      visitor: {kind: actor, label: Borrower}
      desk: {kind: read}
      records: {kind: store}
    edges:
      - [visitor, desk, loan application]
      - [desk, records, reservation]`)
  const desk=read('desk/SPEC.md').replace('design: {children: [desk.loan]}',`design:
  children: [desk.loan]
  diagram:
    question: Can we issue the loan?
    inputs: {visitor: check}
    outputs: {records: desk.loan}
    nodes:
      check: {kind: decision, label: 'Eligible?'}
      desk.loan: {kind: write}
      stop: {kind: stop, label: No loan}
    edges:
      - [check, desk.loan, eligible]
      - [check, stop, ineligible]
    scenarios:
      - name: '<script>'
        given: A valid card
        expect: 'Issue & reserve'
        path: [visitor, check, desk.loan, records]`)
  write('SPEC.md',parent)
  write('desk/SPEC.md',desk)
  const {page}=await run('view')
  const html=read(page)
  assert.match(html,/No scenario covers Eligible\? → ineligible/)
  assert.match(html,/No observation recorded/)
  assert.match(html,/Issue &amp; reserve/)
  assert.doesNotMatch(html,/<script>/)
  assert.match(html,/&lt;script&gt;/)
  assert.equal(html.match(/>loan application</g).length,2)
  write('SPEC.md',parent.replace('loan application','renewal request'))
  await run('view')
  const latest=read(page)
  assert.equal(latest.match(/>renewal request</g).length,2)
  for (const [from,to,why] of [
    ['inputs: {visitor: check}','inputs: {}',/missing inputs/],
    ['visitor: check','visitor: missing',/unknown local endpoint/],
    ['records: desk.loan','elsewhere: desk.loan',/missing outputs/],
    ['records: desk.loan','records: desk.loan, extra: check',/do not match parent/],
    ['check, desk.loan, eligible','desk.loan, check, eligible',/no directed route/],
    ['visitor, check, desk.loan, records','visitor, check, stop, records',/impossible scenario/],
    ['expect:','unrecognized:',/each scenario needs/]
  ]) {
    write('desk/SPEC.md',desk.replace(from,to))
    await assert.rejects(run('view'),why)
    assert.equal(read(page),latest)
  }
})
