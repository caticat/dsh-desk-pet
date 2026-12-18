/**
 * Host half of dsh-desk-pet.
 *
 * Exposes a lightweight prefix route (`/dsh-desk-pet`) on `ctx.webServer` so
 * the Client settings panel can list built-in, local (`~/.dsh/desk-pet-skins`),
 * and catalog skins, serve layer assets safely, and download/remove catalog
 * skins without browser CORS issues.
 */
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
const ALLOWED_LAYERS = new Set(['body', 'ahoge', 'earL', 'earR', 'tail', 'fxL', 'fxR', 'blink'])
const ALLOWED_EXT_MIME = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
}
const MAX_BODY_BYTES = 64 * 1024
const MAX_ASSET_BYTES = 4 * 1024 * 1024
const MAX_REPLY_TEXT = 4000
const ACTIVITY_GATE_DELAY_MS = 1500
const MAX_NOTIFY_EVENTS = 20

// In-memory notification ring buffer populated by Host `session/event` listeners
// and polled by the Client half (`GET /dsh-desk-pet/notify?since=<seq>`).
let notifySeq = 0
const notifyQueue = []
const lastReplyBySession = new Map()
const completionTimers = new Map()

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
  const id = (session && session.header && session.header.id) ?? (session && session.id)
  return typeof id === 'string' && id.length > 0 ? id : null
}

function extractLastAssistantText(event) {
  if (!event || event.type !== 'assistant/message') return null
  const content = event.data && event.data.message && event.data.message.content
  if (!Array.isArray(content)) return null
  for (let i = content.length - 1; i >= 0; i -= 1) {
    const block = content[i]
    if (!block || block.type !== 'text' || typeof block.text !== 'string') continue
    const text = block.text.trim()
    if (!text) continue
    return text.length > MAX_REPLY_TEXT ? text.slice(0, MAX_REPLY_TEXT) : text
  }
  return null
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
    const activity = await ctx.waterfall('workspace/session-activity', { sessionId })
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
const BUNDLED_SKINS_DIR = path.join(PLUGIN_ROOT, 'assets', 'skins')
const CATALOG_PATH = path.join(BUNDLED_SKINS_DIR, 'catalog.json')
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

function normalizePoses(id, rawPoses) {
  const poses = {}
  if (!rawPoses || typeof rawPoses !== 'object') return poses
  for (const [poseName, entry] of Object.entries(rawPoses)) {
    if (!SKIN_ID_RE.test(poseName)) continue
    if (typeof entry === 'string' && isSafeRelPath(entry)) {
      poses[poseName] = { body: `${ROUTE_PREFIX}/skins/${encodeURIComponent(id)}/files/${entry}` }
      continue
    }
    if (!entry || typeof entry !== 'object') continue
    const mapped = {}
    for (const [layerKey, relPath] of Object.entries(entry)) {
      if (!ALLOWED_LAYERS.has(layerKey) || !isSafeRelPath(relPath)) continue
      mapped[layerKey] = `${ROUTE_PREFIX}/skins/${encodeURIComponent(id)}/files/${relPath}`
    }
    if (mapped.body) poses[poseName] = mapped
  }
  return poses
}

function normalizeSkinManifest(manifest, source, baseId) {
  if (!manifest || typeof manifest !== 'object') return null
  const id = isValidSkinId(manifest.id) ? manifest.id : baseId
  if (!isValidSkinId(id)) return null
  const poses = normalizePoses(id, manifest.poses)
  if (source !== 'code' && Object.keys(poses).length === 0) return null
  return {
    id,
    name: manifest.name && typeof manifest.name === 'object' ? manifest.name : { zh: id, en: id },
    description: manifest.description && typeof manifest.description === 'object' ? manifest.description : { zh: '', en: '' },
    version: typeof manifest.version === 'string' ? manifest.version : '0.1.0',
    builtin: source === 'bundled',
    source,
    installed: true,
    renderer: manifest.renderer === 'slime' ? 'slime' : 'layers',
    overhang: normalizeOverhang(manifest.overhang),
    preview: isSafeRelPath(manifest.preview)
      ? `${ROUTE_PREFIX}/skins/${encodeURIComponent(id)}/files/${manifest.preview}`
      : (poses['idle-calm'] && poses['idle-calm'].body) || null,
    poses,
  }
}

// Bundled skins are discovered from disk, not listed by hand: each directory
// under `assets/skins/` with a manifest is one skin. The slime stays in code.
async function bundledSkins() {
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
      zh: '经典原创矢量凝胶史莱姆，随上下文占用率变色呼吸',
      en: 'Original vector gel slime that shifts colour and breathing with usage',
    },
    version: '1.0.0',
    builtin: true,
    source: 'code',
    installed: true,
    renderer: 'slime',
    overhang: 0,
    preview: null,
    poses: null,
  })
  return list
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
    const normalized = normalizeSkinManifest(manifest, 'user', entry.name)
    if (normalized) list.push(normalized)
  }
  return list
}

