#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createHash, randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

import {homedir,tmpdir} from 'node:os'
import {report,prepareDesign,locate} from './analysis.mjs'

import {overviewPage} from './overview.mjs'

import {readContracts} from './contracts.mjs'
import {focus} from './graph.mjs'
import {diagramText,focusText} from './system.mjs'
import {publish,present} from './publish.mjs'

const version = '0.0.8'
const usage = `CORE ${version} · local repository guide
  core                              Show the system and its component tree
  core install-skill [--upgrade] [--dry-run]   Install $core or back up and replace an older copy
  core init [--dry-run | --apply] [--no-native]   Preview setup or install in this directory
  core analyze [--dry-run]          Build the diagram or preview its structure
  core view [--open]                Build the diagram and optionally open it in your browser
  core open                         Shortcut for view --open
  core map [keyword]                Project file inventory, likely starting points
  core status                       Check the system structure or list older topics
  core context <id>                 Inspect a component, its parents and dependencies
  core validate                     Check ownership, dependencies and diagrams
  core review <id> [--apply]        Preview or save reviewed file fingerprints
  core diff                         Topics changed since their last review
Options: --root <directory>   --json   --help   --version
Ask your coding agent to build the system map from SGE contracts.`
const args = process.argv.slice(2)
function take(flag) {
  const i = args.indexOf(flag)
  if (i < 0) return false
  args.splice(i,1)
  return true
}
const noNative = take('--no-native')
const json = take('--json'), apply = take('--apply'), dry = take('--dry-run')
let root, command, inventory, scope
const digest = data => createHash('sha256').update(data).digest('hex')
function fail(message, code=2) { throw Object.assign(new Error(message), {exit:code}) }
function output(data, text, code=0) {
  const snapshot = digest(JSON.stringify(data))
  fs.writeFileSync(1, (json ? JSON.stringify({schemaVersion:1, version, command, snapshot, data}) : text)+"\n")
  process.exitCode = code
}
function stat(p) { return fs.lstatSync(p,{throwIfNoEntry:false}) }
function local(rel) {
  const parts = rel.split('/')
  if (/[\\:\x00-\x1f\x7f]/.test(rel) || parts.some(x=>!x || x==='.' || x==='..'))
    fail('Unsafe relative path: '+rel)
  let p = root
  for (const part of parts) {
    p = path.join(p,part)
    if (stat(p)?.isSymbolicLink()) fail('Refusing symbolic link: '+rel)
  }
  return p
}
function read(rel, limit=65536) {
  const p = local(rel), s = stat(p)
  if (!s) return null
  if (!s.isFile() || s.size>limit) fail('Expected regular file within size limit: '+rel)
  return fs.readFileSync(p)
}
function write(rel, content, old) {
  const p = local(rel)
  fs.mkdirSync(path.dirname(p),{recursive:true})
  const tmp = p+'.'+randomUUID()
  try {
    fs.writeFileSync(tmp,content,{flag:'wx',mode:old ? stat(p).mode & 0o777 : 0o644})
    if (!old) fs.linkSync(tmp,p)
    else {
      if (!old.equals(read(rel,1024*1024) ?? Buffer.alloc(0)) || !stat(p))
        fail('Changed during write: '+rel,4)
      fs.renameSync(tmp,p)
    }
  } finally { fs.rmSync(tmp,{force:true}) }
}
const skill = noNative ? '.core/skill' : '.agents/skills/core'
const block = `<!-- CORE v1 -->
For repository explanations, design, implementation and review, read ${skill}/SKILL.md and ${skill}/workflow.md.
Assume no prior knowledge of the service. Read SGE contracts first. Draw the system in depth, with linked diagrams of each part, the data it uses and failure paths. Keep the page diagram-only. Preserve existing instructions and owner decisions.
<!-- /CORE -->`
const here = path.dirname(fileURLToPath(import.meta.url))
function distribution(runtime,guide) {
  const source=path.join(here,'../skills/core')
  if (path.basename(here)!=='src' || !fs.existsSync(path.join(source,'SKILL.md')))
    fail('Use the original CORE distribution for setup.')
  const files=new Map()
  for (const f of ['core.mjs','explorer.html.template','overview.mjs','analysis.mjs','contracts.mjs','graph.mjs',
    'check-diagram.mjs','publish.mjs','system.mjs','diagram.mjs','vendor/js-yaml.cjs','vendor/LICENSE','vendor/dagre.mjs','vendor/dagre.LICENSE'])
    files.set(runtime+'/'+f,fs.readFileSync(path.join(here,f)))
  for (const f of ['analyze.md','explain.md','design.md','implement.md','review.md','agents/openai.yaml',
    'templates/contract.md','templates/decision.md','templates/review.md','SKILL.md'])
    files.set(guide+'/'+f,fs.readFileSync(path.join(source,f)))
  files.set(guide+'/workflow.md',fs.readFileSync(path.join(here,'workflow.md')))
  return files
}

