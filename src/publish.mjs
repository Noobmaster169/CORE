import {pathToFileURL} from 'node:url'
import {diagramText,systemPage} from './system.mjs'

export function publish(graph,{generated,local,output,dry}) {
  const page='.core/index.html'
  const url=pathToFileURL(local(page)).href
  const save=generated(page,systemPage(graph))
  save()
  return output({file:page,page,url,written:!dry},dry?diagramText(graph):'Open in a browser: '+url)
}
