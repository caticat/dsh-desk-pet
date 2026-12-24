// Skin assets are served by the Host route from `assets/skins/<id>/`, so nothing
// is inlined into client.js any more. This script reports what the route will
// serve and fails if a pose is missing a body layer, which is the one layer the
// renderer cannot fall back from.
import { poseKeys as requiredPoses, normalizeReactions } from '../actions.js'
import {isRig,validateRig} from '../model-files.js'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const skinsRoot = path.join(root, 'assets', 'skins')

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

let failures = 0
const dirs = fs
  .readdirSync(skinsRoot, { withFileTypes: true })
  .filter((e) => e.isDirectory() && e.name !== 'catalog-previews')
  .map((e) => e.name)
  .sort()

if (!dirs.length) {
  console.error('no skin directories under assets/skins')
  process.exit(1)
}

for (const id of dirs) {
  const manifest = readJson(path.join(skinsRoot, id, 'manifest.json'))
  if (!manifest) {
    console.error(id.padEnd(18), 'MISSING manifest.json')
    failures++
    continue
  }
  if(isRig(manifest)){
    if(manifest.id!==id)throw Error('Model ID mismatch: '+id)
    validateRig(manifest,file=>fs.readFileSync(path.join(skinsRoot,id,file)))
    console.log(id,manifest.renderer,new Set(Object.values(manifest.model.clips)).size,'clips')
    continue
  }
  const poses = manifest.poses || {}
  const raw=manifest.motion?.reactions||{}
  const reactions=normalizeReactions(raw)
  for (const [event,sets] of Object.entries(raw)) {
    if (!Array.isArray(sets) || reactions[event]?.length!==sets.length) {
      failures++
      console.error(id,event,'Invalid reaction set')
      continue
    }
    for (const item of sets) {
      for(const key of [...(item.start||[]),...item.loop,...(item.end||[])]) {
        if(!poses[key]?.body){ failures++; console.error(id,event,'Missing reaction frame',key) }
      }
    }
  }
  const names = Object.keys(poses)
  const missing = requiredPoses.filter((p) => !poses[p] || !poses[p].body)
  // Built-in layers must share a canvas, otherwise eyes and hair shift on pose changes.
  const size = { deepseek: 256, whale: 256, 'whale-hoodie': 512 }[id]
  let assetCount = 0
  for (const pose of names) {
    const entry = poses[pose]
    const layers = typeof entry === 'string' ? { body: entry } : entry
    for (const [layer, rel] of Object.entries(layers)) {
      if (typeof rel !== 'string') continue
      if (!fs.existsSync(path.join(skinsRoot, id, rel))) {
        console.error(id.padEnd(18), 'MISSING asset', pose, rel)
        failures++
      } else {
        if (size) {
          const png = fs.readFileSync(path.join(skinsRoot, id, rel))
          const clip = manifest.motion?.strips?.[pose]
          const frames = clip?.layer === layer ? clip.frames : 1
          if (png.readUInt32BE(16) !== size * frames || png.readUInt32BE(20) !== size) {
            console.error(id, pose, rel, 'expected a square canvas of', size)
            failures++
          }
        }
        assetCount++
      }
    }
  }
  const state = missing.length ? 'incomplete poses: ' + missing.join(',') : 'ok'
  console.log(id.padEnd(18), 'poses=' + String(names.length).padStart(2), 'assets=' + String(assetCount).padStart(3), state)
  if (missing.length) failures++
}

console.log('')
if (failures) {
  console.log(failures + ' problem(s) found')
  process.exitCode = 1
} else {
  console.log('all skins are complete')
}
