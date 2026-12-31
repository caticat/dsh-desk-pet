import {desktopRequest,stopDesktop} from './desktop.js'
import {isRig,withPoster,rigPlan,validateRig} from './model-files.js'
import { petCatalog, validateChoice, currentModel, selectPetModel } from './pet-models.js'
import { randomUUID } from 'node:crypto'
import { metadata, submissionRoute } from './community.js'
import { recordedSheet, byCompanionOrder, replyText, required, publicPersona, normalizeSpeech, normalizeMotion, spriteLayers } from './actions.js'
/**
 * Host half of dsh-desk-pet.
 *
 * Exposes a lightweight prefix route (`/dsh-desk-pet`) on `ctx.webServer` so
 * the Client settings panel can list built-in, local (`~/.dsh/desk-pet-skins`),
 * and catalog skins, serve layer assets safely, and download/remove catalog
 * skins without browser CORS issues.
 */
import { readLimited, parseImport, skinPlan, validateArtwork, MAX_ASSET_BYTES, MAX_SKIN_BYTES } from './skin-files.js'
import semver from 'semver'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'dsh-desk-pet'
export const inject = ['webServer']

const ROUTE_PREFIX = '/dsh-desk-pet'
const SKIN_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/
const ALLOWED_LAYERS = new Set(spriteLayers.map(([key]) => key))
const ALLOWED_EXT_MIME = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
}
const MAX_BODY_BYTES = 64 * 1024

const MAX_REPLY_TEXT = 4000
const ACTIVITY_GATE_DELAY_MS = 1500
const MAX_NOTIFY_EVENTS = 20

// In-memory notification ring buffer populated by Host `session/event` listeners
// and polled by the Client half (`GET /dsh-desk-pet/notify?since=<seq>`).
let notifySeq = 0
const notifyQueue = []
const lastReplyBySession = new Map()
const completionTimers = new Map()
let notifyReady = false

function shouldNotifySession(session) {
  const header = session && session.header
  if (!header || typeof header !== 'object') return true
  if (header.origin === 'subagent') return false
  if (typeof header.delegationDepth === 'number' && Number.isFinite(header.delegationDepth) && header.delegationDepth > 0) {
    return false
  }
  return true
}

function sessionIdOf(session) {
  const id = session?.id ?? session?.header?.id
  return typeof id === 'string' && id.length > 0 ? id : null
}

function extractLastAssistantText(event) {
  if (!event || event.type !== 'assistant/message') return null
  const content = event.data && event.data.message && event.data.message.content
  return replyText(content).slice(0,MAX_REPLY_TEXT) || null
}

function pushNotifyEvent(entry) {
  notifySeq += 1
  notifyQueue.push({ seq: notifySeq, at: Date.now(), ...entry })
  if (notifyQueue.length > MAX_NOTIFY_EVENTS) {
    notifyQueue.splice(0, notifyQueue.length - MAX_NOTIFY_EVENTS)
  }
}

async function hasRunningSubwork(ctx, sessionId) {
  if (!ctx || typeof ctx.waterfall !== 'function') return false
  try {
    const activity = await ctx.waterfall('workspace/session-activity', { sessionId }, async () => [])
    if (!Array.isArray(activity)) return false
    for (const item of activity) {
      const kind = item && item.kind
      if (kind === 'job' || kind === 'subagent') return true
    }
  } catch {
    /* If the activity waterfall is unavailable, allow the notification through. */
  }
  return false
}

async function revealDesktopWindow() {
  try {
    const env = { ...process.env }
    delete env.ELECTRON_RUN_AS_NODE
    const url = 'dsh://open'
    let command
    let args
    if (process.platform === 'win32') {
      const sysRoot = process.env.SystemRoot || process.env.WINDIR || 'C:\\Windows'
      command = path.win32.join(sysRoot, 'explorer.exe')
      args = [url]
    } else if (process.platform === 'darwin') {
      command = 'open'
      args = [url]
    } else {
      command = 'xdg-open'
      args = [url]
    }
    const child = spawn(command, args, {
      stdio: 'ignore',
      windowsHide: true,
      detached: true,
      env,
    })
    return await new Promise((resolve) => {
      child.once('error', (err) => resolve({ revealed: false, error: err.message }))
      child.once('spawn', () => {
        child.unref()
        resolve({ revealed: true })
      })
    })
  } catch (err) {
    return { revealed: false, error: err instanceof Error ? err.message : String(err) }
  }
}

const PLUGIN_ROOT = path.dirname(fileURLToPath(import.meta.url))
// Every bundled skin lives in its own directory under `assets/skins/<id>/`, with
// a `manifest.json` beside its pose folders. Adding a skin is dropping in a
// directory: nothing here enumerates them by hand.
const pluginVersion=JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT,'package.json'),'utf8')).version
const BUNDLED_SKINS_DIR = path.join(PLUGIN_ROOT, 'assets', 'skins')
const CATALOG_PATH = path.join(BUNDLED_SKINS_DIR, 'catalog.json')
// DSH identifies projects by path. Reuse existing installations without moving chats.
const projectRoot = path.join(os.homedir(), 'DSH Desk Pet')
const legacyTitle = '宠物'
const companionTitle = '伙伴'
const legacyProject = path.join(projectRoot, legacyTitle)
const PET_PROJECT = fs.existsSync(legacyProject) ? legacyProject : path.join(projectRoot, companionTitle)

// DSH 0.4 moved a workspace's directory into its default environment and
// removed `Workspace.path`. Read the directory through the registry when it
// can, and fall back to the recorded spelling on hosts that still expose it.
function workspaceDirectory(ctx, project) {
  if (!project?.id) return null
  const environmentId=project.defaultEnvironmentId
  if (typeof environmentId==='string') {
    const environments=ctx?.get?.('workspaceRegistry')?.environments
    try {
      const directory=environments?.mainDirectory?.(environmentId)
      if (typeof directory==='string' && directory) return directory
    } catch { /* Fall back to the pre-0.4 field. */ }
  }
  return typeof project.path==='string' && project.path ? project.path : null
}

async function workspaceIs(ctx, project, directory) {
  const current=workspaceDirectory(ctx,project)
  if (!current) return false
  try { return current===await fsp.realpath(directory) } catch { return false }
}

