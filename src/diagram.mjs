// Draw a single level. All positions are grid cells, never raw SVG from a project.
export const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const phrase=value=>Array.isArray(value)?value.map(phrase).join(' '):
  value && typeof value==='object'?Object.entries(value).map(([k,v])=>k+' — '+phrase(v)).join(' '):String(value??'')
export const promise=n=>phrase(n.contract.purpose || n.contract.provides)

const width=276, height=94, dx=436,dy=184
const inset=20
const cx=i=>inset+width/2+i*dx
const cy=i=>inset+height/2+i*dy
function wrap(value,limit,maxLines) {
  const lines=[]
  const words=String(value).trim().split(/\s+/)
  const chunk=new RegExp('.{1,'+limit+'}','gu')
  for (const word of words.flatMap(word=>word.match(chunk)||[])) {
    const i=lines.length-1
    if (i<0 || lines[i].length+1+word.length>limit) lines.push(word)
    else lines[i]+=' '+word
  }
  if (lines.length>maxLines) {
    lines.length=maxLines
    lines[maxLines-1]=lines[maxLines-1].slice(0,limit-1)+'…'
  }
  return lines
}
function text(lines,x,y,cls,step=18) {
  return lines.map((line,i)=>`<text class="${cls}" x="${x}" y="${y+i*step}">${escape(line)}</text>`).join('')
}

function shape(id,node,part) {
  const [col,row]=node.at
  const x=cx(col), y=cy(row)
  const kind=part?'part':node.kind||'action'
  const title=part?.title||node.label
  const lines=wrap(title,24,node.detail?2:3)
  const subtitle=node.detail?wrap(node.detail,31,4-lines.length):[]
  const top=y-(lines.length*22+subtitle.length*18)/2+16
  const block=kind==='decision'
    ? '<path d="M-116 -47 H116 L145 0 116 47 H-116 L-145 0 Z"/>'
    : kind==='file'
      ? '<path d="M-137 -46 H113 L137 -22 V46 H-137 Z"/><path d="M113 -46 V-22 H137" fill="none"/>'
      : '<rect x="-138" y="-47" width="276" height="94" rx="'+(kind==='actor'?46:13)+'"/>'
  const marker=part?'<path class="zoom" d="M108 -28 h12 v12 M120 -28 l-12 12"/>':''
  const full=[...lines,...subtitle].some(line=>line.endsWith('…'))
    ? '<title>'+escape([title,node.detail].filter(Boolean).join(' — '))+'</title>':''
  const content=`<g class="box ${kind}">${full}<g transform="translate(${x} ${y})">${block}${marker}</g>${text(lines,x,top,'title',22)}${text(subtitle,x,top+lines.length*22+1,'detail')}</g>`
  // Older WebKit treats a bare SVG fragment as an animation target.
  return part?`<a href="#node-${id}" xlink:href="./index.html#node-${id}" aria-label="Inside ${escape(title)}">${content}</a>`:content
}

// Straight links use the gap between cells. A turn runs through an empty
// corner, with the label on its horizontal segment.
function arrow(nodes,[from,to,caption,turn='vh'],paired) {
  const a=nodes[from],b=nodes[to]
  const [x1,y1]=[cx(a.at[0]),cy(a.at[1])]
  const [x2,y2]=[cx(b.at[0]),cy(b.at[1])]
  const sx=Math.sign(x2-x1),sy=Math.sign(y2-y1)
  const w=n=>n.kind==='decision'?146:139
  const bend=sx && sy
  const firstX=!sy || (bend && turn==='hv')
  const lastX=!sy || (bend && turn==='vh')
  const offset=turn==='split'?sx*84:0
  // Give requests and replies separate lines and labels.
  const laneX=paired&&!sx?sy*68:0
  const laneY=paired&&!sy?-sx*20:0
  const ax=x1+(firstX?sx*w(a):offset)+laneX, ay=y1+(firstX?0:sy*48)+laneY
  const bx=x2-(lastX?sx*(w(b)+3):offset)+laneX, by=y2-(lastX?0:sy*51)+laneY
  let d='M'+ax+' '+ay
  const mid=(y1+y2)/2
  if (bend && turn==='split') {
    d+=` V${mid-sy*12} Q${ax} ${mid} ${ax+sx*12} ${mid} H${bx-sx*12} Q${bx} ${mid} ${bx} ${mid+sy*12}`
  } else if (bend) {
    d+=firstX?` H${bx-sx*12} Q${bx} ${ay} ${bx} ${ay+sy*12}`:` V${by-sy*12} Q${ax} ${by} ${ax+sx*12} ${by}`
  }
  d+=' L'+bx+' '+by
  const lines=wrap(caption,laneX?14:sx?18:26,2)
  const x=(ax+bx)/2
  const horizontalY=turn==='split'?mid:firstX?ay:by
  const y=laneY>0?horizontalY+20:sx?horizontalY-10-(lines.length-1)*17:(ay+by)/2+5-(lines.length-1)*8.5
  const gap=sx?'':`<rect x="${x-10}" y="${y-15}" width="20" height="${lines.length*17+3}" fill="#fafbf9"/>`
  return `<g class="edge" aria-label="${escape(caption)}"><path d="${d}" marker-end="url(#tip)"/>${gap}${text(lines,x,y,'caption',17)}</g>`
}

export function draw(n,diagram,lookup) {
  const {nodes,edges}=diagram
  const cells=Object.values(nodes)
  const pairs=new Set(edges.map(([from,to])=>JSON.stringify([from,to])))
  const w=cx(Math.max(...cells.map(b=>b.at[0])))+width/2+inset
  const h=cy(Math.max(...cells.map(b=>b.at[1])))+height/2+inset
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" style="min-width:${Math.ceil(.84*w)}px;max-width:${Math.ceil(1.15*w)}px;min-height:${Math.ceil(.84*h)}px" role="group" aria-label="${escape(n.title)}">
${edges.map(e=>arrow(nodes,e,pairs.has(JSON.stringify([e[1],e[0]])))).join('\n')}
${Object.entries(nodes).map(([key,b])=>shape(key,b,lookup.get(key))).join('\n')}
</svg>`
}
