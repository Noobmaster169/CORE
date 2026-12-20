// Compute the drawing at build time. The offline document only needs SVG and CSS.
import {Graph,layout} from './vendor/dagre.mjs'

export const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const phrase=value=>Array.isArray(value)?value.map(phrase).join(' '):
  value && typeof value==='object'?Object.entries(value).map(([k,v])=>k+' — '+phrase(v)).join(' '):String(value??'')
export const promise=n=>phrase(n.contract.purpose || n.contract.provides)

const labels={action:'Process',actor:'Actor',file:'Document',store:'Store',read:'Read',write:'Write',
  transform:'Transform',decision:'Decision',display:'Display',stop:'Stop',part:'Component'}
const icons={
  action:'M2 8h12M9 3l5 5-5 5',actor:'M2 15a6 6 0 0 1 12 0M11 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  file:'M3 1h6l4 4v10H3zM9 1v5h4M6 9h4M6 12h4',store:'M1 4a7 3 0 1 0 14 0 7 3 0 1 0-14 0v8a7 3 0 0 0 14 0V4M1 8a7 3 0 0 0 14 0',
  read:'M11 6a5 5 0 1 1-10 0 5 5 0 1 1 10 0M10 10l5 5',write:'M2 11L12 1l3 3-10 10-4 1zM10 3l3 3',
  transform:'M1 5h13l-3-3M15 11H2l3 3',decision:'M8 1l7 7-7 7-7-7z',
  display:'M1 2h14v10H1zM8 12v3M5 15h6',stop:'M4 1h8l3 3v8l-3 3H4l-3-3V4zM5 8h6',
  part:'M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 10h5v5h-5z'
}

// Reserve space for the labels before ranking the graph, including long words.
function wrap(value,limit) {
  const lines=[]
  for (const word of String(value).trim().split(/\s+/)) {
    const last=lines.length-1
    if (last>=0 && lines[last].length+1+word.length<=limit) lines[last]+=' '+word
    else for (let i=0;i<word.length;i+=limit) lines.push(word.slice(i,i+limit))
  }
  return lines
}
function text(lines,x,y,cls,step) {
  return lines.map((line,i)=>`<text class="${cls}" x="${x}" y="${y+i*step}">${escape(line)}</text>`).join('')
}
function measure(id,node,part) {
  const kind=node.kind || (part?'part':'action')
  const label=part?.title || node.label
  const title=wrap(label,23)
  const detail=node.detail?wrap(node.detail,30):[]
  const role=node.boundary || labels[kind]
  const width=Math.max(222,...title.map(l=>l.length*10.5+44),...detail.map(l=>l.length*8.2+44))
  const height=48+title.length*22+detail.length*18+(kind==='store'?20:0)
  return {id,kind,role,label,title,detail,width,height,link:!!part,boundary:node.boundary}
}

function outline(kind,w,h) {
  if (kind==='decision') return `<path d="M16 0 H${w-16} L${w} ${h/2} ${w-16} ${h} H16 L0 ${h/2}Z"/>`
  if (kind==='store') return `<path d="M0 10 Q0 0 ${w/2} 0 T${w} 10 V${h-10} Q${w} ${h} ${w/2} ${h} T0 ${h-10}Z M0 10 Q0 20 ${w/2} 20 T${w} 10"/>`
  if (kind==='file') return `<path d="M0 0 H${w-18} L${w} 18 V${h} H0Z M${w-18} 0 V18 H${w}"/>`
  return `<rect width="${w}" height="${h}" rx="${kind==='actor'?h/2:12}"/>`
}

function shape(b,i,child) {
  const {width:w,height:h,kind,role,id,title,detail,link,x,y,boundary}=b
  const line=kind==='store'?41:24
  const iconX=w/2-role.length*3.8-14
  const glyph=child?'h13 m-6.5 -6.5 v13':'h11 v11 m0 -11 -11 11'
  const marker=link?`<path class="more" d="M${w-35} ${line-(child?4:9)} ${glyph}"/>`:''
  const content=`<g class="box ${kind}${link?' linked':''}${boundary?' peer':''}" data-box="${i}" transform="translate(${x-w/2} ${y-h/2})">
<g class="outline">${outline(kind,w,h)}</g>
<path class="symbol" transform="translate(${iconX} ${line-12}) scale(.87)" d="${icons[kind]}"/>
<text class="role" x="${w/2+10}" y="${line}">${escape(role.toUpperCase())}</text>${marker}
${text(title,w/2,line+25,'title',22)}${text(detail,w/2,line+title.length*22+24,'detail',18)}</g>`
  return link?`<a href="#node-${id}" xlink:href="./index.html#node-${id}" aria-label="${child?'Expand':'Go to'} ${escape(b.label)}">${content}</a>`:content
}

