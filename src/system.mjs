import {escape,phrase,promise,draw} from './diagram.mjs'

export function diagramText(graph) {
  const get=id=>graph.nodes.find(n=>n.id===id)
  const lines=[]
  function branch(n,indent) {
    lines.push(indent+n.title+' ['+n.id+']')
    for (const id of n.children) branch(get(id),indent+'  ')
  }
  const root=get(graph.root)
  branch(root,'')
  const diagram=root.design.diagram
  if (diagram) {
    const label=id=>get(id)?.title || diagram.nodes[id].label
    lines.push('',diagram.question)
    for (const [from,to,caption] of diagram.edges)
      lines.push(label(from)+' → '+label(to)+' — '+caption)
  } else {
    lines.push('',promise(root))
    for (const t of graph.transfers)
      lines.push(get(t.from).title+' → '+get(t.to).title+' — '+t.label)
  }
  lines.push('','Open .core/index.html in a browser. Use context <id> to inspect a component.')
  return lines.join('\n')
}

export function focusText({target,ancestors,dependencies,consumers,constraints}) {
  const c=target.contract
  return [[...ancestors,target].map(n=>n.title).join(' / '),promise(target),
    ...[['Receives',c.inputs],['Produces',c.outputs||c.provides],['State',c.state],
      ['How it works',target.design.approach],['Failure',c.error_behavior],['Reason',target.rationale]]
      .filter(([,value])=>value).map(([label,value])=>label+' — '+phrase(value)),
    ...dependencies.map(n=>'Requires '+n.title+' — '+promise(n)),
    ...consumers.map(n=>'Used by '+n.title+' — '+promise(n)),
    c.acceptance_criteria && 'Acceptance — '+phrase(c.acceptance_criteria),
    target.design.verification && 'How to check — '+phrase(target.design.verification),
    constraints && 'Shared rules\n'+constraints].filter(Boolean).join('\n\n')
}

// Existing SGE projects may declare ownership without any runtime flows.
// Draw only declared links in that case. Never invent a call from file order.
function ownership(n) {
  const items=n.children.length?n.children:n.depends_on
  const center={at:[0,0],label:n.title}
  const nodes=Object.assign(Object.create(null),{'@part':center})
  const edges=[]
  items.forEach((id,i)=>{
    nodes[id]={at:[1,i]}
    edges.push(['@part',id,n.children.length?'owns':'requires'])
  })
  if (!items.length) {
    const c=n.contract
    if (c.inputs) {
      nodes['@input']={at:[0,0],label:phrase(c.inputs),kind:'file'}
      center.at=[1,0]
      edges.push(['@input','@part','input'])
    }
    if (c.outputs||c.provides) {
      nodes['@output']={at:[center.at[0]+1,0],label:phrase(c.outputs||c.provides),kind:'file'}
      edges.push(['@part','@output','produces'])
    }
  }
  return {nodes,edges}
}

export function systemPage(graph) {
  const lookup=new Map(graph.nodes.map(n=>[n.id,n]))
  const root=lookup.get(graph.root)
  function page(n) {
    const diagram=n.design.diagram || ownership(n)
    const trail=n.spine.map(id=>{
      const label=escape(lookup.get(id).design.name||lookup.get(id).title)
      return id===n.id?'<b>'+label+'</b>':'<a href="#node-'+id+'">'+label+'</a>'
    }).join('<span> / </span>')
    return `<section id="node-${n.id}"><nav>${trail}</nav>
<h1>${escape(diagram.question || n.title)}</h1>
<input class="fit" type="checkbox" id="fit-${n.id}"><label for="fit-${n.id}">Fit diagram</label>
<div class="canvas">${draw(n,diagram,lookup)}</div></section>`
  }
  const screens=graph.nodes.filter(n=>n!==root).concat(root).map(page)
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';base-uri 'none';form-action 'none'">
<title>${escape(root.title)}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#fafbf9;color:#172e38;font-family:system-ui,Arial,sans-serif}
section{display:none;margin:auto;max-width:1440px;padding:30px 4vw 16px}
section:last-of-type nav{display:none}section:last-of-type,section:target{display:block}section:target~section:last-of-type{display:none}
nav{font-size:15px;letter-spacing:.02em}nav a{color:#006f67;text-underline-offset:4px}nav span{color:#899b9d;margin:0 7px}
h1{margin:12px 0 20px;font-size:32px;font-size:clamp(22px,2.5vw,36px);line-height:1.2;letter-spacing:-.035em}
.canvas{overflow:auto}svg{display:block;width:100%;height:auto;max-height:calc(100vh - 142px);margin:auto}
.fit,label{display:none}
@media(max-width:1090px){
  .fit,label{display:inline-block;color:#006f67;cursor:pointer;font-size:15px;accent-color:#006f67}
  label{padding:5px 6px}.fit:checked~.canvas svg{min-width:0!important;min-height:0!important}
}
text{text-anchor:middle;font-family:Arial,sans-serif;fill:#19343c}
.title{font-size:18px;font-weight:700}.detail{font-size:15px;fill:#465f67}
.box{stroke:#91a6ac;stroke-width:1.6;fill:white}.box text{stroke:none}
.actor{stroke:#94a2b6;fill:#ecf1f6}.file{fill:#e3f4ed;stroke:#54a993}
.part{fill:#124750;stroke:#124750}.part .title{fill:white}.part .detail{fill:#d5efed}
.zoom{fill:none;stroke:#8cf2cf;stroke-width:2}svg a{cursor:pointer}
svg a:hover .part,svg a:focus .part{stroke:#069a87;fill:#006c65;stroke-width:3}
.decision{fill:#fff4d9;stroke:#d3a04d}.stop{fill:#fff1ee;stroke:#d88a78}.stop .title{fill:#913629}
.edge path{fill:none;stroke:#4f6b73;stroke-width:2.1}.caption{font-size:15px;fill:#314e56;paint-order:stroke;stroke:#fafbf9;stroke-width:7;stroke-linejoin:round}
@media(max-width:820px){section{padding:20px 15px}nav{font-size:14px}h1{font-size:23px;margin-bottom:8px}}
</style></head><body>
<svg style="position:absolute;width:0;height:0;min-width:0" aria-hidden="true"><defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#4f6b73"/></marker></defs></svg>
${screens.join('\n')}
</body></html>`
}