async function readCatalog() {
  const data = await readJsonFile(CATALOG_PATH)
  if (!data || !Array.isArray(data.skins)) return []
  return data.skins.filter((item) => item && isValidSkinId(item.id))
}

function isAllowedDownloadUrl(urlStr) {
  try {
    const parsed = new URL(urlStr)
    return parsed.protocol === 'https:' && parsed.hostname === 'raw.githubusercontent.com'
  } catch {
    return false
  }
}

async function fetchBytes(urlStr) {
  if (!isAllowedDownloadUrl(urlStr)) {
    throw new Error('disallowed download host')
  }
  const resp = await fetch(urlStr, { redirect: 'error', signal: AbortSignal.timeout(20000) })
  if (!resp.ok) {
    const err = new Error(`HTTP ${resp.status} for ${urlStr}`)
    err.status = resp.status
    throw err
  }
  const lenHeader = Number(resp.headers.get('content-length') || 0)
  if (lenHeader > MAX_ASSET_BYTES) {
    throw new Error('asset exceeds size limit')
  }
  const buf = Buffer.from(await resp.arrayBuffer())
  if (buf.length > MAX_ASSET_BYTES) {
    throw new Error('asset exceeds size limit')
  }
  return buf
}

async function downloadCatalogSkin(id) {
  const catalog = await readCatalog()
  const entry = catalog.find((item) => item.id === id)
  if (!entry) {
    const err = new Error('skin not found in catalog')
    err.status = 404
    throw err
  }
  if (!entry.manifestUrl || !isAllowedDownloadUrl(entry.manifestUrl)) {
    const err = new Error('skin is not yet published')
    err.status = 404
    throw err
  }
  const manifestBuf = await fetchBytes(entry.manifestUrl)
  const manifest = JSON.parse(manifestBuf.toString('utf8'))
  const required = ['idle-calm', 'idle-full', 'idle-anxious', 'idle-critical',
    'thinking', 'working-calm', 'working-stressed', 'waiting', 'grabbed']
  const skin = normalizeSkinManifest(manifest, 'user', id)
  if (!skin || manifest.id !== id || skin.renderer !== 'layers' || required.some(key => !skin.poses[key]?.body)) {
    throw new Error('incomplete skin manifest')
  }
  const baseDirUrl = entry.manifestUrl.slice(0, entry.manifestUrl.lastIndexOf('/') + 1)
  const relFiles = new Set()
  if (isSafeRelPath(manifest.preview)) relFiles.add(manifest.preview)
  if (manifest.poses && typeof manifest.poses === 'object') {
    for (const val of Object.values(manifest.poses)) {
      if (typeof val === 'string' && isSafeRelPath(val)) relFiles.add(val)
      else if (val && typeof val === 'object') {
        for (const [layerKey, rel] of Object.entries(val)) {
          if (ALLOWED_LAYERS.has(layerKey) && isSafeRelPath(rel)) relFiles.add(rel)
        }
      }
    }
  }
  if (relFiles.size === 0) {
    throw new Error('skin manifest has no valid assets')
  }

  const targetDir = path.join(USER_SKINS_DIR, id)
  const tmpDir = path.join(USER_SKINS_DIR, `.tmp-${id}-${Date.now()}`)
  await fsp.mkdir(tmpDir, { recursive: true })
  try {
    await fsp.writeFile(path.join(tmpDir, 'manifest.json'), JSON.stringify({ ...manifest, id }, null, 2))
    for (const rel of relFiles) {
      const bytes = await fetchBytes(baseDirUrl + rel)
      if (!bytes.length || (/\.png$/i.test(rel) && !bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')))) {
        throw new Error('invalid skin image: ' + rel)
      }
      const dest = resolveInside(tmpDir, rel)
      if (!dest) throw new Error('unsafe path in manifest')
      await fsp.mkdir(path.dirname(dest), { recursive: true })
      await fsp.writeFile(dest, bytes)
    }
    const previous = tmpDir + '.old'
    const replacing = fs.existsSync(targetDir)
    if (replacing) await fsp.rename(targetDir, previous)
    try {
      await fsp.rename(tmpDir, targetDir)
    } catch (err) {
      if (replacing) await fsp.rename(previous, targetDir)
      throw err
    }
    if (replacing) await fsp.rm(previous, { recursive: true, force: true }).catch(() => {})
  } catch (err) {
    await fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
    throw err
  }
  return skin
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
    'Cache-Control': 'public, max-age=3600',
  })
  fs.createReadStream(full).pipe(res)
}