function route({points}) {
  let d='M'+points[0].x+' '+points[0].y
  for (let i=1;i<points.length-1;i++) {
    const p=points[i]
    const near=q=>{
      const k=Math.min(.45,16/(Math.hypot(q.x-p.x,q.y-p.y)||1))
      return [p.x+k*(q.x-p.x),p.y+k*(q.y-p.y)].join(' ')
    }
    d+=' L'+near(points[i-1])+' Q'+p.x+' '+p.y+' '+near(points[i+1])
  }
  const last=points.at(-1)
  return d+' L'+last.x+' '+last.y
}
function caption(e,i) {
  const {lines,x,y,width:w,height:h}=e
  return `<g class="tag" data-line="${i}"><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="6"/>${text(lines,x,y-(lines.length-1)*8.5+5,'caption',17)}</g>`
}

// Prefer a clear route over a compact layout. Dagre breaks ties using
// insertion order, so another ordering can eliminate a crossing.
function intersects(a,b,box) {
  let lo=0,hi=1
  for (const [axis,size] of [['x','width'],['y','height']]) {
    const half=box[size]/2-0.5
    const delta=b[axis]-a[axis]
    const center=box[axis]-a[axis]
    if (!delta) {
      if (Math.abs(center)>half) return false
    } else {
      lo=Math.max(lo,center/delta-half/Math.abs(delta))
      hi=Math.min(hi,center/delta+half/Math.abs(delta))
    }
  }
  return lo<hi
}
const side=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
function conflicts({boxes,lines,tab}) {
  let blocked=0,crossings=0
  const segments=[]
  for (const line of lines) {
    const points=line.points
    for (let i=1;i<points.length;i++) {
      const a=points[i-1],b=points[i]
      if (tab && intersects(a,b,tab)) blocked++
      for (const r of boxes) if (intersects(a,b,r)) blocked++
      for (const r of lines) if (r!==line&&intersects(a,b,r)) blocked++
      for (const [c,d] of segments) {
        if (side(a,b,c)*side(a,b,d)<0 && side(c,d,a)*side(c,d,b)<0) crossings++
      }
      segments.push([a,b])
    }
  }
  return {blocked,crossings}
}

export function arrange({nodes,edges,direction='TB'},lookup,title) {
  // Internal keys insulate the layout library from arbitrary project IDs.
  const entries=Object.entries(nodes)
  // Only the checker can mark a box as inherited. Give the local operations
  // their own region, keeping the incoming and outgoing peers outside it.
  const framed=entries.some(([,node])=>node.boundary)
  const keys=new Map(entries.map(([id],i)=>[id,'b'+i]))
  const refs=edges.map(([from,to],i)=>({v:keys.get(from),w:keys.get(to),name:'e'+i}))
  const order=[...refs.keys()]
  function candidate(reverseNodes=false,edgeOrder=order,align) {
    const graph=new Graph({multigraph:true,compound:framed}).setGraph({
      rankdir:direction,align,ranksep:framed?36:52,nodesep:36,edgesep:22,marginx:18,marginy:framed?3:14
    })
    if (framed) graph.setNode('inside',{})
    for (const [id,node] of reverseNodes?entries.toReversed():entries) {
      graph.setNode(keys.get(id),measure(id,node,lookup.get(id)))
      if (framed) graph.setParent(keys.get(id),node.boundary || 'inside')
    }
    for (const i of edgeOrder) {
      const lines=wrap(edges[i][2],direction==='LR'?18:26)
      graph.setEdge(refs[i],{width:Math.max(...lines.map(l=>l.length))*8.3+20,height:lines.length*17+6,labelpos:'c',lines})
    }
    layout(graph)
    const result={...graph.graph(),boxes:[...keys.values()].map(k=>graph.node(k)),lines:refs.map(e=>graph.edge(e))}
    if (framed) frameLayout(result,graph.node('inside'),direction,title)
    return Object.assign(result,conflicts(result))
  }
  let best=candidate()
  if (!best.blocked && !best.crossings) return best
  // Keep outgoing branches together even if a contract lists their edges
  // interleaved with other paths. Keep the original IDs for scenario selection.
  const index=new Map(entries.map(([id],i)=>[id,i]))
  const grouped=order.toSorted((a,b)=>index.get(edges[a][0])-index.get(edges[b][0]))
  const reversed=order.toReversed()
  for (const options of [[true],[false,grouped],[false,reversed],[true,reversed],[false,order,'UL'],[false,order,'UR']]) {
    if (!best.blocked && !best.crossings) break
    const alt=candidate(...options)
    if (alt.blocked<best.blocked || (alt.blocked===best.blocked && alt.crossings<best.crossings)) best=alt
  }
  return best
}

