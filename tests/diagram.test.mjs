import test from 'node:test'
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import fs from 'node:fs'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {arrange} from '../src/diagram.mjs'
import {systemPage} from '../src/system.mjs'

const source=fileURLToPath(new URL('../src/core.mjs',import.meta.url))
const exec=promisify(execFile)

function checkBoundary({frame,tab,boxes,lines,blocked}) {
  assert.equal(blocked,0,'an arrow crosses a label or a box')
  const inside=[]
  const {left,top,width,height}=frame
  for (const box of boxes) {
    const l=box.x-box.width/2, r=l+box.width
    const t=box.y-box.height/2, b=t+box.height
    if (box.boundary) {
      assert.ok(r<left || l>left+width || b<top || t>top+height,'enclosed peer '+box.id)
    } else {
      assert.ok(l>left && r<left+width && t>top && b<top+height,'escaped step '+box.id)
      inside.push(box.id)
    }
  }
  for (const rect of [...boxes,...lines]) {
    assert.ok(Math.abs(rect.x-tab.x)>(rect.width+tab.width)/2 ||
      Math.abs(rect.y-tab.y)>(rect.height+tab.height)/2,'title overlaps a box or caption')
  }
  return inside
}

test('every CORE component opens a connected drawing with a way back to its parent',async()=>{
  const cwd=dirname(dirname(source))
  const {data}=JSON.parse((await exec(process.execPath,[source,'validate','--json'],{cwd})).stdout)
  const html=fs.readFileSync(join(cwd,'.core/index.html'),'utf8')
  assert.equal(html.slice(html.indexOf('\n')+1),systemPage(data),'run ./core view to refresh the diagram')
  assert.equal(data.root,'core')
  assert.deepEqual(data.nodes.find(n=>n.id==='engine.render.svg').spine,['core','engine','engine.render','engine.render.svg'])
  assert.deepEqual(data.nodes.find(n=>n.id==='core').children,['agent','engine'])
  assert.doesNotMatch(html,/<(?:script|article|aside|details|ul|ol|table|button)\b|…/)
  const pages=new Map([...html.matchAll(/<section id="node-([^"]+)">([\s\S]*?)<\/section>/g)].map(([,id,page])=>[id,page]))
  assert.equal(pages.size,data.nodes.length)
  const byId=new Map(data.nodes.map(n=>[n.id,n]))
  for (const n of data.nodes) {
    const page=pages.get(n.id)
    const {nodes,edges}=n.design.diagram
    const drawing=arrange(n.design.diagram,byId,n.title)
    assert.equal(drawing.blocked,0,n.id+' has an arrow through a box or caption')
    assert.equal(drawing.crossings,0,n.id+' has crossing paths')
    assert(!Object.values(nodes).some(box=>box.at))
    if (n.parent) {
      const inside=checkBoundary(drawing)
      assert.ok(page.includes('aria-label="Collapse '+n.title+'"'))
      assert.ok(page.includes('aria-label="Inside '+n.title+'"'))
      if (n.id==='agent.investigate') {
        assert.deepEqual(inside,['entry','trace','owner'])
        assert.deepEqual(drawing.boxes.filter(b=>b.boundary).map(b=>b.id),['request','source','agent.change'])
        assert.match(page,/aria-label="Go to Check the change"/)
      }
      for(const [from,to,label] of byId.get(n.parent).design.diagram.edges) {
        if (from===n.id) assert.ok(edges.some(([,b,c])=>b===to && c===label),n.id+' output '+label)
        if (to===n.id) assert.ok(edges.some(([a,,c])=>a===from && c===label),n.id+' input '+label)
      }
    } else assert.equal(drawing.frame,undefined)
    assert.equal(page.match(/<svg /g)?.length,1,n.id)
    assert.equal(page.match(/class="edge"/g)?.length,edges.length,n.id)
    assert.equal(page.match(/class="box /g)?.length,Object.keys(nodes).length,n.id)
    if (n.parent) assert.ok(page.split('</nav>')[0].includes('href="#node-'+n.parent+'"'),n.id)
    for (const id of n.children) assert.ok(page.split('<svg ')[1].includes('href="#node-'+id+'"'),id)
    for (const [,id] of page.matchAll(/href="#node-([^"]+)"/g)) assert.ok(pages.has(id),id)
  }
  assert.match(pages.get('core'),/Old page stays on disk/)
  assert.match(pages.get('agent'),/aria-label="Expand Trace the request"/)
  assert.match(pages.get('engine.publisher'),/Preserve manual edits/)
  assert.match(pages.get('engine.graph.diagram'),/Reject the drawing/)
})

test('one operation can receive, return or exchange data without framing its caller',()=>{
  for (const direction of ['LR','TB']) for (const boundary of ['From','To','Shared']) {
    const nodes={work:{label:'Update'},client:{label:'Client',boundary}}
    const edges=[]
    if (boundary!=='To') edges.push(['client','work','order'])
    if (boundary!=='From') edges.push(['work','client','receipt'])
    const drawing=arrange({direction,nodes,edges},new Map(),'Warehouse inventory and account reconciliation')
    assert.deepEqual(checkBoundary(drawing),['work'])
    assert.ok(drawing.tab.rows.length>1)
    assert.deepEqual(drawing.lines.map(l=>l.lines[0]),edges.map(e=>e[2]))
  }
})

test('layouts extend along the flow without a row or column limit',()=>{
  const nodes=Object.fromEntries(Array.from({length:9},(_,i)=>['n'+i,{label:'Step '+i}]))
  const edges=Array.from({length:8},(_,i)=>['n'+i,'n'+(i+1),'payload '+i])
  for (const direction of ['LR','TB']) {
    const {width,height,boxes,blocked}=arrange({nodes,edges,direction},new Map())
    const axis=direction==='LR'?'x':'y'
    assert.equal(blocked,0)
    assert.equal(new Set(boxes.map(b=>b[axis])).size,9)
    const span=boxes.reduce((sum,b)=>sum+(direction==='LR'?b.width:b.height),0)
    assert((direction==='LR'?width:height)>span,'allow the complete sequence plus space for its arrows')
    assert(boxes.every((b,i)=>i===0||b[axis]>boxes[i-1][axis]))
  }
})

test('interleaved branches can be grouped without moving scenario labels to a different edge',()=>{
  const nodes=Object.fromEntries(Array.from('abcdefghi',id=>[id,{label:id}]))
  const edges='ab bc ad be bf eh hg de fg gi'.split(' ').map(([a,b])=>[a,b,a+b])
  const drawing=arrange({nodes,edges},new Map())
  assert.equal(drawing.crossings,0)
  assert.equal(drawing.blocked,0)
  assert.deepEqual(drawing.lines.map(e=>e.lines.join()),edges.map(e=>e[2]))
})
