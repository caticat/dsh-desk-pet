import fs from 'node:fs'
import { zip } from '../skin-pack.js'
import { skinPlan } from '../skin-files.js'
const dir = new URL('../assets/skins/whale/',import.meta.url)
const source = JSON.parse(fs.readFileSync(new URL('manifest.json',dir)))
const manifest = {
  id:'my-pet', minPluginVersion:'2.0.0', version:'1.0.0', name:{zh:'我的伙伴示例',en:'Example companion'},
  renderer:'layers', preview:source.poses['idle-calm'].body,
  motion:{...source.motion,bindings:{compacting:'reading'}},
  speech:source.speech, poses:source.poses,
}
const {files} = skinPlan(manifest)
const entries = [['manifest.json',Buffer.from(JSON.stringify(manifest,null,2))],
  ...Array.from(files,file=>[file,fs.readFileSync(new URL(file,dir))])]
fs.writeFileSync(new URL('../assets/my-pet.zip',import.meta.url),Buffer.from(await zip(entries).arrayBuffer()))
