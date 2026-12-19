// Diagram arrows can form loops even though ownership and dependencies cannot.
// Check each view before publishing the page.
export function checkDiagram(owner,byId,fail) {
  const {diagram}=owner.design
  if (diagram===undefined) return
  const invalid=reason=>fail('Invalid diagram for '+owner.id+' — '+reason)
  const named=value=>typeof value==='string' && value.trim()
  const {question,nodes,edges}=diagram??{}
  if (!named(question)||!nodes||typeof nodes!=='object'||Array.isArray(nodes)||!Array.isArray(edges)||!edges.length)
    invalid('expected a question, nodes and labeled edges')
  const cells=new Map(), neighbors=new Map()
  for (const [id,node] of Object.entries(nodes)) {
    if (!named(id)||!Array.isArray(node?.at)||node.at.length!==2||
        !node.at.every(x=>Number.isSafeInteger(x)&&x>=0&&x<100))
      invalid('invalid position for '+id)
    const cell=node.at.join(',')
    if (cells.has(cell)) invalid(id+' overlaps '+cells.get(cell))
    cells.set(cell,id)
    neighbors.set(id,new Set())
    if (byId.has(id)) {
      if (owner.id===id || node.label!==undefined || node.kind!==undefined)
        invalid('use the component title for '+id+' or give a local box another ID')
    } else if (!named(node.label)) invalid('unknown component or missing label for '+id)
    if (node.kind!==undefined && !['actor','file','decision','stop','action'].includes(node.kind))
      invalid('unknown shape for '+id)
    if (node.detail!==undefined && !named(node.detail)) invalid('invalid detail for '+id)
  }
  for (const id of owner.children) if (!neighbors.has(id)) invalid('missing child '+id)
  for (const edge of edges) {
    if (!Array.isArray(edge)||edge.length<3||edge.length>4) invalid('expected [from, to, caption, optional turn]')
    const [from,to,caption,turn='vh']=edge
    if (from===to||!neighbors.has(from)||!neighbors.has(to)||!named(caption))
      invalid('invalid endpoint or caption on '+from+' → '+to)
    if (!['hv','vh','split'].includes(turn)) invalid('unknown turn '+turn)
    neighbors.get(from).add(to)
    neighbors.get(to).add(from)
    const [a,b]=nodes[from].at,[x,y]=nodes[to].at
    const mid=(b+y)/2
    if (turn==='split' && (a===x || Math.abs(y-b)!==1)) invalid('split needs adjacent rows and different columns')
    // A turn goes through an empty corner or through the gap between rows.
    const row=turn==='hv'?b:turn==='vh'?y:mid
    const between=(v,l,r)=>v>=Math.min(l,r)&&v<=Math.max(l,r)
    for (const [id,{at:[col,line]}] of Object.entries(nodes)) {
      if (id===from||id===to) continue
      if ((col===a && between(line,b,row)) || (col===x && between(line,row,y)) ||
          (line===row && between(col,a,x))) invalid(from+' → '+to+' crosses '+id)
    }
  }
  const seen=new Set([edges[0][0]])
  for (const id of seen) for (const other of neighbors.get(id)) seen.add(other)
  for (const id of neighbors.keys()) if (!seen.has(id)) invalid('disconnected box '+id)
}