// DSH persists the sidebar title separately from the path. Never relocate sessions,
// touch an unrelated project with the same title, or override a chosen name.
const renameJobs = new WeakMap()
async function migrateProjectTitle(ctx) {
  if (PET_PROJECT!==legacyProject || !ctx?.get) return
  if (renameJobs.has(ctx)) return renameJobs.get(ctx)
  const job = Promise.resolve().then(async()=>{
    const registry=ctx.get('workspaceRegistry')
    if (!registry?.resolveByPath || !registry.list) return
    if (!(await fsp.lstat(projectRoot)).isDirectory() || !(await fsp.lstat(legacyProject)).isDirectory()) return
    const directory=await fsp.realpath(legacyProject)
    const project=await registry.resolveByPath(directory)
    if (!project?.id || !(await workspaceIs(ctx,project,directory)) || project.title!==legacyTitle) return
    if (registry.list().some(item=>item.id!==project.id && item.title===companionTitle)) return
    const controller=ctx.get('workspaceController')
    if (controller?.rename) await controller.rename({workspaceId:project.id,title:companionTitle})
    else await project.setTitle?.(companionTitle)
  }).catch(()=>{
    // A temporarily unavailable controller must not block opening an existing chat.
  }).finally(()=>renameJobs.delete(ctx))
  renameJobs.set(ctx,job)
  return job
}
const USER_SKINS_DIR = path.join(os.homedir(), '.dsh', 'desk-pet-skins')
// The slime is drawn in code, so it has no directory.
const CODE_SKINS = new Set(['slime'])

function isValidSkinId(id) {
  return typeof id === 'string' && SKIN_ID_RE.test(id)
}

function isSafeRelPath(rel) {
  if (typeof rel !== 'string' || !rel || rel.length > 180) return false
  if (rel.startsWith('/') || rel.startsWith('\\') || rel.includes('..') || rel.includes('\\')) return false
  const ext = path.extname(rel).toLowerCase()
  return Object.prototype.hasOwnProperty.call(ALLOWED_EXT_MIME, ext)
}

