// Packs assets/whale-layers/<pose>/*.png into the WHALE_SPRITES block inside
// client.js so the Client module stays self-contained with zero runtime HTTP
// fetches while supporting independently animated ahoge, tail, FX, and blink.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const layersRoot = path.join(root, 'assets', 'whale-layers')
const clientPath = path.join(root, 'client.js')

const keys = [
  'idle-calm',
  'idle-full',
  'idle-anxious',
  'idle-critical',
  'thinking',
  'working-calm',
  'working-stressed',
  'waiting',
  'grabbed',
]
const layerMap = [
  ['body', 'body.png'],
  ['ahoge', 'ahoge.png'],
  ['earL', 'ear-l.png'],
  ['earR', 'ear-r.png'],
  ['tail', 'tail.png'],
  ['fxL', 'fx-l.png'],
  ['fxR', 'fx-r.png'],
  ['blink', 'blink.png'],
]

const entries = keys.map((key) => {
  const poseDir = path.join(layersRoot, key)
  const props = []
  for (const [prop, file] of layerMap) {
    const full = path.join(poseDir, file)
    if (!fs.existsSync(full)) continue
    const buf = fs.readFileSync(full)
    const uri = 'data:image/png;base64,' + buf.toString('base64')
    props.push('        ' + prop + ": '" + uri + "',")
  }
  return [
    "      '" + key + "': {",
    ...props,
    '      },',
  ].join('\n')
})

const startMarker = '    // <WHALE_SPRITES:START>'
const endMarker = '    // <WHALE_SPRITES:END>'
const src = fs.readFileSync(clientPath, 'utf8')
const i0 = src.indexOf(startMarker)
const i1 = src.indexOf(endMarker)
if (i0 < 0 || i1 < 0 || i1 <= i0) {
  throw new Error('Could not find WHALE_SPRITES markers in client.js')
}

const block = [
  startMarker,
  '    var WHALE_SPRITES = {',
  ...entries,
  '    }',
  endMarker,
].join('\n')

const updated = src.slice(0, i0) + block + src.slice(i1 + endMarker.length)
fs.writeFileSync(clientPath, updated, 'utf8')
console.log('Packed', keys.length, 'layered sprites into client.js (' + Math.round(updated.length / 1024) + ' KB)')
