import test from 'node:test'
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import fs from 'node:fs'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {systemPage} from '../src/system.mjs'

const source=fileURLToPath(new URL('../src/core.mjs',import.meta.url))
const exec=promisify(execFile)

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
  for (const n of data.nodes) {
    const page=pages.get(n.id)
    const {nodes,edges}=n.design.diagram
    assert.equal(page.match(/<svg /g)?.length,1,n.id)
    assert.equal(page.match(/class="edge"/g)?.length,edges.length,n.id)
    assert.equal(page.match(/class="box /g)?.length,Object.keys(nodes).length,n.id)
    if (n.parent) assert.ok(page.split('</nav>')[0].includes('href="#node-'+n.parent+'"'),n.id)
    for (const id of n.children) assert.ok(page.split('<svg ')[1].includes('href="#node-'+id+'"'),id)
    for (const [,id] of page.matchAll(/href="#node-([^"]+)"/g)) assert.ok(pages.has(id),id)
  }
  assert.match(pages.get('core'),/Old page stays on disk/)
  assert.match(pages.get('engine.publisher'),/Keep the edited page/)
  assert.match(pages.get('engine.graph.diagram'),/Reject the layout/)
})