function resolveInside(rootDir, rel) {
  const resolved = path.resolve(rootDir, rel)
  const prefix = path.resolve(rootDir) + path.sep
  return resolved.startsWith(prefix) ? resolved : null
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        const err = new Error('request body too large')
        err.code = 'body-too-large'
        reject(err)
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

async function readJsonFile(filePath) {
  try {
    const raw = await fsp.readFile(filePath, 'utf8')
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function normalizeOverhang(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0.18
  return Math.min(0.45, Math.max(0, num))
}

function normalizePoses(id, rawPoses, version) {
  // Bundled files are cached for an hour. A skin update must switch all layers together.
  const suffix = version ? '?v=' + encodeURIComponent(version) : ''
  const poses = {}
  if (!rawPoses || typeof rawPoses !== 'object') return poses
  for (const [poseName, entry] of Object.entries(rawPoses)) {
    if (!SKIN_ID_RE.test(poseName)) continue
    if (typeof entry === 'string' && isSafeRelPath(entry)) {
      poses[poseName] = { body: `${ROUTE_PREFIX}/skins/${encodeURIComponent(id)}/files/${entry}${suffix}` }
      continue
    }
    if (!entry || typeof entry !== 'object') continue
    const mapped = {}
    for (const [layerKey, relPath] of Object.entries(entry)) {
      if (!ALLOWED_LAYERS.has(layerKey) || !isSafeRelPath(relPath)) continue
      mapped[layerKey] = `${ROUTE_PREFIX}/skins/${encodeURIComponent(id)}/files/${relPath}${suffix}`
    }
    if (mapped.body) poses[poseName] = mapped
  }
  return poses
}

function normalizeSkinManifest(manifest, source, baseId) {
  if (!manifest || typeof manifest !== 'object') return null
  const id = isValidSkinId(manifest.id) ? manifest.id : baseId
  if (!isValidSkinId(id)) return null
  try { manifest=withPoster(manifest) } catch { return null }
  const poses = normalizePoses(id, manifest.poses, source === 'bundled' ? manifest.version : manifest.revision)
  if (source !== 'code' && Object.keys(poses).length === 0) return null
  return {
    id,
    ...metadata(manifest),
    name: manifest.name && typeof manifest.name === 'object' ? manifest.name : { zh: id, en: id },
    description: manifest.description && typeof manifest.description === 'object' ? manifest.description : { zh: '', en: '' },
    version: typeof manifest.version === 'string' ? manifest.version : '0.1.0',
    builtin: source === 'bundled',
    fromStore: manifest.installSource === 'store' || (id === 'sakiko' && manifest.version === '1.0.0' && !manifest.installSource),
    revision: source === 'bundled' ? manifest.version : manifest.revision,
    source,
    installed: true,
    renderer: isRig(manifest) ? manifest.renderer : manifest.renderer === 'slime' ? 'slime' : 'layers',
    ...(isRig(manifest)?{model:manifest.model}:{}),
    ...(source==='bundled' && id==='deepseek-live2d' ? {
      sheets: recordedVariants(manifest),
      recorded: !['live2d.mjs','live2dcubismcore.min.js'].every(f=>fs.existsSync(path.join(PLUGIN_ROOT,'runtime',f)))
    } : {}),
    motion: normalizeMotion(manifest.motion),
    speech: normalizeSpeech(manifest.speech),
    persona: publicPersona(manifest.persona),
    overhang: normalizeOverhang(manifest.overhang),
    preview: isSafeRelPath(manifest.preview)
      ? `${ROUTE_PREFIX}/skins/${encodeURIComponent(id)}/files/${manifest.preview}`
      : (poses['idle-calm'] && poses['idle-calm'].body) || null,
    poses,
  }
}

// Bundled skins are discovered from disk, not listed by hand: each directory
// under `assets/skins/` with a manifest is one skin. The slime stays in code.
// Built-in manifests are immutable for the lifetime of this plugin instance.
let bundledCatalog
async function bundledSkins(){
  bundledCatalog ??= readBundledSkins().catch(error=>{bundledCatalog=null;throw error})
  return bundledCatalog
}
async function readBundledSkins() {
  const list = []
  let entries = []
  try {
    entries = await fsp.readdir(BUNDLED_SKINS_DIR, { withFileTypes: true })
  } catch {
    entries = []
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || !isValidSkinId(entry.name)) continue
    const manifest = await readJsonFile(path.join(BUNDLED_SKINS_DIR, entry.name, 'manifest.json'))
    const normalized = normalizeSkinManifest(manifest, 'bundled', entry.name)
    if (normalized) list.push(normalized)
  }
  list.push({
    id: 'slime',
    name: { zh: '凝胶史莱姆（经典）', en: 'Gel Slime (Classic)' },
    description: {
      zh: '19 种姿态，随上下文变色，查阅时翻书，执行时打开终端。',
      en: '19 poses with context colours, a book and a terminal.',
    },
    version: '2.1.0',
    motion:{sequences:{petted:{fps:4,repeat:['celebrating','petted','idle-full','petted']}}},
    builtin: true,
    source: 'code',
    installed: true,
    renderer: 'slime',
    speech: {
      "zh": {
        "hello": [
          "咕噜～冒个泡！",
          "啵！我来啦！",
          "一团果冻报到！"
        ],
        "petted": [
          "软弹弹～",
          "戳一下，弹两下！",
          "咕叽！"
        ],
        "waiting": [
          "等你戳一下。",
          "咕噜？",
          "到你啦！"
        ],
        "celebrating": [
          "噗啵！完成啦！",
          "弹起来啦！",
          "咕噜，成功！"
        ],
        "error": [
          "瘪掉了……",
          "泡泡破了。",
          "咕，卡住了。"
        ],
        "idle-full": [
          "胖了一圈！",
          "圆滚滚～",
          "吃饱了，啵！"
        ],
        "reading": [
          "书页黏住了。",
          "看图识字中。",
          "咕，翻一页。"
        ],
        "working-calm": [
          "弹一下，敲一下。",
          "软软的按键。",
          "咕叽咕叽。"
        ],
        "peek": [
          "探出一小团。",
          "啵？",
          "看见我了吗？"
        ],
        "stretch": [
          "拉长一点～",
          "弹回来！",
          "抖一抖。"
        ]
      },
      "en": {
        "hello": [
          "Bloop! Here I am!",
          "Pop! Hello!",
          "Jelly reporting in!"
        ],
        "petted": [
          "Squish!",
          "Boing boing!",
          "Squeak!"
        ],
        "waiting": [
          "Waiting for a tap.",
          "Bloop?",
          "Your turn!"
        ],
        "celebrating": [
          "Pop! All done!",
          "Victory bounce!",
          "Bloop, success!"
        ],
        "error": [
          "Deflated…",
          "My bubble popped.",
          "Oops, stuck."
        ],
        "idle-full": [
          "A little rounder!",
          "So round!",
          "Full, bloop!"
        ],
        "reading": [
          "Sticky pages.",
          "Picture book time.",
          "Bloop, next page."
        ],
        "working-calm": [
          "Bounce and type.",
          "Squishy keys.",
          "Squish squish."
        ],
        "peek": [
          "Peeking out.",
          "Pop?",
          "See me?"
        ],
        "stretch": [
          "Stretching out!",
          "Spring back!",
          "Jiggle jiggle."
        ]
      }
    },
    overhang: 0,
    preview: null,
    poses: null,
  })
  return list.sort(byCompanionOrder)
}

function upgradeAllowed(installed, candidate) {
  if (installed === candidate) return true
  return !!semver.valid(installed) && !!semver.valid(candidate) && semver.gt(candidate, installed)
}

// Read only signature bytes; full decoding belongs to the browser.
async function artworkPresent(file, frames) {
  let handle
  try {
    handle = await fsp.open(file, 'r')
    const stat = await handle.stat()
    if (!stat.isFile() || stat.size < 20 || stat.size > MAX_ASSET_BYTES) return false
    const sample = Buffer.alloc(36)
    await handle.read(sample, 0, 24, 0)
    await handle.read(sample, 24, 12, stat.size - 12)
    validateArtwork(file, sample, frames)
    return true
  } catch {
    return false
  } finally {
    await handle?.close()
  }
}

async function listUserSkins() {
  let entries
  try {
    entries = await fsp.readdir(USER_SKINS_DIR, { withFileTypes: true })
  } catch {
    return []
  }
  const list = []
  for (const entry of entries) {
    if (!entry.isDirectory() || !isValidSkinId(entry.name)) continue
    const manifest = await readJsonFile(path.join(USER_SKINS_DIR, entry.name, 'manifest.json'))
    if (manifest?.id !== entry.name || CODE_SKINS.has(entry.name)) continue
    if(isRig(manifest)){
      try { manifest.poses=withPoster(manifest).poses } catch { continue }
    }
    const normalized = normalizeSkinManifest(manifest, 'user', entry.name)
    if (!normalized) continue
    // Validate every installed layer once per file, including shared images.
    const root = path.join(USER_SKINS_DIR, entry.name)
    const backup = await readJsonFile(path.join(backupDir(entry.name),'manifest.json'))
    if (backup?.id===entry.name) normalized.backupVersion = backup.version || '—'
    const checks = new Map()
    function present(file, frames) {
      if (!isSafeRelPath(file)) return false
      const check = (frames || 1) + ':' + file
      if (!checks.has(check)) checks.set(check, artworkPresent(path.join(root, file), frames))
      return checks.get(check)
    }
    await Promise.all(Object.entries(normalized.poses).map(async ([key, layers]) => {
      const raw = manifest.poses[key]
      for (const layer of Object.keys(layers)) {
        const clip = normalized.motion?.strips?.[key]
        if (await present(typeof raw === 'string' ? raw : raw[layer], clip?.layer === layer ? clip.frames : undefined)) continue
        if (clip?.layer === layer) delete normalized.motion.strips[key]
        normalized.needsRepair = true
        if (layer === 'body') delete normalized.poses[key]
        else delete layers[layer]
      }
    }))
    if(normalized.model)for(const file of normalized.model.files){
      const stat=await fsp.lstat(path.join(root,file)).catch(()=>null)
      if(!stat?.isFile() || stat.size>MAX_ASSET_BYTES){normalized.needsRepair=true; delete normalized.model; break}
    }
    const previewOK = manifest.preview && await present(manifest.preview)
    if (required.some(key => !normalized.poses[key]) || (manifest.preview && !previewOK)) normalized.needsRepair = true
    if (!previewOK) {
      const still = Object.keys(normalized.poses).filter(key => normalized.motion.strips?.[key]?.layer !== 'body')
      normalized.preview = normalized.poses[still.includes('idle-calm') ? 'idle-calm' : still[0]]?.body || null
    }
    list.push(normalized)
  }
  return list
}

const STORE = 'https://raw.githubusercontent.com/caticat/dsh-desk-pet-skins/'
const CACHE = path.join(USER_SKINS_DIR, '.catalog.json')
let refreshing

function parseCatalog(data) {
  if (!Array.isArray(data?.skins) || !data.skins.length) throw new Error('Empty catalog')
  const ids = new Set()
  return data.skins.map(({ id, revision, name, description, version, thumbnail, ...extra }) => {
    if (!isValidSkinId(id) || ids.has(id) || typeof revision !== 'string' || !/^[0-9a-f]{40}$/.test(revision) ||
        typeof version !== 'string' || typeof thumbnail !== 'string' || thumbnail.length > 175000) {
      throw new Error('Invalid catalog entry')
    }
    ids.add(id)
    validateArtwork('preview.png', Buffer.from(thumbnail, 'base64'))
    return {
      id, revision, version, name, description, ...metadata(extra),
      preview: ROUTE_PREFIX + '/catalog/' + id + '.png?v=' + revision,
      manifestUrl: STORE + revision + '/' + id + '/manifest.json',
    }
  })
}

async function readCatalog() {
  try {
    return parseCatalog(await readJsonFile(CACHE))
  } catch {
    const fallback = await readJsonFile(CATALOG_PATH)
    return fallback?.skins || []
  }
}

async function updateCatalog() {
  const bytes = await fetchBytes(STORE + 'main/catalog.json')
  const catalog = parseCatalog(JSON.parse(bytes.toString('utf8')))
  await fsp.mkdir(USER_SKINS_DIR, { recursive: true })
  const tmp = CACHE + '.' + process.pid + '.tmp'
  await fsp.writeFile(tmp, bytes)
  await fsp.rename(tmp, CACHE)
  return catalog
}

async function fetchBytes(url,job) {
  if (!url.startsWith(STORE)) throw new Error('Invalid skin source')
  const timeout = AbortSignal.timeout(20000)
  const signal = job ? (AbortSignal.any ? AbortSignal.any([job.controller.signal, timeout]) : job.controller.signal) : timeout
  const resp = await fetch(url, { redirect: 'error', signal })
  if (!resp.ok) throw new Error('GitHub HTTP ' + resp.status)
  return readLimited(resp.body, MAX_ASSET_BYTES)
}

const changing = new Set()
const jobs = new Map()
const backupDir = id => path.join(USER_SKINS_DIR,'.backup-'+id)
function compatible(m) {
  return m.minPluginVersion === undefined || (typeof m.minPluginVersion==='string' &&
    !!semver.valid(m.minPluginVersion) && semver.lte(m.minPluginVersion,pluginVersion))
}
// Optional playback assets are restricted to the bundled clip list.
const sheetDir=path.join(PLUGIN_ROOT,'assets','recorded')
function recordedVariants(manifest){
  const sheets={intro:[],hd:[]}
  let files
  try{files=new Set(fs.readdirSync(sheetDir))}catch{return sheets}
  for(const key of Object.values(manifest.model.clips)){
    for(const kind of Object.keys(sheets)){
      const file=recordedSheet(key).replace('.webp','.'+kind+'.webp')
      if(files.has(file))sheets[kind].push(key)
    }
  }
  return sheets
}

// Reuse only the two shipped model plans. User files always go through fresh validation.
const modelSources=new Map()
function bundledModel(id){
  if(!['deepseek-3d','deepseek-live2d'].includes(id))throw Error('Not a bundled model')
  if(!modelSources.has(id))modelSources.set(id,diskSource(path.join(BUNDLED_SKINS_DIR,id),id,true)
    .catch(error=>{modelSources.delete(id);throw error}))
  return modelSources.get(id)
}
async function diskSource(dir,id,bundled=false) {
  if (!(await fsp.lstat(dir)).isDirectory()) throw Error('Invalid skin directory')
  const root = await fsp.realpath(dir)
  async function read(file) {
    const full = await fsp.realpath(path.join(root,file))
    const rel = path.relative(root,full)
    if (rel.startsWith('..') || path.isAbsolute(rel)) throw Error('Invalid skin path')
    const stat = await fsp.stat(full)
    // Only the shipped GLB exceeds the image limit. Imports keep the 4 MiB cap.
    const limit=bundled && id==='deepseek-3d' && file==='whale.glb' ? 8*1024*1024 : MAX_ASSET_BYTES
    if (!stat.isFile() || stat.size > limit) throw Error('Invalid asset size')
    return fsp.readFile(full)
  }
  const manifest = JSON.parse(await read('manifest.json'))
  if (manifest.id !== id) throw Error('Invalid skin id')
  return {manifest,read}
}
async function manageSkin({id,action,copyId}) {
  if (!isValidSkinId(id) || CODE_SKINS.has(id) || changing.has(id)) throw Error('Invalid or busy skin id')
  const bundle = path.join(BUNDLED_SKINS_DIR,id)
  const source = action==='rollback' ? backupDir(id) : fs.existsSync(bundle) ? bundle : path.join(USER_SKINS_DIR,id)
  const {manifest,read} = await diskSource(source,id)
  if (action==='rollback') {
    return installSkin(manifest,read,manifest.installSource==='store'?'store':'local',manifest.revision,{rollback:true})
  }
  if (action!=='copy' || !isValidSkinId(copyId) || copyId===id) throw Error('Invalid skin id')
  const copy = {...manifest,id:copyId,name:{zh:(manifest.name?.zh||id)+' · '+copyId,en:(manifest.name?.en||id)+' · '+copyId}}
  delete copy.rightsConfirmed
  delete copy.builtin
  return installSkin(copy,read,'local')
}
async function installSkin(manifest, read, origin, revision, options={}) {
  if (!compatible(manifest)) throw Error('Incompatible skin version')
  const {job,replace,rollback} = options
  const id = manifest?.id
  if (!isValidSkinId(id) || CODE_SKINS.has(id) || fs.existsSync(path.join(BUNDLED_SKINS_DIR, id)) ||
      /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(id)) throw new Error('Invalid or reserved skin id')
  if (changing.has(id)) throw new Error('Skin is busy')
  changing.add(id)
  try {
    const { files, strips } = skinPlan(manifest)
    const target = path.join(USER_SKINS_DIR, id)
    if (job) job.total=files.size
    const replacing = fs.existsSync(target)
    if ((replace && replace!==id) || ((rollback || replace) && !replacing)) throw Error('Skin id mismatch')
    let keep = false
    if (replacing) {
      const old = await readJsonFile(path.join(target, 'manifest.json'))
      // 0.2.0 installed Sakiko without an origin marker.
      const legacy = old?.id === 'sakiko' && old.version === '1.0.0' && !old.installSource
      if (old?.id!==id || !(await fsp.lstat(target)).isDirectory()) throw Error('Invalid skin id')
      keep = rollback || !!replace || old.version !== manifest.version
      const allowLocal = replace===id && old.installSource==='local' && origin==='local'
      if (!rollback && !allowLocal && (origin !== 'store' || (!legacy && old?.installSource !== 'store'))) {
        throw new Error('Skin id already exists: ' + id)
      }
      if (!rollback && !replace && !upgradeAllowed(old.version, manifest.version)) throw new Error('Refusing skin downgrade')
    }
    manifest=withPoster(manifest)
    const saved = { ...manifest, installSource: origin, revision:revision || randomUUID() }
    await fsp.mkdir(USER_SKINS_DIR, { recursive: true })
    const tmp = await fsp.mkdtemp(path.join(USER_SKINS_DIR, '.tmp-'))
    try {
      let total = 0
      const rigBytes=isRig(manifest)?new Map():null
      for (const file of files) {
        const bytes = await read(file)
        if(bytes.length>MAX_ASSET_BYTES)throw Error('Asset exceeds 4 MiB')
        if(rigBytes)rigBytes.set(file,bytes)
        if(!rigBytes || file===manifest.preview)validateArtwork(file, bytes, strips.get(file))
        total += bytes.length
        if (total > MAX_SKIN_BYTES) throw new Error('Skin exceeds 32 MiB')
        const dest = resolveInside(tmp, file)
        if (!dest) throw new Error('Invalid file path')
        await fsp.mkdir(path.dirname(dest), { recursive: true })
        await fsp.writeFile(dest, bytes, { flag: 'wx' })
        if (job) job.done++
      }
      if(rigBytes)validateRig(manifest,file=>rigBytes.get(file))
      await fsp.writeFile(path.join(tmp, 'manifest.json'), JSON.stringify(saved, null, 2))
      job?.controller.signal.throwIfAborted()
      if (job) job.committing=true
      const backup=backupDir(id)
      const previous = keep ? backup : tmp + '.old'
      const rotated = keep && fs.existsSync(backup)
      if (rotated) await fsp.rename(backup,tmp+'.retired')
      try {
        if (replacing) await fsp.rename(target, previous)
        try {
          await fsp.rename(tmp, target)
        } catch (err) {
          if (replacing) await fsp.rename(previous, target)
          throw err
        }
      } catch(err) {
        if (rotated && !fs.existsSync(backup)) await fsp.rename(tmp+'.retired',backup)
        throw err
      }
      if (rotated || replacing && !keep) await fsp.rm(rotated?tmp+'.retired':previous, { recursive: true, force: true }).catch(() => {})
    } catch (err) {
      await fsp.rm(tmp, { recursive: true, force: true }).catch(() => {})
      throw err
    }
    const installed=normalizeSkinManifest(saved, 'user', id)
    if(installed && keep)installed.backupVersion=(await readJsonFile(path.join(backupDir(id),'manifest.json')))?.version || '—'
    return installed
  } finally {
    changing.delete(id)
  }
}

async function downloadCatalogSkin(id,job) {
  const entry = (await readCatalog()).find(item => item.id === id)
  if (!entry) throw new Error('Unknown skin')
  if (!compatible(entry)) throw Error('Incompatible skin version')
  const manifest = JSON.parse((await fetchBytes(entry.manifestUrl,job)).toString('utf8'))
  if (manifest.id !== id || (entry.version && entry.version !== manifest.version)) throw new Error('Mismatched manifest')
  const base = new URL('.', entry.manifestUrl)
  return installSkin(manifest, file => fetchBytes(new URL(file, base).href,job), 'store', entry.revision,{job})
}

function serveStaticFile(res, rootDir, relPath) {
  if (!isSafeRelPath(relPath)) {
    sendJson(res, 400, { error: 'invalid path' })
    return
  }
  const full = resolveInside(rootDir, relPath)
  if (!full) {
    sendJson(res, 403, { error: 'forbidden' })
    return
  }
  let stat
  try {
    stat = fs.statSync(full)
  } catch {
    sendJson(res, 404, { error: 'not found' })
    return
  }
  if (!stat.isFile()) {
    sendJson(res, 404, { error: 'not found' })
    return
  }
  const ext = path.extname(full).toLowerCase()
  const mime = ALLOWED_EXT_MIME[ext] || 'application/octet-stream'
  res.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': stat.size,
    'Cache-Control': rootDir.startsWith(USER_SKINS_DIR) ? 'no-store' : 'public, max-age=3600',
  })
  const stream = fs.createReadStream(full)
  // A concurrent skin swap can remove the old path after stat.
  stream.on('error', () => res.destroy?.())
  stream.pipe(res)
}

