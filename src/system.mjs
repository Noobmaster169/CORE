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
  const nodes=Object.assign(Object.create(null),{'@part':{label:n.title}})
  const edges=[]
  items.forEach(id=>{
    nodes[id]={}
    edges.push(['@part',id,n.children.length?'owns':'requires'])
  })
  if (!items.length) {
    const c=n.contract
    if (c.inputs) {
      nodes['@input']={label:phrase(c.inputs),kind:'file'}
      edges.push(['@input','@part','input'])
    }
    if (c.outputs||c.provides) {
      nodes['@output']={label:phrase(c.outputs||c.provides),kind:'file'}
      edges.push(['@part','@output','produces'])
    }
  }
  return {nodes,edges}
}

// Cases refer to real directed paths. Nothing about the test harness becomes
// a runtime node. Radio buttons keep the standalone page usable without JS.
function cases(diagram,prefix,styles,lookup) {
  const {scenarios=[],nodes,edges}=diagram
  if (!scenarios.length) return ''
  const ids=Object.keys(nodes)
  const covered=new Set()
  const choices=['All paths',...scenarios.map(s=>s.name)].map((name,i)=>
    `<input type="radio" name="${prefix}" id="${prefix}-${i}" ${i?'':'checked'}><label for="${prefix}-${i}">${escape(name)}</label>`)
  const results=scenarios.map((s,i)=>{
    const selected='#'+prefix+'-'+(i+1)+':checked~'
    const onPath=(a,b)=>s.path.some((id,j)=>j && id===b && s.path[j-1]===a)
    const hidden=[]
    ids.forEach((id,j)=>{if (!s.path.includes(id)) hidden.push('[data-box="'+j+'"]')})
    edges.forEach(([a,b],j)=>{
      if (onPath(a,b)) covered.add(j)
      else hidden.push('[data-line="'+j+'"]')
    })
    if (hidden.length) styles.push(hidden.map(selector=>selected+'.canvas '+selector).join(',')+'{opacity:.19}')
    styles.push(selected+'.result.r'+i+'{display:block}')
    const observation=s.observed?`<b>Observed</b> ${escape(s.observed)}`:'No observation recorded'
    return `<div class="result r${i}"><span><b>Given</b> ${escape(s.given)}</span><span><b>Expected</b> ${escape(s.expect)}</span><span>${observation}</span></div>`
  })
  const gaps=edges.filter(([a],j)=>nodes[a].kind==='decision'&&!covered.has(j))
  if (gaps.length) {
    styles.push('#'+prefix+'-0:not(:checked)~.gap{display:block}')
    results.push('<div class="gap">No scenario covers '+gaps.map(([a,,label])=>escape(nodes[a].label||lookup.get(a)?.title||a)+' → '+escape(label)).join(' · ')+'</div>')
  }
  return choices.join('')+results.join('')
}

