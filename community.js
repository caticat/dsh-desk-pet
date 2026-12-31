import { spawn } from 'node:child_process'
import {isRig,validateRig} from './model-files.js'
import { Readable } from 'node:stream'
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import semver from 'semver'
import { parseImport, readLimited, skinPlan, validateArtwork, MAX_SKIN_BYTES, MAX_ASSET_BYTES } from './skin-files.js'
import { zip } from './skin-pack.js'
import { normalizeModeLabels, bundledNames, publicPersona, normalizeMotion, normalizeSpeech, poseKeys } from './actions.js'

const repo = 'caticat/dsh-desk-pet-skins'
const api = 'repos/' + repo
const safe = (s, n) => typeof s === 'string' && !!s.trim() && s.length <= n && !/[\p{C}\p{Zl}\p{Zp}]/u.test(s)
const user = /^[a-z\d][a-z\d-]{0,38}$/i
function requireValue(ok, key = 'invalid') {
  if (!ok) throw Error(key)
}

export function metadata(m) {
  const result = {}
  const labels=normalizeModeLabels(m.modeLabels)
  if(Object.keys(labels).length)result.modeLabels=labels
  if(m.recommendedVoice==='xiao-ya-int8')result.recommendedVoice=m.recommendedVoice
  if (user.test(m.github) && typeof m.github === 'string') result.github = m.github
  for (const key of ['author','license']) if (safe(m[key],key === 'license' ? 120 : 48)) result[key] = m[key]
  result.category = ['animal','character','fantasy','other'].includes(m.category) ? m.category : 'other'
  result.tags = Array.isArray(m.tags) ? m.tags.filter(v => safe(v,20)).slice(0,6) : []
  for (const key of ['poseCount','stripCount']) {
    if (Number.isInteger(m[key]) && m[key]>=0 && m[key]<=poseKeys.length) result[key]=m[key]
  }
  if (m.fallbacks && typeof m.fallbacks==='object') {
    result.fallbacks=Object.fromEntries(poseKeys.filter(k=>poseKeys.includes(m.fallbacks[k])).map(k=>[k,m.fallbacks[k]]))
  }
  if (typeof m.minPluginVersion === 'string' && semver.valid(m.minPluginVersion)) result.minPluginVersion=m.minPluginVersion
  if (m.animatedPreview===true)result.animatedPreview=true
  if(safe(m.changelog,600))result.changelog=m.changelog
  result.updated = Number.isSafeInteger(m.updated) ? m.updated : 0
  return result
}

async function localPack(root, id) {
  requireValue(typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,47}$/.test(id))
  const dir = path.join(root,id)
  requireValue((await fs.lstat(dir)).isDirectory())
  async function read(file) {
    const target = await fs.realpath(path.join(dir,file))
    const relative = path.relative(await fs.realpath(dir),target)
    requireValue(!relative.startsWith('..') && !path.isAbsolute(relative))
    const stat = await fs.stat(target)
    requireValue(stat.isFile() && stat.size <= MAX_ASSET_BYTES)
    return fs.readFile(target)
  }
  const manifest = JSON.parse(await read('manifest.json'))
  requireValue(manifest.id === id && manifest.installSource === 'local', 'localOnly')
  return { manifest, read }
}

// Publish only declared artwork and public metadata, never the original ZIP or local settings.
export async function prepareSubmission(input, source) {
  const { manifest: raw, read } = source
  requireValue(!isRig(raw),'localOnly')
  const { id, version, name, description } = input
  requireValue(typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,47}$/.test(id) &&
    !Object.hasOwn(bundledNames,id) && !/^(drafts|slime|previews|catalog-previews|con|prn|aux|nul|com\d|lpt\d)$/.test(id), 'id')
  requireValue(typeof version === 'string' && /^(0|[1-9]\d{0,8})(\.(0|[1-9]\d{0,8})){2}$/.test(version), 'version')
  const info = metadata(input)
  requireValue(info.github && info.author && info.license && info.tags.length === input.tags?.length &&
    info.category === input.category && input.rightsConfirmed === true &&
    ['zh','en'].every(lang => safe(name?.[lang],48) && safe(description?.[lang],160)))
  const motion = normalizeMotion(raw.motion)
  const minimum = raw.minPluginVersion ?? (motion.reactions?'2.6.0':motion.sequences?'2.0.0':'1.5.0')
  requireValue(typeof minimum==='string' && /^\d+\.\d+\.\d+$/.test(minimum) && semver.valid(minimum) && (!motion.reactions || semver.gte(minimum,'2.6.0')) && (!motion.sequences || semver.gte(minimum,'2.0.0')))
  const { files, strips } = skinPlan(raw)
  const paths = new Map()
  const entries = []
  let total = 0
  for (const file of files) {
    const bytes = await read(file)
    validateArtwork(file, bytes, strips.get(file))
    total += bytes.length
    requireValue(total <= MAX_SKIN_BYTES && entries.length < 255,'size')
    const filename = 'art-' + entries.length + '.' + file.split('.').pop().toLowerCase()
    paths.set(file, filename)
    entries.push([id + '/' + filename, bytes])
  }
  const poses = {}
  for (const key of poseKeys) {
    const pose = raw.poses[key]
    if (!pose) continue
    const layers = typeof pose === 'string' ? { body: pose } : pose
    poses[key] = Object.fromEntries(Object.entries(layers).map(([k,v]) => [k, paths.get(v)]))
  }
  const manifest = { id, version, name: { zh:name.zh, en:name.en },
    description: { zh:description.zh, en:description.en }, author:info.author, github:info.github,
    category:info.category, tags:info.tags, license:info.license, rightsConfirmed:true,
    minPluginVersion: minimum,
    renderer:'layers', preview:paths.get(raw.preview) || poses['idle-calm'].body,
    overhang: Number.isFinite(raw.overhang) ? raw.overhang : 0,
    modeLabels:metadata(raw).modeLabels, recommendedVoice:metadata(raw).recommendedVoice,
    persona:publicPersona(raw.persona),
    motion, speech:normalizeSpeech(input.speech ?? raw.speech), poses }
  entries.unshift([id + '/manifest.json',Buffer.from(JSON.stringify(manifest,null,2)+'\n')])
  requireValue(entries[0][1].length <= 65536 && total + entries[0][1].length <= MAX_SKIN_BYTES,'size')
  return { manifest, entries, update:input.update === true }
}