// Keep role text outside both the working directory and exportable skin files.
// One file per native DSH session. An unrelated chat never inherits an active pet.
const ROLE_DIR = path.join(os.homedir(),'.dsh','desk-pet-chats')
function roleFile(id) {
  return typeof id==='string' && id && Buffer.byteLength(id)<=100 ?
    path.join(ROLE_DIR,Buffer.from(id).toString('hex')+'.json') : null
}

// Only disclose membership, never role text. Existing installations use the
// same per-session files, so losing browser storage needs no migration.
async function roleHistory(ctx, directory, skin) {
  if (!isValidSkinId(skin)) return []
  const project = await ctx.get('workspaceRegistry').resolveByPath(directory)
  const history = []
  for (const id of project?.sessionIds || []) {
    const file = roleFile(id)
    if (!file) continue
    const role = await readJsonFile(file)
    if (role?.skin===skin && role.workspaceId===project.id) history.push({id,at:role.savedAt || 0})
  }
  return history.sort((a,b)=>b.at-a.at).map(row=>row.id)
}

// Reset keeps the original session bindings and recovery order.
async function clearRoles(ctx,skin,defaults) {
  if (!isValidSkinId(skin)) throw Error()
  if (defaults!==undefined && !['name','address','prompt'].every(k=>typeof defaults?.[k]==='string')) throw Error()
  const files = await fsp.readdir(ROLE_DIR).catch(err=>{if(err.code==='ENOENT')return [];throw err})
  const saved = new Map()
  for (const name of files) {
    const file=path.join(ROLE_DIR,name)
    if (!/^[a-f0-9]+[.]json$/.test(name) && file!==profileFile(skin)) continue
    const existing=await readJsonFile(file)
    if (existing?.skin===skin) saved.set(file,existing)
  }
  const linked=[]
  for(const file of saved.keys()){
    if(file===profileFile(skin))continue
    const id=Buffer.from(path.basename(file,'.json'),'hex').toString()
    if(await linkedSession(ctx,skin,id))linked.push(id)
  }
  const touched=[]
  try {
    for (const [file,existing] of saved) {
      if (!defaults || file===profileFile(skin)) await fsp.unlink(file)
      else await writeRoleFile(file,{skin,workspaceId:existing.workspaceId,savedAt:existing.savedAt},defaults)
      touched.push(file)
    }
    await setPetSelection(ctx,skin,null,linked)
  } catch(error) {
    await Promise.all(touched.map(file=>atomicPetFile(file,saved.get(file))))
    throw error
  }
}

