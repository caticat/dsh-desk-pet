import {isRig,validateRig,withPoster} from '../model-files.js'
import { isDeepStrictEqual } from 'node:util'
// Read-only preflight. Use the same ZIP, filename and layer rules as the Host.
import fs from 'node:fs'
import path from 'node:path'
import { bundledNames, poseKeys, normalizeMotion, normalizeSpeech } from '../actions.js'
import { MAX_ASSET_BYTES, MAX_SKIN_BYTES, parseImport, parseManifest, skinPlan, validateArtwork } from '../skin-files.js'

async function openPack(file) {
  const root = fs.realpathSync(file)
  if (!fs.statSync(root).isDirectory()) {
    const archive = fs.createReadStream(root)
    archive.headers = { 'content-type': 'application/zip' }
    return parseImport(archive)
  }
  function read(name) {
    const target = fs.realpathSync(path.join(root, name))
    const rel = path.relative(root, target)
    if (rel.startsWith('..') || path.isAbsolute(rel)) throw Error('Outside skin directory: ' + name)
    const stat = fs.statSync(target)
    if (!stat.isFile() || stat.size > MAX_ASSET_BYTES) throw Error('Invalid or oversized file: ' + name)
    return fs.readFileSync(target)
  }
  return { manifest: parseManifest(read('manifest.json')), read }
}

async function inspect(file) {
  const { manifest:raw, read } = await openPack(file)
  const manifest=withPoster(raw)
  if(isRig(raw))validateRig(raw,read)
  const { id, poses, motion } = manifest || {}
  if(isRig(raw))console.log(id,raw.renderer,new Set(Object.values(raw.model.clips)).size,'distinct motion clips; unmapped states use idle')
  if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,47}$/.test(id) ||
      /^(slime|con|prn|aux|nul|com\d|lpt\d)$/.test(id)) throw Error('Invalid or reserved skin id')
  const { files, strips } = skinPlan(manifest)
  if (files.size >= 256) throw Error('Too many assets')
  const dimensions = new Map()
  let total = 0
  for (const name of files) {
    const bytes = read(name)
    total += bytes.length
    if (total > MAX_SKIN_BYTES) throw Error('Skin exceeds 32 MiB')
    if(isRig(raw) && name!==raw.preview)continue
    const frames = strips.get(name)
    validateArtwork(name, bytes, frames)
    if (/\.png$/i.test(name) && bytes.length >= 24) {
      dimensions.set(name, bytes.readUInt32BE(16) / (frames || 1) + 'x' + bytes.readUInt32BE(20))
    }
  }
  const body = key => poses[key]?.body || poses[key]
  const missing = poseKeys.filter(key => !body(key))
  const unique = new Set(poseKeys.map(body).filter(Boolean))
  const canvas = dimensions.get(body('idle-calm'))
  const warnings = []
  if (manifest.speech && !isDeepStrictEqual(manifest.speech,normalizeSpeech(manifest.speech)))
    warnings.push('Some speech entries are invalid or will be trimmed. Check language, event and 32-unit length.')
  for (const [name, size] of dimensions) {
    if (canvas && size !== canvas && name !== manifest.preview) warnings.push(name + ' uses ' + size + ', idle canvas is ' + canvas)
  }
  for (const key of Object.keys(poses)) if (!poseKeys.includes(key)) warnings.push('Unknown pose: ' + key)
  const {sequences={},reactions={}}=normalizeMotion(motion)
  const groups=Object.entries(reactions).flatMap(([key,rows])=>rows.map(row=>[key,row]))
  for (const [key,seq] of [...Object.entries(sequences),...groups]) {
    for(const frames of Object.values(seq)) if(Array.isArray(frames)) {
      for(const target of frames) if(!poses[target]) warnings.push(key+' refers to missing pose '+target)
    }
  }
  if (motion?.personality && !normalizeMotion(motion).personality) warnings.push('Unknown personality')
  if (Object.hasOwn(bundledNames,id)) warnings.push('Bundled ID. Rename before local import.')
  for (const lang of ['en','zh']) if (!manifest.name?.[lang]) warnings.push('Missing name.' + lang)
  console.log(id + ' · ' + (poseKeys.length - missing.length) + '/' + poseKeys.length + ' poses · ' + unique.size + ' body files · ' +
    strips.size + ' strips · ' + (total / 1048576).toFixed(2) + ' MiB')
  if (missing.length) console.log('Fallback: ' + missing.join(', '))
  for (const warning of warnings) console.warn('Warning: ' + warning)
}

if (!process.argv[2]) {
  console.error('Usage: node scripts/inspect-skin.mjs <folder or zip> [...]')
  process.exitCode = 1
}
for (const file of process.argv.slice(2)) {
  try { await inspect(file) }
  catch (error) { console.error(file, error.message); process.exitCode = 1 }
}