// Backups live outside skills/ so Codex never discovers two personal copies.
function installSkill(upgrade) {
  const home=process.env.CODEX_HOME || path.join(homedir(),'.codex')
  if (!path.isAbsolute(home)) fail('CODEX_HOME must be an absolute path.')
  const directory=path.join(home,'skills'), dest=path.join(directory,'core')
  const files=distribution('scripts','.')
  const installed=stat(dest)
  const matches=installed?.isDirectory() && [...files].every(([name,bytes])=>{
      const file=path.join(dest,name)
      return stat(file)?.isFile() && fs.readFileSync(file).equals(bytes)
  })
  let backup
  if (installed && !matches) {
    const guide=path.join(dest,'SKILL.md')
    const known=installed.isDirectory() && stat(guide)?.isFile() &&
      /^name: core\s*$/m.test(fs.readFileSync(guide,'utf8')) &&
      stat(path.join(dest,'scripts'))?.isDirectory() && stat(path.join(dest,'scripts/core.mjs'))?.isFile()
    if (!known || !upgrade) fail('Preserving an existing skill at '+dest+
      (known?'. Use install-skill --upgrade to back it up and install this version.':'. Review it before installing CORE.'),4)
    backup=path.join(home,'backups','core-'+randomUUID())
  }
  if (!matches && !dry) {
    fs.mkdirSync(directory,{recursive:true})
    const staging=fs.mkdtempSync(path.join(directory,'.core-'))
    try {
      for (const [name,bytes] of files) {
        const file=path.join(staging,name)
        fs.mkdirSync(path.dirname(file),{recursive:true})
        fs.writeFileSync(file,bytes,{flag:'wx'})
      }
      if (backup) {
        fs.mkdirSync(path.dirname(backup),{recursive:true})
        fs.renameSync(dest,backup)
      }
      try { fs.renameSync(staging,dest) }
      catch (error) {
        if (backup) {
          try { fs.renameSync(backup,dest) }
          catch { fail('Installation failed. Your previous skill is saved at '+backup,4) }
        }
        throw error
      }
    } finally {fs.rmSync(staging,{recursive:true,force:true})}
  }
  const status=matches?'Already installed':dry?'Would install':'Installed'
  return output({path:dest,written:!matches&&!dry,backup},status+' at '+dest+
    (backup?'\n'+(dry?'Would back up the previous copy in '+path.dirname(backup):'Previous copy saved at '+backup):'')+
    (dry?'':'\nOpen a fresh Codex session in any project and type $core.'))
}