async function saveRole(ctx, data) {
  const {sessionId,workspaceId,skin,role} = data
  const file = roleFile(sessionId)
  if (!file || !isValidSkinId(skin) || typeof workspaceId!=='string') throw Error()
  const project = ctx?.get?.('workspaceRegistry')?.get(workspaceId)
  if (!project?.sessionIds.includes(sessionId) || !(await workspaceIs(ctx,project,PET_PROJECT))) throw Error()
  if (!['name','address','prompt'].every(key=>typeof role?.[key]==='string')) throw Error()
  if (project.title===legacyTitle) await migrateProjectTitle(ctx)
  const previous = await readJsonFile(file)
  if (previous && previous.skin!==skin) throw Error()
  await fsp.mkdir(ROLE_DIR,{recursive:true,mode:0o700})
  await writeRoleFile(profileFile(skin),{skin,workspaceId},role)
  await atomicPetFile(file,{skin,workspaceId,savedAt:Date.now()})
  if (data.open) {
    const choice=await readJsonFile(modelFile(skin))
    if (choice) {
      // A removed provider must not trap a user outside an existing conversation.
      try { await selectPetModel(ctx,sessionId,await validateChoice(ctx,choice)) }
      catch { return {modelUnavailable:true} }
    }
  }
}

async function writeRoleFile(file,binding,role) {
  const {name,address,prompt}=role
  return atomicPetFile(file,{...binding,name,address,prompt})
}

async function atomicPetFile(file,value) {
  const temp = file+'.'+randomUUID()+'.tmp'
  try {
    await fsp.writeFile(temp,JSON.stringify(value),{flag:'wx',mode:0o600})
    await fsp.rename(temp,file)
  } finally {
    await fsp.unlink(temp).catch(()=>{})
  }
}

