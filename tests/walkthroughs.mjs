// Keep the historical walkthrough checks independent of the live hierarchy.
import fs from 'node:fs'
import {promisify} from 'node:util'
import {execFile} from 'node:child_process'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const root = dirname(dirname(fileURLToPath(import.meta.url)))
export const design = JSON.parse(fs.readFileSync(join(root,'tests/fixtures/walkthroughs.json')))
export async function buildWalkthroughs(directory) {
  for (const flow of design.flows) {
    for (const {source,check} of flow.steps) {
      for (const file of [source,check]) {
        const target = join(directory,file)
        fs.mkdirSync(dirname(target),{recursive:true})
        fs.copyFileSync(join(root,file),target)
      }
    }
  }
  fs.mkdirSync(join(directory,'.core'))
  fs.writeFileSync(join(directory,'.core/design.json'),JSON.stringify(design))
  await promisify(execFile)(process.execPath,[join(root,'src/core.mjs'),'view'],{cwd:directory})
  return join(directory,'.core/explorer.html')
}
if (import.meta.main) await buildWalkthroughs(process.argv[2])