export async function handleDeskPetRequest(req, res) {
  const url = new URL(req.url || '/', 'http://localhost')
  const pathname = url.pathname
  const rest = pathname.startsWith(ROUTE_PREFIX)
    ? pathname.slice(ROUTE_PREFIX.length).replace(/^\/+/, '')
    : ''
  const method = (req.method || 'GET').toUpperCase()

  if (method === 'GET' && /^catalog\/[a-z0-9_-]+\.png$/.test(rest)) {
    serveStaticFile(res, path.join(PLUGIN_ROOT, 'assets'), rest)
    return
  }

  if (rest === 'skins' && method === 'GET') {
    const bundled = await bundledSkins()
    const userSkins = await listUserSkins()
    const installedIds = new Set([...bundled, ...userSkins].map((s) => s.id))
    const catalog = (await readCatalog()).map((item) => ({
      ...item,
      installed: installedIds.has(item.id),
    }))
    sendJson(res, 200, { skins: [...bundled, ...userSkins], catalog })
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
    try {
      const skin = await downloadCatalogSkin(id)
      sendJson(res, 200, { ok: true, skin })
    } catch (err) {
      const status = err && Number.isInteger(err.status) ? err.status : 502
      sendJson(res, status, { error: err instanceof Error ? err.message : 'download failed' })
    }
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
    if (!fs.existsSync(target)) {
      sendJson(res, 400, { error: 'only a downloaded skin can be removed' })
      return
    }
    await fsp.rm(target, { recursive: true, force: true })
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
    sendJson(res, 200, { seq: notifySeq, events })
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
  const register = () =>
    ctx.webServer.register({
      kind: 'prefix',
      path: ROUTE_PREFIX,
      handler: (req, res) => {
        Promise.resolve(handleDeskPetRequest(req, res)).catch((err) => {
          if (!res.headersSent && !res.writableEnded) {
            sendJson(res, 500, { error: 'internal error' })
          }
        })
      },
    })
  if (typeof ctx.effect === 'function') {
    ctx.effect(register, 'dsh-desk-pet: skin & notify route')
  } else {
    register()
  }

  if (typeof ctx.on === 'function') {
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
                pushNotifyEvent({ kind, sessionId, summary: replyText })
              }, ACTIVITY_GATE_DELAY_MS)
              completionTimers.set(sessionId, timer)
            }
            schedule()
          } else {
            pushNotifyEvent({ kind, sessionId, summary: replyText })
          }
        }
      })
      return () => {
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