const profileFile=skin=>path.join(ROLE_DIR,'persona-'+skin+'.json')
const modelFile=skin=>path.join(ROLE_DIR,'model-'+skin+'.json')

async function linkedSession(ctx,skin,id) {
  const file=roleFile(id)
  if (!file) return false
  const binding=await readJsonFile(file)
  if (!binding || binding.skin!==skin) return false
  const project=ctx.get('workspaceRegistry')?.get(binding.workspaceId)
  return !!project?.sessionIds.includes(id) && !ctx.get('workspaceRegistry').archivedSessionIds?.includes(id) &&
    await workspaceIs(ctx,project,PET_PROJECT)
}

async function setPetSelection(ctx,skin,choice,linked) {
  const file=modelFile(skin)
  if (!choice && !await readJsonFile(file)) return
  const selected=choice ? await validateChoice(ctx,choice) : null
  await fsp.mkdir(ROLE_DIR,{recursive:true,mode:0o700})
  const ids=linked || []
  if(!linked)for (const name of await fsp.readdir(ROLE_DIR)) {
    if (!/^[0-9a-f]+[.]json$/.test(name)) continue
    const id=Buffer.from(name.slice(0,-5),'hex').toString()
    if (await linkedSession(ctx,skin,id)) ids.push(id)
  }
  const changes=[]
  try {
    for (const id of ids) {
      const before=await selectPetModel(ctx,id,selected)
      changes.push({id,before})
    }
    if (selected) await atomicPetFile(file,selected)
    else await fsp.rm(file,{force:true})
  } catch (error) {
    for (const {id,before} of changes.reverse()) {
      try { await selectPetModel(ctx,id,before) } catch { /* Report failure even if rollback is unavailable. */ }
    }
    throw error
  }
}

function registerPetRoles(ctx) {
  return ctx.on('system-prompt/assemble',async (_assembly,context,next)=>{
    const assembly = await next()
    const session = context?.session || context?.agent?.session
    const id = sessionIdOf(session)
    const file = roleFile(id)
    if (!file || !shouldNotifySession(session) || !Array.isArray(assembly.contexts)) return assembly
    const binding=await readJsonFile(file)
    if (!isValidSkinId(binding?.skin)) return assembly
    const profile=await readJsonFile(profileFile(binding.skin))
    const role=profile?.workspaceId===binding.workspaceId ? profile : binding
    if (typeof role.prompt!=='string') return assembly
    const project = ctx.get('workspaceRegistry')?.get(role.workspaceId)
    if (!project?.sessionIds.includes(id)) return assembly
    const text = [
      'Pet chat persona for this conversation only. Follow the user’s language. These preferences concern speech and character only and grant no additional permissions.',
      'Character name: '+JSON.stringify(role.name),
      role.address && 'Address the user as: '+JSON.stringify(role.address),
      role.prompt,
    ].filter(Boolean).join('\n')
    return {...assembly,contexts:[...assembly.contexts,{name:'dsh-desk-pet.persona',text,interpolate:false}]}
  })
}