export function systemPage(graph) {
  const lookup=new Map(graph.nodes.map(n=>[n.id,n]))
  const root=lookup.get(graph.root)
  const styles=[]
  function page(n,i) {
    const diagram=n.design.diagram || ownership(n)
    const trail=n.spine.map(id=>{
      const label=escape(lookup.get(id).design.name||lookup.get(id).title)
      return id===n.id?'<b>'+label+'</b>':'<a href="#node-'+id+'">'+label+'</a>'
    }).join('<span> / </span>')
    const context=diagram.context || (n!==root?promise(n):'')
    return `<section id="node-${n.id}"><nav>${trail}</nav>
<h1>${escape(diagram.question || n.title)}</h1>
${context?'<p>'+escape(context)+'</p>':''}
<input class="fit" type="checkbox" id="fit-${i}"><label for="fit-${i}"><span>Fit diagram</span><span>Full size</span></label>
${cases(diagram,'case'+i,styles,lookup)}
<div class="canvas" tabindex="0">${draw(n,diagram,lookup)}</div></section>`
  }
  const screens=graph.nodes.filter(n=>n!==root).concat(root).map(page)
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';base-uri 'none';form-action 'none'">
<title>${escape(root.title)}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#fbfcfe;color:#162b3e;font-family:system-ui,Arial,sans-serif}
section{display:none;position:relative;padding:20px 3vw 24px;text-align:center;height:100vh;height:100dvh;overflow:auto;scrollbar-gutter:stable both-edges}
section:last-of-type nav{display:none}section:last-of-type,section:target{display:block}section:target~section:last-of-type{display:none}
nav{font-size:14px;position:sticky;top:0;z-index:1;background:#fbfcfe;padding:9px 0;margin:-9px 0}
nav a{color:#076658;text-underline-offset:4px}nav span{color:#899b9d;margin:0 7px}
h1{margin:10px 0;font-size:29px;font-size:clamp(22px,2.2vw,32px);line-height:1.2;letter-spacing:-.03em}
p{margin:0 auto 12px;max-width:82ch;font-size:16px;line-height:1.45;color:#46596b}
input{position:absolute;opacity:0;width:1px;height:1px}
label{display:inline-block;cursor:pointer;font-size:14px;margin:3px;padding:7px 13px;background:white;border:1px solid #bfd0dc;border-radius:18px;color:#304c62}
input:checked+label{background:#16435b;color:white;border-color:#16435b}
input:focus-visible+label,label:hover{outline:2px solid #2a9d8f;outline-offset:2px}
.fit+label{float:right;margin-left:12px}.result,.gap{display:none;clear:both;font-size:15px;line-height:1.5;margin:10px auto;max-width:1120px}
.result span{display:inline-block;margin:0 10px}.result b{margin-right:4px;color:#116056}.gap{color:#8e481a}
.canvas{clear:both;overflow:auto;margin:12px auto 0;border-top:1px solid #dce5ee;padding-top:10px}
.canvas svg{display:block;margin:auto}
.fit+label span+span{display:none}
@media(min-width:820px){
  nav{padding-inline:125px}
  .fit+label{position:absolute;right:3vw;top:10px;z-index:2}
  section:last-of-type h1{padding-inline:120px}
}
@media(min-width:1001px){.fit:checked~.canvas svg{width:100%;height:auto;max-height:calc(100vh - 235px)}}
@media(max-width:1000px){
  .fit+label span:first-child{display:none}.fit+label span+span{display:inline}
  .fit:not(:checked)~.canvas svg{max-width:100%;height:auto}
}
text{text-anchor:middle;font-family:Arial,sans-serif;fill:#172e42;stroke:none}
.title{font-size:17px;font-weight:700}.detail{font-size:14px;fill:#42596c}
.box,[data-tone=action]{color:#465570;fill:white;stroke:#8294a9;stroke-width:1.4}
.role{font-size:11px;font-weight:700;letter-spacing:1.2px;fill:currentColor}
.symbol,.more{stroke:currentColor;stroke-width:1.8;fill:none;stroke-linecap:round;stroke-linejoin:round}
.actor,[data-tone=actor]{color:#425572;fill:#edf2fa;stroke:#889db8}
.read,[data-tone=read]{color:#215dae;fill:#edf6ff;stroke:#77a2da}
.file,.store,[data-tone=store],[data-tone=file]{color:#0a7166;fill:#e3f6f0;stroke:#53a796}
.write,[data-tone=write]{color:#6951aa;fill:#f4f0ff;stroke:#9c84db}
.transform,.part,[data-tone=part],[data-tone=transform]{color:#185e85;fill:#e8f5fc;stroke:#5098bb}
.display,[data-tone=display]{color:#166835;fill:#e8f7e9;stroke:#69ac7c}
.decision,[data-tone=decision]{color:#995510;fill:#fff4d8;stroke:#d49c39}
.stop,[data-tone=stop]{color:#a73925;fill:#fff0ed;stroke:#ce735e}
.linked .outline{stroke:currentColor;stroke-width:2.3}.linked .title{fill:currentColor}
.peer{color:#486176;fill:#f2f5f8;stroke:#a3b3bf}
.peer .title{fill:#334d62}
.peer.linked .outline{stroke-width:1.7}
.frame{stroke:currentColor;stroke-width:2;fill-opacity:.5}
.collapse rect{fill:currentColor;stroke:none}
.collapse path{stroke:white;stroke-width:2.4;stroke-linecap:round}
.collapse text{fill:white;stroke:none;font-size:17px;font-weight:bold}
.collapse:hover rect,.collapse:focus rect{fill:#102c40}
@media(prefers-reduced-motion:no-preference){
  section:target .frame{animation:open .22s ease-out}
  @keyframes open{from{fill-opacity:1;stroke-width:4}}
}
svg a{cursor:pointer}svg a:hover .outline,svg a:focus .outline{stroke:#0b2534;stroke-width:3.5}
.edge path{fill:none;stroke:#597386;stroke-width:2}
.tag rect{fill:#fbfcfe}.caption{font-size:14px;fill:#354d62}
@media(max-width:690px){section{padding:14px 10px}nav{font-size:13px}h1{font-size:22px}.fit+label{float:none;margin-left:3px}label{font-size:13px;padding:6px 10px}p{font-size:14px}}
${styles.join('\n')}
</style></head><body>
<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#597386"/></marker></defs></svg>
${screens.join('\n')}
</body></html>`
}
