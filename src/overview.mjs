// Render the agent's own hierarchy. Only headings, paragraphs and inline
// code have special meaning. Note text cannot supply HTML or link targets.
function escape(text) {
  return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}
function inline(text) {
  return escape(text).replace(/`([^`\n]+)`/g,'<code>$1</code>')
}
function source({file,line,claim}) {
  const path = file.split('/').map(encodeURIComponent).join('/')
  const location = escape(file)+(line?' · line '+line:'')
  return `<li><a href="../${path}">${location}</a><br>${inline(claim)}</li>`
}

export function overviewPage({answer,summary}) {
  const navigation = [], body = []
  let paragraph = []
  function flush() {
    if (paragraph.length) body.push('<p>'+inline(paragraph.join(' '))+'</p>')
    paragraph = []
  }
  for (const line of answer.split(/\r?\n/)) {
    const heading = line.match(/^(#{1,3})\s+(.+)/)
    if (!heading && line.trim()) {
      paragraph.push(line.trim())
      continue
    }
    flush()
    if (!heading) continue
    const depth = heading[1].length
    const name = inline(heading[2])
    const id = 'part-'+navigation.length
    navigation.push(`<a class="level-${depth}" href="#${id}">${name}</a>`)
    body.push(`<h${depth} id="${id}">${name}</h${depth}>`)
  }
  flush()
  const state = {
    incomplete:'Some sources could not be located. Recheck this explanation.',
    stale:'The note or its sources changed. Recheck this explanation.',
    unreviewed:'No file comparison recorded yet.',
    unchanged:'Cited files matched the last review when this page was built.'
  }[summary.state]
  const warnings = [...summary.problems,...summary.changes].map(escape).join(' · ')
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${escape(summary.title)} · CORE</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#fcfbf7;color:#192d32;font:17px/1.65 system-ui,Arial,sans-serif;overflow-wrap:anywhere}
main{display:-webkit-box;display:flex;max-width:1220px;margin:auto}
nav{width:32%;min-width:260px;position:sticky;top:0;align-self:start;max-height:100vh;overflow:auto;padding:32px 23px;background:#113437;color:#eaf4f0;min-height:100vh}
nav a{display:block;color:inherit;font:600 15px/1.4 system-ui,Arial,sans-serif;padding:5px 8px;text-decoration:none}
nav a:hover,nav a:focus{background:#245453}
.level-1{font-size:19px;padding-bottom:16px}
.level-2{margin-top:6px}
.level-3{font-size:14px;font-weight:400;border-left:1px solid #527575;margin-left:9px;padding:4px 16px;color:#c8e3dd}
small{display:block;font:700 12px system-ui,Arial,sans-serif;text-transform:uppercase;letter-spacing:2px;color:#9ce2c4;padding:0 8px 20px}
article{-webkit-box-flex:1;flex:1;min-width:0;padding:44px 6% 30vh;padding:44px clamp(25px,6vw,86px) 30vh}
h1,h2,h3{line-height:1.2;letter-spacing:-.025em;scroll-margin-top:35px}
h1{font-size:40px;font-size:clamp(32px,4vw,46px);margin:0 0 20px}
h2{border-top:1px solid #c2cfca;padding-top:28px;margin-top:50px;font-size:30px}
h3{margin-top:34px;font-size:22px;color:#11625c}
:target{box-shadow:-4px 0 #14867a;padding-left:14px}
article a{color:#07665d;text-underline-offset:3px}
code{background:#e5eeeb;padding:1px 4px;font:90% monospace}
aside{font-size:14px;background:#f9e8bc;padding:14px 18px;margin-bottom:24px}
li{margin:14px 0}
footer{font-size:14px;color:#476164}
@media(max-width:760px){main{display:block}nav{position:static;width:100%;min-width:0;min-height:0;max-height:38vh;padding:20px 16px}article{padding:30px 24px}body{font-size:16px}}
</style></head>
<body><main><nav aria-label="Service hierarchy" id="contents">
<small>CORE / Service hierarchy</small>
${navigation.join('\n')}
<a class="level-2" href="#sources">Where to check</a>
</nav><article>
${summary.state==='unchanged'?'':'<aside>'+state+'<br>'+warnings+'</aside>'}
${body.join('\n')}
<h2 id="sources">Where to check</h2>
<ul>${summary.evidence.map(source).join('\n')}</ul>
<footer>${state} This is a snapshot. Run <code>view</code> again after edits.</footer>
<a href="#contents">Back to the hierarchy ↑</a></article></main></body></html>`
}
