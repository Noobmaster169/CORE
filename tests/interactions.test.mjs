import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {design,buildWalkthroughs} from './walkthroughs.mjs'

// Run the generated page's real event handlers without a browser or network.
class Element {
  children=[]
  textContent=''
  setAttribute(name,value){this[name]=value}
  append(child){this.children.push(child)}
  replaceChildren(){this.children=[]}
  get text(){return this.textContent+' '+this.children.map(c=>c.text).join(' ')}
}
test('navigate a handoff and compare two different causes of an unknown sale',async t=>{
  const project=fs.mkdtempSync(join(tmpdir(),'core-diagram-'))
  t.after(()=>fs.rmSync(project,{recursive:true,force:true}))
  const html=fs.readFileSync(await buildWalkthroughs(project),'utf8')
  const nodes=Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],new Element()]))
  const document={getElementById:id=>nodes[id],createElement:()=>new Element(),activeElement:new Element()}
  const window={},location={hash:''}
  vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],{document,location,window,innerWidth:1300},{timeout:2000})
  const click=(id,label)=>nodes[id].children.find(n=>n.text.includes(label)).onclick()
  assert.match(nodes.question.text,/run CORE/)
  click('flows','Replay a purchase')
  click('cases','Reply lost')
  assert.match(nodes.result.text,/one sale/)
  click('graph','Plan store')
  click('tabs','Code')
  assert.match(nodes.details.text,/identity TEXT UNIQUE/)
  click('graph','Pending sale')
  assert.match(nodes.details.text,/oldest pending row/)
  click('cases','Stop before send')
  assert.match(nodes.result.text,/zero sales/)
  click('cases','Defective control')
  assert.match(nodes.result.text,/14 units/)
  nodes.search.value='store.ts'
  nodes.search.oninput()
  click('searchResults','Plan store')
  click('tabs','Behavior')
  assert.match(nodes.details.text,/Two equal fills/)
  for(const flow of design.flows){
    click('flows',flow.name)
    for(const scenario of flow.cases){
      click('cases',scenario.name)
      assert.equal(nodes.result.textContent,scenario.result)
      for(const step of flow.steps){
        click('graph',step.name)
        assert.doesNotMatch(nodes.details.text,/Recheck this source/)
        for(const tab of ['Overview','Logic','Behavior','Data','Code'])click('tabs',tab)
        assert.match(nodes.details.text,new RegExp(step.source))
      }
    }
  }
})
