#!/usr/bin/env bash
# Check the interaction in the released offline page with Qt WebKit.
set -euo pipefail
cd "$(dirname "$0")/../../.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
probe=$(cat <<'JS'
(function () {
  var count=0
  function shown(el) { return getComputedStyle(el).display!=='none' }
  function faded(el) { return parseFloat(getComputedStyle(el).opacity)<0.3 }
  function list(root,query) { return Array.prototype.slice.call(root.querySelectorAll(query)) }
  list(document,'section').forEach(function (s) {
    var buttons=list(s,'input[type=radio]')
    if (!buttons.length) return
    location.hash=s.id
    var results=list(s,'.result')
    var gap=s.querySelector('.gap')
    var boxes=list(s,'.box')
    var edges=list(s,'.edge')
    if (!shown(s) || results.some(shown)) throw Error('initial '+s.id)
    buttons.slice(1).forEach(function (button,i) {
      s.querySelector('label[for="'+button.id+'"]').click()
      if (!shown(results[i]) || results.filter(shown).length!==1) throw Error('case '+button.id)
      if (!edges.some(faded) || edges.every(faded)) throw Error('route '+button.id)
      if (gap && !shown(gap)) throw Error('coverage '+button.id)
      if (s.id==='node-engine.publisher' && i===1) {
        if (!/Replacement was blocked/.test(results[i].textContent)) throw Error('outcome')
        if (!faded(s.querySelector('.write')) || faded(s.querySelector('.stop'))) throw Error('manual edit')
      }
      count++
    })
    buttons[0].click()
    if (results.some(shown) || boxes.some(faded) || edges.some(faded) || gap && shown(gap)) throw Error('reset '+s.id)
  })
  if (!count || !document.querySelector('#node-engine\\.graph\\.diagram .gap')) throw Error('missing cases or gap')
  console.log('Passed '+count+' scenario selections and resets')
})()
JS
)
for width in 390 840 1360; do
  wkhtmltoimage --debug-javascript --run-script "$probe" --width "$width" --height 900 \
    "file://$PWD/.core/index.html" "$tmp/view.png" 2>"$tmp/log"
  printf '%s px  ' "$width"
  tr '\r' '\n' <"$tmp/log" | grep -F 'Passed ' || { cat "$tmp/log"; exit 1; }
done