function gh(endpoint, body) {
  return new Promise((resolve,reject) => {
    const child = spawn(process.platform === 'win32' ? 'gh.exe' : 'gh',
      ['api','--hostname','github.com',endpoint,...(body ? ['--method','POST','--input','-'] : [])],
      { windowsHide:true, timeout:60000, env:{ ...process.env, GH_PROMPT_DISABLED:'1' }, stdio:['pipe','pipe','ignore'] })
    let out = ''
    child.stdout.setEncoding('utf8')
    child.stdout.on('data',chunk => { out += chunk; if (out.length > 8*1024*1024) child.kill() })
    child.on('error',() => reject(Error('cli')))
    child.stdin.on('error',() => {})
    child.stdin.end(body ? JSON.stringify(body) : undefined)
    child.on('close',code => {
      if (code !== 0) return reject(Error(endpoint === 'user' ? 'cli' : 'github'))
      try { resolve(JSON.parse(out)) } catch { reject(Error('github')) }
    })
  })
}

export async function submitPR({ manifest:m, entries, update }, request = gh) {
  const login = (await request('user')).login
  requireValue(user.test(login) && login.toLowerCase() === m.github.toLowerCase(),'login')
  const base = await request(api + '/commits/main')
  const tree = await request(api + '/git/trees/' + base.commit.tree.sha + '?recursive=1')
  requireValue(!tree.truncated,'github')
  const previous = tree.tree.filter(f => f.path.startsWith(m.id + '/') && f.type === 'blob')
  requireValue(Boolean(previous.length) === update, 'conflict')
  if (previous.length) {
    const old = await request(api + '/contents/' + m.id + '/manifest.json?ref=' + base.sha)
    const data = JSON.parse(Buffer.from(old.content,'base64'))
    requireValue((data.github || 'caticat').toLowerCase() === login.toLowerCase(),'owner')
    requireValue(semver.gt(m.version,data.version),'version')
  }
  const title = 'companion: ' + m.id + ' v' + m.version
  const fingerprint = createHash('sha256')
  for (const [name,bytes] of entries) fingerprint.update(name+' '+bytes.length+' ').update(bytes)
  const branch = 'skin-' + m.id + '-' + fingerprint.digest('hex').slice(0,16)
  const open = await request(api+'/pulls?state=open&head='+login+':'+branch+'&base=main')
  if (open.length) return {number:open[0].number,existing:true}
  // Reuse identical submissions above. Do not open a second PR for the same ID.
  for(let page=1;;page++) {
    const pending=await request(api+'/pulls?state=open&base=main&per_page=100&page='+page)
    requireValue(Array.isArray(pending),'github')
    requireValue(!pending.some(pr=>/^(?:companion|skin):\s+([a-z0-9_-]+)(?:\s|$)/i.exec(pr.title?.trim())?.[1]?.toLowerCase()===m.id),'pendingId')
    if (pending.length<100) break
  }
  const owner = login.toLowerCase() === 'caticat'
  const dest = owner ? api : 'repos/' + login + '/dsh-desk-pet-skins'
  if (!owner) {
    await request(api + '/forks', { default_branch_only:true })
    let ready = false
    for (let i=0; i<10 && !ready; i++) {
      if (i) await new Promise(done=>setTimeout(done,1500))
      const fork = await request(dest).catch(()=>null)
      ready = fork?.parent?.full_name?.toLowerCase() === repo
    }
    requireValue(ready,'fork')
  }
  const changes = previous.filter(p=>!entries.some(([name])=>name === p.path))
    .map(p=>({ path:p.path, mode:'100644',type:'blob',sha:null }))
  for (const [name,bytes] of entries) {
    const blob = await request(dest+'/git/blobs',{ content:bytes.toString('base64'), encoding:'base64' })
    changes.push({ path:name, mode:'100644',type:'blob',sha:blob.sha })
  }
  const next = await request(dest+'/git/trees',{ base_tree:base.commit.tree.sha, tree:changes })
  // A timeout after creating a public ref must not create another branch or overwrite edits.
  const refs = await request(dest+'/git/matching-refs/heads/'+branch)
  const existing = refs.find(r=>r.ref==='refs/heads/'+branch)
  if (existing) {
    const saved = await request(dest+'/git/commits/'+existing.object.sha)
    requireValue(saved.tree.sha===next.sha && saved.parents[0]?.sha===base.sha,'branch')
  } else {
    const commit = await request(dest+'/git/commits',{ message:title, tree:next.sha, parents:[base.sha] })
    await request(dest+'/git/refs',{ ref:'refs/heads/'+branch, sha:commit.sha })
  }
  const result = await request(api+'/pulls',{ title, head:login+':'+branch, base:'main', draft:true,
    body:'Companion submission for review. I confirm I have the right to distribute the artwork under the license stated in the manifest.' })
  return { number:result.number, url:'https://github.com/'+repo+'/pull/'+result.number }
}

