import {pathToFileURL} from 'node:url'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {release} from 'node:os'
import {diagramText,systemPage} from './system.mjs'

const exec=promisify(execFile)

// Pass one local file to the desktop. Never interpolate repository paths into shell commands.
export async function launchPage(file,platform=process.platform,wsl=/microsoft/i.test(release()),run=exec) {
  const launch=(program,args)=>run(program,args,{timeout:5000,windowsHide:true})
  if (platform==='win32') return launch('explorer.exe',[file])
  if (platform==='darwin') return launch('open',[file])
  let windowsPath
  if (wsl) {
    try { return await launch('wslview',[file]) }
    catch {
      try {
        const {stdout}=await launch('wslpath',['-w',file])
        windowsPath=stdout.trimEnd()
        return await launch('explorer.exe',[windowsPath])
      } catch { /* WSL can also have a Linux desktop. */ }
    }
  }
  try { return await launch('xdg-open',[pathToFileURL(file).href]) }
  catch (error) {
    if (windowsPath) error.windowsPath=windowsPath
    throw error
  }
}

export async function present(result,text,output,open,local) {
  if (!open) return output(result,text)
  const target=result.page || result.explorer
  try {
    await launchPage(local(target))
    result.openRequested=true
  } catch (error) {
    result.openRequested=false
    if (error.windowsPath) result.windowsPath=error.windowsPath
  }
  const message=result.openRequested?'Sent to browser. ':'Browser unavailable. Open manually. '
  const fallback=result.windowsPath?'\nPress Win+R and paste "'+result.windowsPath+'"':''
  return output(result,message+result.url+fallback)
}

export function publish(graph,{generated,local,output,dry,open}) {
  const page='.core/index.html'
  const url=pathToFileURL(local(page)).href
  const save=generated(page,systemPage(graph))
  save()
  return present({file:page,page,url,written:!dry},dry?diagramText(graph):'Open in a browser: '+url,output,open&&!dry,local)
}