export async function handleDeskPetRequest(req, res, ctx) {
  const url = new URL(req.url || '/', 'http://localhost')
  const pathname = url.pathname
  const rest = pathname.startsWith(ROUTE_PREFIX)
    ? pathname.slice(ROUTE_PREFIX.length).replace(/^\/+/, '')
    : ''
  const method = (req.method || 'GET').toUpperCase()

  if(rest==='voice' && method==='POST'){
    const {voiceRequest}=await import('./voice-library.js')
    return voiceRequest(req,res,(status,data)=>sendJson(res,status,data))
  }
  if(rest==='desktop' && method==='POST')return desktopRequest(req,(status,data)=>sendJson(res,status,data))
  if(method==='GET' && ['runtime/glb.mjs','runtime/live2d.mjs','runtime/live2dcubismcore.min.js'].includes(rest)){
    const file=path.join(PLUGIN_ROOT,rest)
    if(!fs.existsSync(file))return sendJson(res,404,{error:'Optional runtime not installed'})
    res.writeHead(200,{'Content-Type':'text/javascript','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'})
    return fs.createReadStream(file).on('error',()=>res.destroy?.()).pipe(res)
  }
  if(method==='GET' && rest.startsWith('recorded/')){
    const name=rest.slice('recorded/'.length)
    const live=(await bundledSkins()).find(s=>s.id==='deepseek-live2d')
    const original=name.replace(/\.(intro|hd)\.webp$/,'.webp')
    if(!live?.model || !Object.values(live.model.clips).some(clip=>recordedSheet(clip)===original))
      return sendJson(res,404,{error:'Unknown animation'})
    const file=path.join(original===name?path.join(BUNDLED_SKINS_DIR,'deepseek-live2d'):sheetDir,name)
    if(!fs.existsSync(file))return sendJson(res,404,{error:'Missing animation'})
    res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'private, max-age=3600'})
    return fs.createReadStream(file).on('error',()=>res.destroy?.()).pipe(res)
  }
  if(method==='GET' && rest.startsWith('model/')){
    const [,id,...segments]=rest.split('/')
    if(!isValidSkinId(id))return sendJson(res,404,{error:'model'})
    try{
      const userDir=path.join(USER_SKINS_DIR,id)
      const bundled=!fs.existsSync(userDir)
      const {manifest,read}=await (bundled?bundledModel(id):diskSource(userDir,id))
      const file=segments.join('/')
      if(!rigPlan(manifest).files.includes(file))throw Error('not listed')
      const data=await read(file)
      res.writeHead(200,{'Content-Type':'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':bundled?'private, max-age=3600':'no-store'})
      return res.end(data)
    }catch{return sendJson(res,404,{error:'model'})}
  }
  if (method === 'GET' && /^catalog\/[a-z0-9_-]+\.png$/.test(rest)) {
    const id = rest.slice(8, -4)
    const cache = await readJsonFile(CACHE)
    const item = cache?.skins?.find(s => s.id === id)
    if (!item) {
      sendJson(res, 404, { error: 'Unknown preview' })
      return
    }
    const png = Buffer.from(item.thumbnail, 'base64')
    res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-cache' })
    res.end(png)
    return
  }

  if (rest==='pet-models' && method==='POST') {
    if (req.headers?.['x-dsh-desk-pet']!=='models' || req.headers?.['sec-fetch-site']==='cross-site') {
      sendJson(res,403,{error:'forbidden'})
      return
    }
    try {
      const {skin,op,choice,sessionId}=JSON.parse((await readLimited(req,8192)).toString('utf8'))
      if (!isValidSkinId(skin)) throw Error()
      if (op==='status') {
        const linked=sessionId && await linkedSession(ctx,skin,sessionId)
        sendJson(res,200,{linked:!!linked,current:linked ? currentModel(ctx,sessionId) : null,selected:await readJsonFile(modelFile(skin))})
        return
      }
      if (op==='owner') {
        const file=roleFile(sessionId)
        const id=file && (await readJsonFile(file))?.skin
        sendJson(res,200,{owner:id && isValidSkinId(id) && await linkedSession(ctx,id,sessionId) ? id : null})
        return
      }
      if (op==='save') {
        if (choice!==null && !choice) throw Error()
        await setPetSelection(ctx,skin,choice)
      } else if (op==='efforts' && choice) {
        sendJson(res,200,await petCatalog(ctx,choice))
        return
      } else if (op!=='list') throw Error()
      const current=sessionId && await linkedSession(ctx,skin,sessionId) ? currentModel(ctx,sessionId) : null
      sendJson(res,200,{...await petCatalog(ctx),current,selected:await readJsonFile(modelFile(skin))})
    } catch { sendJson(res,400,{error:'Model unavailable'}) }
    return
  }

  if (rest === 'pet-role/reset' && method === 'POST') {
    if (req.headers?.['x-dsh-desk-pet']!=='reset-role' || req.headers?.['sec-fetch-site']==='cross-site') {
      sendJson(res,403,{error:'forbidden'})
      return
    }
    try {
      const {skin,role}=JSON.parse((await readLimited(req,65536)).toString('utf8'))
      if (!role || role.address!=='' || !role.name?.trim()) throw Error()
      await clearRoles(ctx,skin,role)
      sendJson(res,200,{ok:true})
    } catch {
      sendJson(res,400,{error:'Could not reset pet persona'})
    }
    return
  }

  if (rest === 'pet-role' && method === 'POST') {
    if (req.headers?.['x-dsh-desk-pet'] !== 'role' || req.headers?.['sec-fetch-site'] === 'cross-site') {
      sendJson(res,403,{error:'forbidden'})
      return
    }
    try {
      const result=await saveRole(ctx,JSON.parse((await readLimited(req, MAX_SKIN_BYTES)).toString('utf8')))
      sendJson(res,200,{ok:true,...result})
    } catch {
      sendJson(res,400,{error:'Invalid pet role or workspace'})
    }
    return
  }

  // DSH registers existing directories only. Never accept a path from a skin or request.
  if (rest === 'pet-project' && method === 'POST') {
    if (req.headers?.['x-dsh-desk-pet'] !== 'project' || req.headers?.['sec-fetch-site'] === 'cross-site') {
      sendJson(res, 403, { error: 'forbidden' })
      return
    }
    let directory
    try {
      for (const dir of [path.dirname(PET_PROJECT),PET_PROJECT]) {
        try { await fsp.mkdir(dir, {mode:0o700}) } catch (err) { if (err.code !== 'EEXIST') throw err }
        if (!(await fsp.lstat(dir)).isDirectory()) throw Error('Invalid project directory')
      }
      directory=await fsp.realpath(PET_PROJECT)
      await migrateProjectTitle(ctx)
      const history=await roleHistory(ctx,directory,req.headers['x-pet-skin'])
      const removed=ctx?.get?.('workspaceRegistry')?.archivedSessionIds || []
      const archived=history.filter(id=>removed.includes(id))
      sendJson(res, 200, { path:directory, history,...(archived.length ? {archived} : {}) })
    } catch {
      sendJson(res, 500, { error:directory?'registry':'directory' })
    }
    return
  }

  if (rest === 'skins/template.zip' && method === 'GET') {
    const bytes = await fsp.readFile(path.join(PLUGIN_ROOT, 'assets', 'my-pet.zip'))
    res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="my-pet.zip"' })
    res.end(bytes)
    return
  }

  if (rest === 'skins' && method === 'GET') {
    let offline = false
    if (url.searchParams.has('refresh') || (url.searchParams.has('store') && !fs.existsSync(CACHE))) {
      try {
        refreshing ??= updateCatalog().finally(() => { refreshing = null })
        await refreshing
      } catch {
        offline = true
      }
    }
    const userSkins = await listUserSkins()
    const ids = new Set(userSkins.map(s => s.id))
    const bundled = (await bundledSkins()).filter(s => !ids.has(s.id))
    const skins = [...bundled, ...userSkins]
    const catalog = (await readCatalog()).map(item => {
      const skin = skins.find(s => s.id === item.id)
      return { ...item, incompatible:!compatible(item), installed: !!skin, repair: !!skin?.needsRepair && skin.version === item.version,
        update: !!skin?.fromStore && upgradeAllowed(skin.version, item.version) &&
          (!!skin.needsRepair || skin.version !== item.version) }
    })
    sendJson(res, 200, { skins, catalog, offline })
    return
  }

  if (rest==='skins/manage' && method==='POST') {
    try {
      const skin=await manageSkin(JSON.parse(await readBody(req)))
      sendJson(res,200,{skin})
    } catch(error) {sendJson(res,400,{error:error.message})}
    return
  }
  if (rest==='skins/progress' && (method==='GET'||method==='POST')) {
    const job=jobs.get(url.searchParams.get('key'))
    if (job && method==='POST' && !job.committing) job.controller.abort()
    sendJson(res,200,job ? {done:job.done,total:job.total,committing:!!job.committing} : {})
    return
  }
  if (rest === 'skins/submission' && method === 'POST') {
    await submissionRoute(req, res, USER_SKINS_DIR, sendJson)
    return
  }

  if (rest === 'skins/import' && method === 'POST') {
    try {
      const { manifest, read } = await parseImport(req)
      const skin = await installSkin(manifest, read, 'local',undefined,{replace:url.searchParams.get('replace')})
      sendJson(res, 200, { ok: true, skin })
    } catch (err) {
      sendJson(res, 400, { error: err.message })
    }
    return
  }

  if (rest === 'skins/download' && method === 'POST') {
    let body
    try {
      const raw = await readBody(req)
      body = raw ? JSON.parse(raw) : {}
    } catch (err) {
      sendJson(res, err && err.code === 'body-too-large' ? 413 : 400, { error: 'invalid request body' })
      return
    }
    const id = body && body.id
    if (!isValidSkinId(id) || CODE_SKINS.has(id)) {
      sendJson(res, 400, { error: 'invalid skin id' })
      return
    }
    const key = body.key
    if (key && (typeof key!=='string'|| !/^[a-z0-9-]{8,64}$/i.test(key) || jobs.has(key))) {
      sendJson(res,400,{error:'Invalid job'})
      return
    }
    const job = key ? {controller:new AbortController(),done:0,total:0} : null
    if (job) jobs.set(key,job)
    try {
      const skin = await downloadCatalogSkin(id,job)
      sendJson(res, 200, { ok: true, skin })
    } catch (err) {
      const status = err && Number.isInteger(err.status) ? err.status : 502
      sendJson(res, status, { error: job?.controller.signal.aborted ? 'Cancelled' : err instanceof Error ? err.message : 'download failed' })
    } finally { if (job) jobs.delete(key) }
    return
  }

  const parts = rest.split('/')
  if (parts[0] === 'skins' && parts[1] && parts[2] === 'files' && parts.length >= 4 && method === 'GET') {
    const id = decodeURIComponent(parts[1])
    const rel = decodeURIComponent(parts.slice(3).join('/'))
    if (!isValidSkinId(id)) {
      sendJson(res, 400, { error: 'invalid skin id' })
      return
    }
    if (CODE_SKINS.has(id)) {
      sendJson(res, 404, { error: 'not found' })
      return
    }
    // A downloaded skin shadows a bundled one of the same id, so a user can
    // override a shipped skin without touching the plugin directory.
    const userDir = path.join(USER_SKINS_DIR, id)
    if (fs.existsSync(userDir)) {
      serveStaticFile(res, userDir, rel)
      return
    }
    serveStaticFile(res, path.join(BUNDLED_SKINS_DIR, id), rel)
    return
  }

  if (parts[0] === 'skins' && parts[1] && parts.length === 2 && method === 'DELETE') {
    const id = decodeURIComponent(parts[1])
    if (!isValidSkinId(id) || CODE_SKINS.has(id)) {
      sendJson(res, 400, { error: 'cannot delete a code-drawn or invalid skin' })
      return
    }
    // Only a downloaded copy can be deleted; the bundled directory is read-only.
    const target = path.join(USER_SKINS_DIR, id)
    const manifest = await readJsonFile(path.join(target, 'manifest.json'))
    if (changing.has(id) || manifest?.id !== id || !fs.lstatSync(target).isDirectory()) {
      sendJson(res, 400, { error: 'only a downloaded skin can be removed' })
      return
    }
    changing.add(id)
    try {
      const staging=await fsp.mkdtemp(path.join(USER_SKINS_DIR,'.removing-'))
      const moved=[]
      try {
        for(const file of [target,backupDir(id)]) {
          if(file!==target && !fs.existsSync(file)) continue
          const dest=path.join(staging,path.basename(file))
          await fsp.rename(file,dest)
          moved.push([dest,file])
        }
        if (req.headers?.['x-dsh-desk-pet']==='clear-settings' && req.headers?.['sec-fetch-site']!=='cross-site') await clearRoles(ctx,id)
      } catch(error) {
        await Promise.all(moved.map(([dest,file])=>fsp.rename(dest,file)))
        await fsp.rmdir(staging)
        throw error
      }
      await fsp.rm(staging,{recursive:true,force:true}).catch(()=>{})
    } catch {
      sendJson(res,500,{error:'Removal failed. Refresh and retry.'})
      return
    } finally { changing.delete(id) }
    sendJson(res, 200, { ok: true, id })
    return
  }

  if (rest === 'icon.png' && method === 'GET') {
    serveStaticFile(res, PLUGIN_ROOT, 'icon.png')
    return
  }

  if (rest === 'notify' && method === 'GET') {
    const sinceParam = Number(url.searchParams.get('since') ?? NaN)
    const since = Number.isFinite(sinceParam) && sinceParam >= 0 ? sinceParam : notifySeq
    const events = notifyQueue.filter((item) => item.seq > since)
    sendJson(res, 200, { seq: notifySeq, events, ready: notifyReady })
    return
  }

  if (rest === 'reveal' && method === 'POST') {
    sendJson(res, 200, await revealDesktopWindow())
    return
  }

  sendJson(res, 404, { error: 'not found' })
}