// The local title must fit between the sides in a horizontal layout. Growing
// the frame sideways there would incorrectly enclose a neighboring component.
function tabSize(title,limit) {
  const extent=row=>Array.from(row).reduce((sum,c)=>sum+(/[il .,'!]/.test(c)?5:/[MW]|[^\x00-\x7F]/.test(c)?17:/[A-Zmw]/.test(c)?13:10),0)
  for (let size=26;size>0;size--) {
    const rows=wrap(title,size)
    const width=56+Math.max(0,...rows.map(extent))
    if (width<=limit || size===1) return {rows,width,height:36+Math.max(0,rows.length-1)*21}
  }
}

// Stretch incoming arrows where they cross the border. The title occupies
// an opening between them, leaving each path to its own destination intact.
function frameLayout(drawing,region,direction,title='') {
  const {boxes,lines}=drawing
  const vertical=direction==='TB'
  const tab=tabSize(title,vertical?Infinity:region.width-32)
  const {width,height}=tab
  const top=region.y-region.height/2
  let left=region.x-region.width/2
  const right=left+region.width
  const slots=[left,right]
  if (vertical) {
    for (const item of [...boxes,...lines]) if (item.y>top) item.y+=height
    for (const line of lines) {
      const points=[]
      for (const p of line.points) {
        if (Math.abs(p.y-top)<0.01) {
          if (p.x>left && p.x<right) slots.push(p.x)
          const lower={x:p.x,y:p.y+height}
          if (points.at(-1)?.y>top) points.push(lower,p)
          else points.push(p,lower)
        } else points.push(p.y>top?{x:p.x,y:p.y+height}:p)
      }
      line.points=points
    }
    drawing.height+=height
  }
  slots.sort((a,b)=>a-b)
  const positions=[]
  for (let i=1;i<slots.length;i++) {
    if (slots[i]-slots[i-1]>=width+32) positions.push((slots[i-1]+slots[i])/2)
  }
  let center=positions.sort((a,b)=>Math.abs(a-region.x)-Math.abs(b-region.x))[0]
  if (center===undefined) {
    left=slots[1]-width-32
    center=left+width/2+16
  }
  const y=top+(vertical?height/2:-height/2)
  drawing.frame={left,top:y,width:right-left,height:region.height+height/2}
  drawing.tab={x:center,y,...tab}
}

function enclosure({frame,tab},n,lookup) {
  const {x,y,width:w,height:h,rows}=tab
  const parent=lookup.get(n.parent)
  const kind=parent.design.diagram.nodes[n.id].kind || 'part'
  const control=`<a class="collapse" data-tone="${kind}" href="#node-${n.parent}" xlink:href="./index.html#node-${n.parent}" aria-label="Collapse ${escape(n.title)}">
<title>Collapse ${escape(n.title)} · Return to ${escape(parent.title)}</title>
<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="9"/>
<path d="M${-w/2+14} 0 h13"/>${text(rows,12,6-(rows.length-1)*10.5,'name',21)}</g></a>`
  const backdrop=`<rect class="frame" data-tone="${kind}" x="${frame.left}" y="${frame.top}" width="${frame.width}" height="${frame.height}" rx="20"/>`
  return {backdrop,control}
}

export function draw(n,diagram,lookup) {
  const drawing=arrange(diagram,lookup,n.title)
  const {width,height,boxes,lines}=drawing
  const frame=drawing.frame && enclosure(drawing,n,lookup)
  const x=frame?Math.min(0,drawing.frame.left-18):0, y=frame?Math.min(0,drawing.tab.y-drawing.tab.height/2-8):0
  const local=[],peers=[]
  boxes.forEach((b,i)=>{
    const child=lookup.get(b.id)
    const expandable=child?.parent===n.id && Object.values(child.design.diagram?.nodes||{}).some(node=>node.boundary)
    const group=b.boundary?peers:local
    group.push(shape(b,i,expandable))
  })
  const group=frame?`<g role="group" aria-label="Inside ${escape(n.title)}">${local.join('\n')}</g>
${peers.join('\n')}`:local.join('\n')
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${x} ${y} ${width-x} ${height-y}" width="${Math.ceil(width-x)}" preserveAspectRatio="xMidYMin meet" role="group" aria-label="${escape(n.title)}">
${frame?.backdrop||''}
${lines.map((e,i)=>`<g class="edge" data-line="${i}"><path d="${route(e)}" marker-end="url(#tip)"/></g>`).join('\n')}
${lines.map(caption).join('\n')}
${group}
${frame?.control||''}
</svg>`
}