function init() {
  if (path.parse(root).root===root) fail('Choose a project directory')
  const files=distribution('.core',skill)
  const plan=[]
  for (const [file,bytes] of files) {
    const old=read(file,1024*1024)
    if (!old) plan.push(file)
    else if (!old.equals(bytes)) fail('Existing file differs, leaving setup untouched: '+file,4)
  }
  const old=read('AGENTS.md',1024*1024)
  const instructions=old?.toString() ?? ''
  if (old && (!Buffer.from(instructions).equals(old) || instructions.includes('\0'))) fail('AGENTS.md must be UTF-8 text')
  if (!instructions.includes(block)) {
    if (instructions.includes('<!-- CORE')) fail('Existing CORE instructions differ. Inspect AGENTS.md.',4)
    plan.push('AGENTS.md')
    files.set('AGENTS.md',Buffer.from(instructions+(instructions?'\n\n':'')+block+'\n'))
  }
  if (apply) {
    for (const file of plan) {
      let dir=path.dirname(local(file))
      while (!stat(dir)) dir=path.dirname(dir)
      if (!stat(dir).isDirectory()) fail('Expected directory: '+dir,4)
      try { fs.accessSync(dir,fs.constants.W_OK) }
      catch { fail('Cannot write '+dir+(file.startsWith('.agents/')?' . Retry init --no-native to use AGENTS.md only.':''),4) }
    }
    const created=[]
    try {
      for (const file of plan) {
        write(file,files.get(file),file==='AGENTS.md'?old:null)
        created.push(file)
      }
    } catch (e) {
      for (const file of created.reverse()) {
        if (files.get(file).equals(read(file,1024*1024) ?? Buffer.alloc(0))) fs.unlinkSync(local(file))
      }
      throw e
    }
  }
  const append=plan.includes('AGENTS.md') ? block : ''
  const next=noNative?'Ask Codex to use .core/skill/SKILL.md to draw this repository.':
    'Open a fresh Codex session in this project and type $core.'
  output({root,apply,files:plan,instructions:append},[
    (apply?'Installed in ':'Preview for ')+root,
    ...plan.map(p=>(old && p==='AGENTS.md'?'Append ':'Create ')+p),
    append, !plan.length?'Already installed.':apply?next:'Repeat with --apply to install.'
  ].filter(Boolean).join('\n'))
}

