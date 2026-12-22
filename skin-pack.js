import { matchesArtwork } from './image-format.js'
import { bundledNames, publicPersona, poseKeys, required, normalizeMotion, normalizeSpeech } from './actions.js'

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
    !Object.hasOwn(bundledNames,id) && !/^(drafts|slime|previews|catalog-previews|con|prn|aux|nul|com\d|lpt\d)$/.test(id)
}

export async function makeSkinPack({ id, zh, en, personality, files, speech, persona, bindings, sequences, effects, art={}, motion={}, reactions, pastimes, overhang, preview }) {
  if (!validNewSkinId(id)) throw Error('skin.badId')
  if (!files['idle-calm']) throw Error('maker.need')
  const poses = {}
  const entries = []
  let total = 0
  const strips={}
  const paths=new Map()
  async function add(file,stem) {
    if(art && Object.keys(art).length && paths.has(file))return paths.get(file)
    const ext=file.name.match(/\.(png|webp|gif)$/i)?.[1].toLowerCase()
    total+=file.size
    if(!ext || file.size>4*1048576 || total>32*1048576)throw Error('skin.limits')
    const path=stem+'.'+ext
    const bytes=new Uint8Array(await file.arrayBuffer())
    if(!matchesArtwork(path,bytes))throw Error('maker.format')
    paths.set(file,path)
    entries.push([path,bytes])
    return path
  }
  for(const key of poseKeys){
    if(!files[key])continue
    poses[key]={body:await add(files[key],key)}
    const item=art[key]
    if(item?.clip)strips[key]=item.clip
    for(const [layer,file] of Object.entries(item?.layers||{})){
      if(!/^[a-zA-Z0-9_-]+$/.test(layer)||layer==='body')throw Error('maker.format')
      poses[key][layer]=await add(file,key+'-'+layer)
    }
  }
  for(const key of required)if(!poses[key]){
    poses[key]=poses['idle-calm']
    if(strips['idle-calm'])strips[key]=strips['idle-calm']
  }
  const cover=preview || art['idle-calm']?.still
  const name = { zh: zh.trim() || en.trim() || id, en: en.trim() || zh.trim() || id }
  const manifest = { id, name, version: '1.0.0', renderer: 'layers', overhang, preview: cover?await add(cover,'preview'):poses['idle-calm'].body,
    minPluginVersion:normalizeMotion({reactions}).reactions?'2.6.0':Object.keys(strips).length?'2.1.0':normalizeMotion({effects}).effects?'2.1.0':normalizeMotion({sequences}).sequences?'2.0.0':'1.5.0',
    persona:publicPersona(persona),
    motion: normalizeMotion({...motion,strips,reactions,pastimes,personality,sequences,effects,bindings:Object.fromEntries(Object.entries(bindings||{}).filter(([,target])=>Object.hasOwn(files,target) && !!files[target]))}), speech: normalizeSpeech(speech), poses }
  const json = new TextEncoder().encode(JSON.stringify(manifest, null, 2))
  if (json.length>65536) throw Error('maker.manifestSize')
  entries.unshift(['manifest.json',json])
  return zip(entries)
}
