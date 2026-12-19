const named=value=>typeof value==='string' && value.trim()
const record=value=>value && typeof value==='object' && !Array.isArray(value)
const roles=['actor','file','decision','stop','action','store','read','write','transform','display']

// Match the child's entry and exit points to the actual arrows in the parent.
// Parent names and payloads are reused, so one rename flows through every level.
function connect(owner,parent,byId,invalid) {
  const d=owner.design.diagram
  const nodes=Object.assign(Object.create(null),d.nodes)
  const edges=d.edges.slice()
  const incoming=[],outgoing=[]
  for (const side of ['inputs','outputs']) {
    const map=d[side]??{}
    if (!record(map)) invalid('expected a mapping for '+side)
    const pending=new Set(Object.keys(map))
    for (const [from,to,label] of parent?.edges??[]) {
      const input=side==='inputs'
      if ((input?to:from)!==owner.id) continue
      const peer=input?from:to
      if (Object.hasOwn(d.nodes,peer)) invalid('local box shadows parent connection '+peer)
      if (!Object.hasOwn(map,peer)) invalid('missing '+side+' connection for '+peer)
      const local=map[peer]
      if (!named(local)||!Object.hasOwn(d.nodes,local)) invalid('unknown local endpoint for '+peer)
      pending.delete(peer)
      const outer=parent.nodes[peer]
      const box=nodes[peer]??{label:byId.get(peer)?.title||outer.label,kind:outer.kind}
      box.boundary=box.boundary?'Shared':input?'From':'To'
      nodes[peer]=box
      if (input) incoming.push([peer,local,label])
      else outgoing.push([local,peer,label])
    }
    if (pending.size) invalid(side+' do not match parent arrows for '+[...pending].join(', '))
  }
  return {...d,nodes,edges:[...incoming,...edges,...outgoing]}
}

export function checkDiagram(owner,byId,fail) {
  const d=owner.design.diagram
  if (d===undefined) return
  const invalid=reason=>fail('Invalid diagram for '+owner.id+' — '+reason)
  if (!named(d?.question)||!record(d.nodes)||!Object.keys(d.nodes).length||!Array.isArray(d.edges))
    invalid('expected a question, nodes and labeled edges')
  if (d.context!==undefined && !named(d.context)) invalid('expected a short context sentence')
  if (d.direction!==undefined && !['TB','LR'].includes(d.direction)) invalid('direction must be TB or LR')
  const parent=byId.get(owner.parent)?.design.diagram
  // Old specifications contain layout hints. Accept those files as input
  // without requiring them to have the new cross-level bindings.
  const legacy=Object.values(d.nodes).every(n=>n?.at!==undefined) && !d.inputs && !d.outputs
  const cells=new Set()
  for (const [id,node] of Object.entries(d.nodes)) {
    if (!named(id)||!record(node)||node.boundary!==undefined) invalid('invalid box '+id)
    if (node.at!==undefined) {
      if (!Array.isArray(node.at)||node.at.length!==2||!node.at.every(x=>Number.isSafeInteger(x)&&x>=0))
        invalid('invalid position for '+id)
      if (cells.has(node.at.join())) invalid(id+' overlaps another box')
      cells.add(node.at.join())
    }
    if (byId.has(id)) {
      if (id===owner.id||node.label!==undefined) invalid('use the component title for '+id+' or rename the local box')
    } else if (!named(node.label)) invalid('unknown component or missing label for '+id)
    if (node.kind!==undefined&&!roles.includes(node.kind)) invalid('unknown shape for '+id)
    if (node.detail!==undefined&&!named(node.detail)) invalid('invalid detail for '+id)
  }
  for (const id of owner.children) if (!Object.hasOwn(d.nodes,id)) invalid('missing child '+id)
  const diagram=legacy?d:connect(owner,parent,byId,invalid)
  const {nodes,edges,scenarios=[]}=diagram
  if (!edges.length) invalid('no data flows')
  const neighbors=new Map(Object.keys(nodes).map(key=>[key,new Set()]))
  for (const edge of edges) {
    if (!Array.isArray(edge)||edge.length<3||edge.length>4) invalid('expected [from, to, caption]')
    const [from,to,caption,turn='vh']=edge
    if (from===to||!neighbors.has(from)||!neighbors.has(to)||!named(caption))
      invalid('invalid endpoint or caption on '+from+' → '+to)
    if (!['hv','vh','split'].includes(turn)) invalid('unknown turn '+turn)
    neighbors.get(from).add(to)
    neighbors.get(to).add(from)
  }
  const seen=new Set([edges[0][0]])
  for (const id of seen) for (const other of neighbors.get(id)) seen.add(other)
  for (const id of neighbors.keys()) if (!seen.has(id)) invalid('disconnected box '+id)
  // An undirected connection is insufficient if the caller's input can
  // never reach a declared result.
  if (d.inputs && d.outputs) {
    const reachable=new Set(Object.keys(d.inputs))
    for (const id of reachable) for (const [from,to] of edges) if (from===id) reachable.add(to)
    for (const [peer,local] of Object.entries(d.outputs)) {
      if (Object.keys(d.inputs).length && !reachable.has(local)) invalid('no directed route from inputs to '+peer)
    }
  }
  if (!Array.isArray(scenarios)) invalid('expected a list of scenarios')
  for (const s of scenarios) {
    if (![s?.name,s?.given,s?.expect].every(named)||!Array.isArray(s.path)||s.path.length<2)
      invalid('each scenario needs name, given, expect and a path')
    if (s.observed!==undefined&&!named(s.observed)) invalid('invalid observation for '+s.name)
    for (let i=1;i<s.path.length;i++) {
      const from=s.path[i-1],to=s.path[i]
      if (!edges.some(([a,b])=>a===from && b===to)) invalid('impossible scenario path in '+s.name+' at '+from+' → '+to)
    }
  }
  owner.design={...owner.design,diagram}
}
