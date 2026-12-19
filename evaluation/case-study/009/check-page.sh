#!/usr/bin/env bash
# Exercise the offline document using the Qt WebKit bundled with wkhtmltoimage.
set -euo pipefail
cd "$(dirname "$0")/../../.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
probe=$(cat <<'JS'
(function () {
  function visible() {
    return pages.filter(function(s){return getComputedStyle(s).display==='block'})
  }
  var pages=Array.prototype.slice.call(document.querySelectorAll('section'))
  var links=0, labels=0
  if (visible().length!==1 || visible()[0].id!=='node-core') throw Error('root')
  pages.forEach(function (page) {
    location.hash=page.id
    Array.prototype.forEach.call(page.querySelectorAll('a'), function (link) {
      var target=link.getAttribute('href').slice(1)
      var event=document.createEvent('MouseEvents')
      event.initMouseEvent('click',true,true,window,1,0,0,0,0,false,false,false,false,0,null)
      var control=link.querySelector('text') || link
      control.dispatchEvent(event)
      if (visible().length!==1 || visible()[0].id!==target) throw Error(page.id+' to '+target)
      links++
      location.hash=page.id
    })
    Array.prototype.forEach.call(page.querySelectorAll('.box'),function (box) {
      var bounds=box.querySelector('g').getBoundingClientRect()
      Array.prototype.forEach.call(box.querySelectorAll('text'),function (label) {
        var rect=label.getBoundingClientRect()
        if (!rect.width || rect.left<bounds.left || rect.right>bounds.right ||
            rect.top<bounds.top || rect.bottom>bounds.bottom) throw Error(page.id+' '+label.textContent)
        labels++
      })
    })
  })
  console.log('Passed '+pages.length+' diagrams, '+links+' links, '+labels+' label bounds')
})()
JS
)
for width in 390 840 1360; do
  wkhtmltoimage --debug-javascript --run-script "document.body.style.width='${width}px';$probe" \
    --width "$width" --height 900 "file://$PWD/.core/index.html" "$tmp/result.png" 2>"$tmp/log"
  printf '%s px  ' "$width"
  tr '\r' '\n' <"$tmp/log" | grep -F 'Passed ' || { cat "$tmp/log"; exit 1; }
done
