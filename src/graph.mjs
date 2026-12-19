import {checkDiagram} from './check-diagram.mjs'

// A belongs-to edge and a uses edge answer different questions.
export function validateGraph(nodes,rules,fail) {
  const byId=new Map()
  for (const n of nodes) {
    if (typeof n.id!=='string'||!/^[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)*$/.test(n.id))
      fail('Invalid component ID in '+n.file)
    if (byId.has(n.id)) fail('Duplicate ID '+n.id+' in '+n.file)
    byId.set(n.id,n)
    if (!n.contract || typeof n.contract!=='object' || Array.isArray(n.contract))
      fail('Missing contract for '+n.id)
    if (!Array.isArray(n.depends_on) || !Array.isArray(n.code) || !n.depends_on.every(id=>typeof id==='string')) fail('Expected lists for '+n.id)
    n.children=[]
    n.consumers=[]
  }
  const roots=nodes.filter(n=>n.kind==='system')
  if (roots.length!==1 || roots[0].parent!=null) fail('Expected one system root with no parent')
  const root=roots[0]
  for (const n of nodes) {
    if (n!==root) {
      const owner=byId.get(n.parent)
      if (!owner) fail(n.id+' has missing parent '+n.parent)
      if ((owner===root)!==(n.kind==='container')) fail('Invalid ownership level for '+n.id)
      owner.children.push(n.id)
    }
    for (const id of n.depends_on) {
      if (!byId.has(id)) fail(n.id+' requires missing dependency '+id)
      byId.get(id).consumers.push(n.id)
    }
  }
  for (const n of nodes) {
    const declared=n.design.children
    if (declared!==undefined) {
      if (!Array.isArray(declared) || declared.length!==n.children.length || new Set(declared).size!==declared.length || declared.some(id=>!n.children.includes(id)))
        fail(n.id+' declares children inconsistent with their parents')
      n.children=declared
    }
    n.spine=[]
    for (let current=n;current;current=byId.get(current.parent)) {
      if (n.spine.includes(current.id)) fail('Ownership cycle at '+current.id)
      n.spine.unshift(current.id)
    }
  }
  const active=new Set(), done=new Set()
  function visit(id) {
    if (active.has(id)) fail('Dependency cycle at '+id)
    if (done.has(id)) return
    active.add(id)
    for (const other of byId.get(id).depends_on) visit(other)
    active.delete(id)
    done.add(id)
  }
  for (const n of nodes) visit(n.id)
  // Each child inherits the declared exchanges of its parent.
  for (const n of nodes.toSorted((a,b)=>a.spine.length-b.spine.length)) checkDiagram(n,byId,fail)
  const transfers=root.design.transfers??[]
  const cases=root.design.cases??[]
  if (!Array.isArray(transfers)||!Array.isArray(cases)) fail('Expected lists for transfers and cases')
  for (const t of transfers) {
    if (!byId.has(t?.from)||!byId.has(t?.to)||!t.label) fail('Invalid transfer endpoint or label')
  }
  for (const c of cases) {
    if (!c?.name||!c.outcome||!Array.isArray(c.steps)||!c.steps.length||
      c.steps.some(s=>!byId.has(s?.owner)||!s.action)) fail('Invalid example or unknown step owner')
  }
  return {root:root.id,nodes,rules,transfers,cases}
}

export function focus(graph,id,fail) {
  const get=key=>graph.nodes.find(n=>n.id===key)
  const target=get(id)
  if (!target) fail('Unknown component '+id+'. Run CORE without arguments to see the tree.',3)
  const contract=key=>{
    const {id,title,contract}=get(key)
    return {id,title,contract}
  }
  return {target,ancestors:target.spine.slice(0,-1).map(contract),
    dependencies:target.depends_on.map(contract),consumers:target.consumers.map(contract),
    constraints:graph.rules}
}
