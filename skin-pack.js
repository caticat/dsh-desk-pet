import { matchesArtwork } from './image-format.js'
import { publicPersona, poseKeys, required, normalizeMotion, normalizeSpeech } from './actions.js'

// ZIP STORE keeps already-compressed artwork intact. Paths are UTF-8.
function crc32(bytes) {
  let sum = -1
  for (const byte of bytes) {
    sum ^= byte
    for (let bit = 0; bit < 8; bit++) sum = (sum >>> 1) ^ ((sum & 1) ? 0xedb88320 : 0)
  }
  return ~sum >>> 0
}

export function zip(entries) {
  const content = [], directory = []
  let offset = 0, length = 0
  for (const [file, data] of entries) {
    const name = new TextEncoder().encode(file)
    const head = new DataView(new ArrayBuffer(30))
    head.setUint32(0, 0x04034b50, true)
    head.setUint16(4, 20, true)
    head.setUint16(6, 0x800, true)
    head.setUint16(12, 33, true)
    head.setUint32(14, crc32(data), true)
    head.setUint32(18, data.length, true)
    head.setUint32(22, data.length, true)
    head.setUint16(26, name.length, true)
    const index = new DataView(new ArrayBuffer(46))
    index.setUint32(0, 0x02014b50, true)
    index.setUint16(4, 20, true)
    new Uint8Array(index.buffer, 6, 26).set(new Uint8Array(head.buffer, 4))
    index.setUint32(42, offset, true)
    directory.push(index, name)
    content.push(head, name, data)
    length += 46 + name.length
    offset += 30 + name.length + data.length
  }
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, entries.length, true)
  end.setUint16(10, entries.length, true)
  end.setUint32(12, length, true)
  end.setUint32(16, offset, true)
  const blob = new Blob([...content, ...directory, end], { type: 'application/zip' })
  if (blob.size > 32 * 1048576) throw Error('skin.limits')
  return blob
}

export function validNewSkinId(id) {
  return typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,47}$/.test(id) &&
    !/^(whale|whale-hoodie|slime|previews|catalog-previews|con|prn|aux|nul|com\d|lpt\d)$/.test(id)
}

export async function makeSkinPack({ id, zh, en, personality, files, speech, persona, bindings, sequences, effects }) {
  if (!validNewSkinId(id)) throw Error('skin.badId')
  if (!files['idle-calm']) throw Error('maker.need')
  const poses = {}
  const entries = []
  let total = 0
  for (const key of poseKeys) {
    const file = files[key]
    if (!file) continue
    const ext = file.name.match(/\.(png|webp|gif)$/i)?.[1].toLowerCase()
    total += file.size
    if (!ext || file.size > 4 * 1048576 || total > 32 * 1048576) throw Error('skin.limits')
    const path = key + '.' + ext
    poses[key] = { body: path }
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (!matchesArtwork(path, bytes)) throw Error('maker.format')
    entries.push([path, bytes])
  }
  for (const key of required) poses[key] ??= poses['idle-calm']
  const name = { zh: zh.trim() || en.trim() || id, en: en.trim() || zh.trim() || id }
  const manifest = { id, name, version: '1.0.0', renderer: 'layers', preview: poses['idle-calm'].body,
    minPluginVersion:normalizeMotion({effects}).effects?'2.1.0':normalizeMotion({sequences}).sequences?'2.0.0':'1.5.0',
    persona:publicPersona(persona),
    motion: normalizeMotion({personality,sequences,effects,bindings:Object.fromEntries(Object.entries(bindings||{}).filter(([,target])=>Object.hasOwn(files,target) && !!files[target]))}), speech: normalizeSpeech(speech), poses }
  const json = new TextEncoder().encode(JSON.stringify(manifest, null, 2))
  if (json.length>65536) throw Error('maker.manifestSize')
  entries.unshift(['manifest.json',json])
  return zip(entries)
}
