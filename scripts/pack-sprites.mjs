// Packs assets/whale/*.png into the WHALE_SPRITES block inside client.js so the
// Client module stays self-contained with zero runtime HTTP fetches.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const spritesDir = path.join(root, 'assets', 'whale')
const clientPath = path.join(root, 'client.js')

const keys = ['idle-calm', 'idle-full', 'idle-anxious', 'idle-critical', 'working', 'grabbed']
const entries = keys.map((key) => {
  const buf = fs.readFileSync(path.join(spritesDir, key + '.png'))
  const uri = 'data:image/png;base64,' + buf.toString('base64')
  return "      '" + key + "': '" + uri + "',"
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
console.log('Packed', keys.length, 'sprites into client.js (' + Math.round(updated.length / 1024) + ' KB)')
