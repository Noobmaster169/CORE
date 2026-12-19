import yaml from './vendor/js-yaml.cjs'
import {posix as path} from 'node:path'
import {validateGraph} from './graph.mjs'

// Read only known SGE fields. Preserve the original files and unknown keys.
export function readContracts(inventory,read,fail) {
  const nodes=[]
  const files=[...inventory].filter(p=>path.basename(p)==='SPEC.md' && !p.startsWith('.')).sort()
  for (const file of files) {
    const source=read(file,256*1024)?.toString()
    if (!source || !/^---[ \t]*\r?\n/.test(source)) continue
    const header=source.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)
    if (!header) fail('Unclosed specification header in '+file)
    let node
    try {node=yaml.load(header[1],{schema:yaml.JSON_SCHEMA,maxDepth:32})}
    catch {fail('Invalid YAML in '+file)}
    if (!node || (!node.kind && !node.id)) continue
    if (!['system','container','component'].includes(node.kind)) fail('Invalid kind in '+file)
    const body=source.slice(header[0].length).trim()
    const title=body.match(/^# (.+)/)?.[1] || node.id
    const {id,parent,kind,contract,design,code=[],depends_on=[],status}=node
    nodes.push({id,parent,kind,contract,design:design??{},code,status,file,title,
      depends_on:typeof depends_on==='string'?[depends_on]:depends_on,
      rationale:body.replace(/^# .+/, '').trim()})
  }
  if (!nodes.length) return null
  const rules=inventory.has('ARCHITECTURE.md') ? read('ARCHITECTURE.md')?.toString().trim() : ''
  const graph=validateGraph(nodes,rules,fail)
  // Only eligible project files participate. A child can specialize its
  // parent's file set. Two unrelated owners cannot both decide its behavior.
  const owners=new Map()
  for (const node of nodes) {
    for (const pattern of node.code) {
      if (typeof pattern!=='string'||!pattern||pattern.startsWith('/')||pattern.split('/').includes('..'))
        fail('Invalid ownership pattern for '+node.id)
      const candidates=/[*?[{(]/.test(pattern) ? inventory : inventory.has(pattern)?[pattern]:[]
      for (const file of candidates) {
        if (!path.matchesGlob(file,pattern)) continue
        const old=owners.get(file)
        if (!old || node.spine.includes(old.id)) owners.set(file,node)
        else if (!old.spine.includes(node.id)) fail('Conflicting owners of '+file+': '+old.id+' and '+node.id)
      }
    }
  }
  return graph
}