function allowed(file) {
  return !/(^|\/)(\.git|\.core|\.env[^/]*|\.ssh|\.aws|\.npmrc|\.netrc|node_modules|dist|coverage|vendor|build|secrets?|credentials?|wallets?|logs?|private|id_rsa|id_ed25519)(\/|$|\.)|\.(key|pem|p12|pfx|log|sqlite|db)$|[\x00-\x1f\x7f\\:]/i.test(file)
}
async function discover() {
  let p=root
  while (!stat(path.join(p,'.git')) && path.dirname(p)!==p) p=path.dirname(p)
  const meta=path.join(p,'.git')
  const checkout=stat(meta) && (!stat(meta).isDirectory() || fs.readdirSync(meta).length)
  const options={cwd:root,timeout:20000,maxBuffer:32*1024*1024,env:{...process.env,GIT_OPTIONAL_LOCKS:'0'}}
  for (const key of ['GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_COMMON_DIR']) delete options.env[key]
  const git=(...args)=>promisify(execFile)('git',['-c','core.fsmonitor=false',...args],options)
  let tmp
  try {
    const args=[]
    if (!checkout) {
      // Use Git's ignore matcher on exported folders without creating a checkout there.
      tmp=fs.mkdtempSync(path.join(tmpdir(),'core-inventory-'))
      await git('init','--bare','--quiet','--template=',tmp)
      args.push('--git-dir='+tmp,'--work-tree='+root)
    }
    scope=checkout?'Git tracked and nonignored untracked paths.':'Folder scan using Git ignore rules. No checkout required.'
    const result=await git(...args,'ls-files','-z','--cached','--others','--exclude-standard','--','.')
    inventory=new Set(result.stdout.split('\0').filter(f=>f && allowed(f)))
  } catch { fail('Inventory unavailable. Check Git installation, project access and size. No unfiltered scan performed.',5) }
  finally { if (tmp) fs.rmSync(tmp,{recursive:true,force:true}) }
}
function map(query='') {
  const matches=[...inventory].filter(f=>!f.startsWith('.agents/skills/core/') && f.toLowerCase().includes(query.toLowerCase())).sort()
  const groups = {
    contracts: /(^|\/)(README|SPEC|ARCHITECTURE|AGENTS|CONTRIBUTING)\.md$/i,
    manifests: /(^|\/)(package\.json|pyproject\.toml|Cargo\.toml|go\.mod|pom\.xml|Gemfile|Makefile)$/i,
    starts: /(^|\/)(app|main|index|server|cli|manage|routes?|__main__)\.[^/]+$/i,
    tests: /(^|\/)(__tests__|tests?|specs?)(\/|\.)|\.(test|spec)\.|(^|\/)test_/i
  }
  const buckets={contracts:[],manifests:[],starts:[],tests:[],other:[]}
  const dirs=new Map()
  for (const f of matches) {
    const dir=f.includes('/')?f.split('/')[0]:'(root)'
    dirs.set(dir,(dirs.get(dir)||0)+1)
    buckets[Object.keys(groups).find(k=>groups[k].test(f)) || 'other'].push(f)
  }
  const directories=[...dirs].sort((a,b)=>b[1]-a[1]).slice(0,15)
  const paths=Object.fromEntries(Object.entries(buckets).map(([k,v])=>[k,v.slice(0,10)]))
  const omitted=matches.length-Object.values(paths).flat().length
  const info=scope+' Starting points are guesses.'
  output({scope,query,directories,paths,omitted,total:matches.length},[info,
    matches.length+' matching files. '+omitted+' omitted.',
    directories.map(([d,n])=>d+' ('+n+')').join(', '),
    ...Object.entries(paths).filter(([,v])=>v.length).map(([k,v])=>k+'\n  '+v.join('\n  '))
  ].join('\n'))
}
function topic(id) {
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(id ?? '')) fail('Use a lowercase topic id like order-recovery')
  return id
}
function inspect(id) {
  topic(id)
  const note='.core/notes/'+id+'.md', base='.core/reviews/'+id+'.json'
  const body=read(note,16384)
  if (!body) fail('No note named '+id+'. Run status to list topics.',3)
  const text=body.toString()
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text)) fail('Control characters in '+note)
  const sections=text.split(/^## Evidence[ \t]*\r?$/m)
  const title=sections[0].match(/^# (\S.+)/)?.[1]
  if (!title || sections.length!==2 || !sections[0].trim().includes('\n'))
    fail(note+' needs # Title, an explanation and ## Evidence')
  const lines=sections[1].trim().split(/\r?\n/)
  if (lines.length>40) fail('Split notes with more than 40 evidence paths')
  const hashes=new Map([[note,digest(body)]])
  const problems=[], evidence=[]
  for (const line of lines) {
    const [,file,detail='']=line.match(/^- `([^`]+)`(?:\s+(.*))?$/) ?? []
    if (!file || hashes.has(file)) fail('Expected unique evidence lines like - `src/app.ts` entry point in '+note)
    local(file)
    if (!allowed(file)) fail('Excluded evidence path in '+note)
    const bytes=inventory && !inventory.has(file) ? null : read(file,8*1024*1024)
    hashes.set(file,bytes ? digest(bytes) : null)
    const ref=detail.match(/^@`([^`]+)`(?:\s+|$)/)
    const claim=ref ? detail.slice(ref[0].length) : detail
    const location=ref && bytes ? locate(bytes,ref[1]) : {}
    if (!bytes) problems.push(file+' (missing or excluded)')
    else if (location.alert) problems.push(file+' '+location.alert)
    evidence.push({file,claim,...location})
  }
  const old=read(base)
  let previous
  if (old) {
    try {previous=JSON.parse(old)}
    catch {fail('Invalid review file '+base)}
    if (previous?.version!==1 || !previous.files || Array.isArray(previous.files) ||
      typeof previous.files!=='object' || Object.entries(previous.files).some(([k,v])=>
        /[\x00-\x1f\x7f]/.test(k) || !/^[a-f0-9]{64}$/.test(v))) fail('Bad review format '+base)
  }
  const files=Object.fromEntries(hashes)
  const changes=old ? [...new Set([...Object.keys(previous.files),...hashes.keys()])]
    .filter(k=>previous.files[k]!==hashes.get(k)) : []
  const state=problems.length?'incomplete':!old?'unreviewed':changes.length?'stale':'unchanged'
  return {summary:{id,title,state,changes,problems,evidence,fingerprint:digest(JSON.stringify(files))},
    text,answer:sections[0].trim(),files,old,base}
}
function citation({file,line,claim}) {
  return file+(line?':'+line:'')+(claim?' — '+claim:'')
}
function warnings(s) {
  return [...s.problems.map(p=>'  '+p), ...s.changes.map(file=>{
    const ref=s.evidence.find(e=>e.file===file)
    return '  changed: '+(ref?citation(ref):file)
  })]
}
function describe(s) {
  return [s.id+' ['+s.state+'] '+s.title,...warnings(s)].join('\n')
}
function start() {
  const ids = noteIds()
  if (ids.includes('overview')) return show('overview')
  if (ids.length === 1) return show(ids[0])
  if (ids.length) {
    const notes = summaries()
    const choices = notes.map(n => n.missing ? describe(n) :
      '  context '+n.id+' — '+n.title+' ['+n.state+']')
    return output({scope,notes},['Append one of these to your command to read an answer', ...choices].join('\n'))
  }
  const guide=['SPEC.md','README.md'].find(f=>inventory.has(f) && stat(local(f))?.isFile())
  const prompt=(guide?'Start with '+guide+'. ':'')+
    'Assume I am new to this service. Explain its purpose and hierarchy of responsibilities in depth. Follow one real input to the result. '+
    'Draw the system and make each part open into a diagram of its decisions, connections and outcomes. '+
    'Check the code and the SGE contracts. Keep the page diagram-only. '+
    'Run view and give me the link. Leave application code alone.'
  output({scope,prompt},'No saved explanation yet. Ask your coding agent in this project:\n\n'+prompt)
}
function show(id) {
  const {summary, text, answer, files} = inspect(id)
  const status = {
    unchanged: 'Cited files match the last review.',
    unreviewed: 'No review recorded. Check the following sources.',
    stale: 'A reviewed file changed. Recheck this answer before relying on it.',
    incomplete: 'Evidence is incomplete. Recheck this answer before relying on it.'
  }[summary.state]
  const header = id+' ['+summary.state+'] '+status
  const lines = []
  const warn = summary.state === 'stale' || summary.state === 'incomplete'
  if (warn) lines.push(header, ...warnings(summary), '')
  lines.push(answer, '')
  const remaining = summary.evidence.filter(e => !summary.changes.includes(e.file))
  if (!warn) lines.push(header)
  else if (remaining.length) lines.push('Other sources')
  for (const ref of remaining) lines.push('  '+citation(ref))
  output({scope,...summary,text,files}, lines.join('\n').trimEnd())
}

function review(id) {
  const {summary, files, old, base} = inspect(id)
  if (summary.problems.length) fail(describe(summary),1)
  if (apply) {
    const current = inspect(id)
    if (summary.fingerprint !== current.summary.fingerprint) fail('Evidence changed during review',4)
    write(base,JSON.stringify({version:1,files},null,2)+'\n',old)
  }
  const message = apply ? 'Recorded file versions. No test or approval implied.' :
    'Preview only. Check claims before repeating with --apply.'
  output({scope,before:summary,files,apply},[describe(summary),...Object.keys(files),message].join('\n'))
}

function noteIds() {
  return (stat(local('.core/notes')) ? fs.readdirSync(local('.core/notes')) : []).filter(f=>f.endsWith('.md')).sort().map(f=>f.slice(0,-3))
}
function summaries(overview) {
  const ids=noteIds()
  const results=ids.map(name=>name==='overview' && overview ? overview.summary : inspect(name).summary)
  if (stat(local('.core/reviews'))) {
    for (const name of fs.readdirSync(local('.core/reviews')).sort()) {
      if (!name.endsWith('.json')) continue
      const id=topic(name.slice(0,-5))
      if (!ids.includes(id)) results.push({id,title:'Missing note',missing:true,state:'incomplete',changes:[],problems:['Saved review has no matching note']})
    }
  }
  return results
}
function list(results) {
  const invalid=results.some(s=>s.problems.length)
  const notes=results.filter(s=>command!=='diff'||s.state!=='unchanged')
  const info=results.length?'Compared with each saved review. Unchanged files do not prove correctness.':'Ask the agent to draw the service and its decisions in CORE.'
  output({scope,total:results.length,notes},[scope,info,...notes.map(describe),
    ...(!notes.length && results.length?['No changed topics.']:[])].join('\n'),command==='validate'&&invalid?1:0)
}
function generated(file,content) {
  const old=read(file,1024*1024)
  const bytes=Buffer.from('<!-- CORE report '+digest(content)+' -->\n'+content)
  if (bytes.length>1024*1024) fail('Report exceeds 1 MiB. Analyze a smaller project folder.')
  if (!dry && old) {
    const [marker,...lines]=old.toString().split('\n')
    if(marker!=='<!-- CORE report '+digest(lines.join('\n'))+' -->')
      fail('Preserving edited '+file+'. Review your changes or use --dry-run.',4)
  }
  return ()=>{ if(!dry&&!bytes.equals(old??Buffer.alloc(0))) write(file,bytes,old) }
}
async function run() {
  const i=args.indexOf('--root')
  if (i>=0 && !args[i+1]) fail('Missing --root directory')
  root=fs.realpathSync(i<0?'.':args.splice(i,2)[1])
  command = args.shift() ?? 'start'
  const open=take('--open') || command==='open'
  if (command==='open') command='view'
  if (open && command!=='view') fail('Use --open with view.')
  if (['help', '--help', '-h'].includes(command)) return output({usage}, usage)
  if (command==='--version') return output({version},version)
  if (command==='install-skill') {
    const upgrade=take('--upgrade')
    if (args.length || apply || noNative || i>=0) fail('Use core install-skill [--upgrade] [--dry-run] for your Codex account.')
    try { return installSkill(upgrade) }
    catch (error) {
      if (!['EROFS','EACCES','EPERM'].includes(error.code)) throw error
      fail('Cannot install in your personal skills directory. You can still ask Codex to use '+
        path.resolve(here,'../skills/core/SKILL.md')+' to draw the open repository.',4)
    }
  }
  if ((apply && dry) || ((apply||dry)&&!['init','review'].includes(command) && !(command==='analyze' && dry))) fail('Invalid write flags')
  const single=['show','context','review'].includes(command)
  if (args.length>(single||command==='map'?1:0) || args.some(a=>a.startsWith('--'))) fail('Unexpected arguments. See --help')
  if (command==='init') return init()
  if (noNative) fail('--no-native is for setup only')
  if (!single && !['start','status','validate','diff','map','analyze','view'].includes(command)) fail('Unknown command. See --help')
  await discover()
  if (['start','view','analyze','validate','status','context','show'].includes(command)) {
    const graph = readContracts(inventory,read,fail)
    if (graph) {
      if (command==='view'||command==='analyze') {
        if (path.parse(root).root===root) fail('Choose a project folder')
        return publish(graph,{generated,local,output,dry,open})
      }
      if (command==='context'||command==='show') {
        const detail=focus(graph,args[0]??graph.root,fail)
        return output(detail,focusText(detail))
      }
      return output(graph,diagramText(graph))
    }
  }
  if (command === 'start') return start()
  if (command === 'map') return map(args[0])
  if (command === 'review') return review(topic(args[0]))
  if (command === 'show' || command === 'context') return show(topic(args[0]))

  const design=['analyze','view','validate'].includes(command)?
    prepareDesign(read('.core/design.json',256*1024),inventory,read,fail):null
  if (command==='analyze'||command==='view') {
    if (path.parse(root).root===root) fail('Choose a project folder')
    const overview = noteIds().includes('overview') ? inspect('overview') : null
    if (command==='view' && !overview && !design)
      fail('Ask your coding agent to model the service in SGE contracts first.',3)
    const file='.core/README.md'
    const result=report({inventory,local,stat,scope,topics:summaries(overview),version,design})
    const outputs=[generated(file,result.markdown)]
    const explorer=design?'.core/explorer.html':null
    const page = overview ? '.core/index.html' : null
    if (page) outputs.push(generated(page,overviewPage(overview)))
    const url = page || explorer ? pathToFileURL(local(page || explorer)).href : null
    if (explorer) {
      const template=fs.readFileSync(path.join(here,'explorer.html.template'),'utf8')
      const html=template.replace('__CORE_DATA__',()=>JSON.stringify(design).replaceAll('<','\\u003c'))
      outputs.push(generated(explorer,html))
    }
    for (const save of outputs) save()
    if (command==='view') return present({file,page,explorer,url,written:true,...result},'Open in a browser: '+url,output,open,local)
    return output({file,page,explorer,url,written:!dry,...result},dry?result.markdown:
      'Text guide: '+local(file)+'\n'+(url?'Open in a browser: '+url:result.next))
  }
  list(summaries())
}
run().catch(e=>{
  const code=e.exit||5
  if (json) output({error:{code,message:e.message}},'',code)
  else {console.error('CORE: '+e.message);process.exitCode=code}
})
