import { required, optionalPoses, normalizeMotion, spriteLayers } from './actions.js'

// Decode a single skin in memory. Never extract archive paths to disk.
const MiB = 1024 * 1024
export const MAX_SKIN_BYTES = 32 * MiB
export const MAX_ASSET_BYTES = 4 * MiB
const MAX_FILES = 256

export async function readLimited(stream, limit) {
  const chunks = []
  let size = 0
  for await (const chunk of stream) {
    size += chunk.length
    if (size > limit) throw new Error('File too large')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

function safePath(file) {
  return typeof file === 'string' && file.length <= 240 && file.split('/').every(part =>
    /^[\p{L}\p{N}_ .-]+$/u.test(part) && !/[. ]$/.test(part) && !part.includes('..') &&
    !/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(part))
}

export function parseManifest(bytes) {
  if (!bytes || bytes.length > 65536) throw new Error('Missing or oversized manifest.json')
  try {
    return JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('Invalid manifest.json')
  }
}

export function validateArtwork(file, bytes, frames) {
  const ext = file.split('.').pop().toLowerCase()
  const valid = {
    png: bytes.toString('hex', 0, 8) === '89504e470d0a1a0a' && bytes.toString('ascii', 12, 16) === 'IHDR' &&
      bytes.toString('ascii', bytes.length - 8, bytes.length - 4) === 'IEND',
    webp: bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP',
    gif: /^GIF8[79]a$/.test(bytes.toString('ascii', 0, 6)),
  }
  if (bytes.length < 20 || bytes.length > MAX_ASSET_BYTES || valid[ext] !== true) throw new Error('Invalid image: ' + file)
  if (frames && (bytes.length < 24 || !bytes.readUInt32BE(20) ||
      bytes.readUInt32BE(16) !== frames * bytes.readUInt32BE(20))) throw new Error('Invalid strip: ' + file)
}

export function skinPlan(manifest) {
  const files = artworkList(manifest, new Set(spriteLayers.map(([key]) => key)))
  const strips = new Map()
  const clips = normalizeMotion(manifest.motion).strips || {}
  if (Object.keys(manifest.motion?.strips || {}).length !== Object.keys(clips).length) {
    throw new Error('Invalid strip: motion.strips')
  }
  for (const [pose, clip] of Object.entries(clips)) {
    const art = manifest.poses[pose]
    const file = typeof art === 'string' && clip.layer === 'body' ? art : art?.[clip.layer]
    if (!file || !files.has(file) || !/\.png$/i.test(file) ||
        (strips.has(file) && strips.get(file) !== clip.frames)) throw new Error('Invalid strip: ' + pose)
    strips.set(file, clip.frames)
  }
  // A strip used as a still layer would compress every frame into one image.
  for (const [pose, entry] of Object.entries(manifest.poses)) {
    const layers = typeof entry === 'string' ? { body: entry } : entry
    for (const [layer, file] of Object.entries(layers || {})) {
      if (strips.has(file) && clips[pose]?.layer !== layer) throw new Error('Invalid strip: ' + pose)
    }
  }
  const idle = manifest.poses['idle-calm']
  if (strips.has(manifest.preview || idle.body || idle)) throw new Error('Invalid strip: preview')
  return { files, strips }
}


export function artworkList(manifest, layers) {
  if (!manifest || (manifest.renderer && manifest.renderer !== 'layers')) throw new Error('Expected a layer skin')
  const files = new Set()
  function add(file) {
    if (!safePath(file) || file.length > 180 || !/\.(png|webp|gif)$/i.test(file)) throw new Error('Invalid image path: ' + file)
    files.add(file)
  }
  if (manifest.preview) add(manifest.preview)
  for (const key of required.concat(optionalPoses.filter(name => manifest.poses?.[name] != null))) {
    const pose = manifest.poses?.[key]
    if (typeof pose === 'string') add(pose)
    else {
      if (!pose?.body) throw new Error('Missing pose: ' + key)
      for (const [layer, file] of Object.entries(pose)) {
        if (!layers.has(layer)) throw new Error('Unknown layer: ' + layer)
        add(file)
      }
    }
  }
  if (new Set([...files].map(f => f.toLowerCase())).size !== files.size) throw new Error('Conflicting filenames')
  return files
}

async function unzip(bytes, add) {
  const { fromBufferPromise } = await import('yauzl')
  const zip = await fromBufferPromise(bytes, { strictFileNames: true })
  try {
    if (zip.entryCount > MAX_FILES) throw new Error('Too many ZIP entries')
    let remaining = MAX_SKIN_BYTES
    for await (const entry of zip.eachEntry()) {
      const name = entry.fileName
      if (name.endsWith('/') || name.startsWith('__MACOSX/')) continue
      if (entry.isEncrypted() || !safePath(name) || ((entry.externalFileAttributes >>> 16) & 0xf000) === 0xa000) {
        throw new Error('Unsupported ZIP entry')
      }
      const limit = Math.min(remaining, MAX_ASSET_BYTES)
      if (entry.uncompressedSize > limit) throw new Error('ZIP contents too large')
      const data = await readLimited(await zip.openReadStreamPromise(entry), limit)
      remaining -= data.length
      add(name, data)
    }
  } finally {
    zip.close()
  }
}

export async function parseImport(req) {
  const type = req.headers['content-type'] || ''
  const files = new Map()
  function add(name, data) {
    if (files.size >= MAX_FILES || !safePath(name) || files.has(name)) throw new Error('Invalid or duplicate file')
    files.set(name, data)
  }
  if (type === 'application/zip') {
    await unzip(await readLimited(req, MAX_SKIN_BYTES), add)
  } else if (type.startsWith('multipart/form-data;')) {
    const body = await readLimited(req, MAX_SKIN_BYTES + MiB)
    const form = await new Response(body, { headers: { 'Content-Type': type } }).formData()
    for (const [key, file] of form) {
      if (typeof file === 'string' || file.size > MAX_ASSET_BYTES) throw new Error('Invalid upload')
      add(key, Buffer.from(await file.arrayBuffer()))
    }
  } else throw new Error('Expected folder or ZIP')
  const manifests = [...files.keys()].filter(key => /(^|\/)manifest\.json$/.test(key))
  if (manifests.length !== 1) throw new Error('Select one skin with one manifest.json')
  const root = manifests[0].slice(0, -'manifest.json'.length)
  const manifest = parseManifest(files.get(manifests[0]))
  return {
    manifest,
    read(file) {
      const bytes = files.get(root + file)
      if (!bytes) throw new Error('Missing image: ' + file)
      return bytes
    },
  }
}