// Never delegate the Host owner's GitHub session to a remote web client.
export function localOrigin(req) {
  try {
    const origin = new URL(req.headers.origin)
    return ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket?.remoteAddress) &&
      ['localhost','127.0.0.1','[::1]'].includes(origin.hostname) && origin.host === req.headers.host &&
      ['http:','https:'].includes(origin.protocol) && req.headers['x-desk-pet'] === 'submit'
  } catch { return false }
}

let publishing = false
export async function submissionRoute(req,res,root,send) {
  let locked = false
  try {
    const publish = req.headers['x-desk-pet'] === 'submit'
    if (publish && !localOrigin(req)) return send(res,403,{error:'localOnly'})
    requireValue(req.headers['content-type']?.startsWith('multipart/form-data;'))
    const body = await readLimited(req,MAX_SKIN_BYTES+65536)
    const form = await new Response(body,{headers:{'Content-Type':req.headers['content-type']}}).formData()
    const input = JSON.parse(form.get('metadata'))
    const archive = form.get('pack')
    let source
    if (archive) {
      const stream = Readable.fromWeb(archive.stream())
      stream.headers = { 'content-type':'application/zip' }
      source = await parseImport(stream)
    } else source = await localPack(root,input.localId)
    if (!publish && input.personal === true) {
      const {manifest, read} = source
      const {files, strips} = skinPlan(manifest)
      const {installSource, revision, ...clean} = manifest
      clean.speech = normalizeSpeech(input.speech)
      const entries = [['manifest.json',Buffer.from(JSON.stringify(clean,null,2))]]
      const rigFiles=isRig(manifest)?new Map():null
      let size = 0
      for (const file of files) {
        const bytes = await read(file)
        size += bytes.length
        requireValue(size <= MAX_SKIN_BYTES, 'size')
        if(rigFiles)rigFiles.set(file,bytes)
        if(!rigFiles || manifest.preview===file)validateArtwork(file,bytes,strips.get(file))
        entries.push([file,bytes])
      }
      if(rigFiles)validateRig(manifest,file=>rigFiles.get(file))
      const bytes = Buffer.from(await zip(entries).arrayBuffer())
      res.writeHead(200,{'Content-Type':'application/zip','Cache-Control':'no-store'})
      return res.end(bytes)
    }
    const pack = await prepareSubmission(input,source)
    if (publish || req.headers['x-desk-pet']==='review') {
      if (!archive) requireValue(input.sourceRevision===source.manifest.revision,'changed')
      requireValue((input.publicPrompt || '')===(pack.manifest.persona || ''),'changed')
      const hash=createHash('sha256')
      for (const [file,bytes] of pack.entries) {
        hash.update(JSON.stringify([file,bytes.length]))
        hash.update(bytes)
      }
      const fingerprint=hash.digest('hex')
      if (!publish) return send(res,200,{fingerprint})
      requireValue(input.fingerprint===fingerprint,'changed')
      requireValue(!publishing,'busy')
      publishing = locked = true
      return send(res,200,await submitPR(pack))
    }
    const bytes = Buffer.from(await zip(pack.entries).arrayBuffer())
    res.writeHead(200,{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="'+pack.manifest.id+'.zip"','Cache-Control':'no-store'})
    res.end(bytes)
  } catch (err) {
    const keys = ['pendingId','changed','branch','conflict','cli','github','fork','login','owner','version','localOnly','id','busy','size']
    send(res,400,{error:keys.includes(err.message) ? err.message : 'invalid'})
  } finally {
    if (locked) publishing = false
  }
}
