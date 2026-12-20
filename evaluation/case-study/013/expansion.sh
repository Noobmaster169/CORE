#!/usr/bin/env bash
# Reproduce a reader's path in the offline page, including a return after scrolling.
set -euo pipefail
cd "$(dirname "$0")/../../.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
probe=$(cat <<'JS'
(function(){
  function check(ok,why) { if (!ok) throw Error(why) }
  function click(element) {
    var event=document.createEvent('MouseEvents')
    event.initMouseEvent('click',true,true,window,1,0,0,0,0,false,false,false,false,0,null)
    ;(element.querySelector('text')||element).dispatchEvent(event)
  }
  function list(s,q) {return Array.prototype.slice.call(s.querySelectorAll(q))}
  function labels(s,q) {return list(s,q+' .title').map(function(t){return t.textContent}).join(' / ')}
  var frames=0
  list(document,'section').forEach(function(s){
    if (s.id==='node-core') return
    location.hash=s.id
    var r=s.querySelector('.frame').getBoundingClientRect()
    var tab=s.querySelector('.collapse rect').getBoundingClientRect()
    list(s,'.collapse text').forEach(function(label){
      var t=label.getBoundingClientRect()
      check(t.left>=tab.left && t.right<=tab.right && t.top>=tab.top && t.bottom<=tab.bottom,s.id+' title')
    })
    list(s,'.box').forEach(function(box){
      var b=box.getBoundingClientRect()
      var inside=r.top<b.top && r.bottom>b.bottom && r.left<b.left && r.right>b.right
      var outside=r.top>b.bottom || r.bottom<b.top || r.left>b.right || r.right<b.left
      check(box.classList.contains('peer')?outside:inside,s.id+' '+box.textContent)
    })
    frames++
  })
  location.hash='node-agent'
  var parent=document.querySelector('section:target')
  var inputNames=labels(parent,'.peer').split(' / ').slice(0,2)
  click(parent.querySelector('a[href="#node-agent.investigate"]'))
  var child=document.querySelector('section:target')
  check(child.querySelector('.collapse text').textContent==='Trace the request','wrong owner')
  check(labels(child,'g[role="group"]')==='Find the entry point / Follow the value / Identify the owner','inside')
  check(labels(child,'.peer')===inputNames.concat('Check the change').join(' / '),'outside')
  click(child.querySelector('.collapse'))
  check(location.hash==='#node-agent','collapse')
  location.hash='node-engine'
  var engine=document.querySelector('section:target')
  // Qt WebKit measures viewport height only after this probe runs.
  engine.style.height='450px'
  var selected=engine.querySelectorAll('input[type=radio]')[3]
  selected.click()
  engine.scrollTop=engine.scrollHeight-500
  var position=engine.scrollTop
  check(position>0,'scroll setup')
  click(engine.querySelector('a[href="#node-engine.publisher"]'))
  check(location.hash==='#node-engine.publisher','open publication')
  click(document.querySelector('section:target .collapse'))
  check(location.hash==='#node-engine' && engine.scrollTop===position && selected.checked,'restore parent')
  console.log('Passed '+frames+' boundaries, Trace the request, scroll and scenario retention')
})()
JS
)
for width in 390 840 1360; do
  wkhtmltoimage --debug-javascript --run-script "$probe" --width "$width" --height 900 \
    "file://$PWD/.core/index.html" "$tmp/view.png" 2>"$tmp/log"
  printf '%s px  ' "$width"
  tr '\r' '\n' <"$tmp/log" | grep -F 'Passed ' || { cat "$tmp/log"; exit 1; }
done