export function apply(ctx) {
  if (!ctx || !ctx.webServer || typeof ctx.webServer.register !== 'function') return
  if (PET_PROJECT===legacyProject) {
    void migrateProjectTitle(ctx)
    // Some hosts load the registry after the plugin. The chat route also retries.
    if(typeof ctx.inject==='function'){
      try {
        ctx.inject(['workspaceRegistry','workspaceController'],scope=>{void migrateProjectTitle(scope)})
      } catch { /* Older hosts may not provide the optional controller. */ }
    }
  }
  const register = () =>
    ctx.webServer.register({
      kind: 'prefix',
      path: ROUTE_PREFIX,
      handler: (req, res) => {
        Promise.resolve(handleDeskPetRequest(req, res, ctx)).catch((err) => {
          if (!res.headersSent && !res.writableEnded) {
            sendJson(res, 500, { error: 'internal error' })
          }
        })
      },
    })
  if (typeof ctx.effect === 'function') {
    ctx.effect(()=>()=>stopDesktop(),'dsh-desk-pet: desktop window')
    ctx.effect(register, 'dsh-desk-pet: skin & notify route')
  } else {
    register()
  }

  if (typeof ctx.on === 'function') {
    if (typeof ctx.effect==='function') ctx.effect(()=>registerPetRoles(ctx),'dsh-desk-pet: chat persona')
    else registerPetRoles(ctx)
    const listen = () => {
      const off = ctx.on('session/event', (session, event) => {
        if (!shouldNotifySession(session)) return
        const sessionId = sessionIdOf(session)
        if (!sessionId || !event || typeof event !== 'object') return

        if (event.type === 'turn/start' || event.type === 'turn/end') {
          const pending = completionTimers.get(sessionId)
          if (pending) clearTimeout(pending)
          completionTimers.delete(sessionId)
          if (event.type === 'turn/start') lastReplyBySession.delete(sessionId)
        }

        if (event.type === 'assistant/message') {
          const text = extractLastAssistantText(event)
          if (text) lastReplyBySession.set(sessionId, text)
          return
        }

        if (event.type === 'turn/end') {
          const kind = event.data && event.data.reason && event.data.reason.kind
          const turn = event.data?.turn
          const replyText = lastReplyBySession.get(sessionId) || ''
          lastReplyBySession.delete(sessionId)
          if (kind !== 'completed' && kind !== 'error' && kind !== 'max-tokens') return

          if (kind === 'completed') {
            const schedule = () => {
              const timer = setTimeout(async () => {
                const busy = await hasRunningSubwork(ctx, sessionId)
                // A newer turn or plugin unload may have superseded this check.
                if (completionTimers.get(sessionId) !== timer) return
                if (busy) return schedule()
                completionTimers.delete(sessionId)
                pushNotifyEvent({ kind, sessionId, turn, summary: replyText })
              }, ACTIVITY_GATE_DELAY_MS)
              completionTimers.set(sessionId, timer)
            }
            schedule()
          } else {
            pushNotifyEvent({ kind, sessionId, turn, summary: replyText })
          }
        }
      })
      notifyReady = true
      return () => {
        notifyReady = false
        if (typeof off === 'function') off()
        for (const timer of completionTimers.values()) clearTimeout(timer)
        completionTimers.clear()
        lastReplyBySession.clear()
        notifyQueue.length = 0
      }
    }
    if (typeof ctx.effect === 'function') {
      ctx.effect(listen, 'dsh-desk-pet: session completion notify')
    } else {
      listen()
    }
  }
}
