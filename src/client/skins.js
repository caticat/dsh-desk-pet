import { isChibiCompanion, isStoreCompanion, standingRoles, bundledNames, byCompanionOrder, publicPersona, resolvePose, normalizeSpeech, required as BASE_POSES, normalizeMotion } from '../../actions.js'
import { React } from './runtime.js'
import { DEFAULT_SKIN, normalizeSkin, store, writeSettings } from './state.js'

// AI art has a transparent bottom margin. Add visible overlap in 128px units.
// Keep the contact plane fixed as the seated companion changes tools.
const depth = {sleeping:7, celebrating:3}
export function perchOverhang(meta, size, pose) {
  const margin = Number.isFinite(meta?.overhang) ? meta.overhang : 0
  // The Q art ends at y=243/256. Keep its feet above the first text line,
  // including at the maximum 256px size.
  if (isChibiCompanion(meta)) return Math.round(Math.min(size * margin, size * 13 / 256 + 13))
  const extra = isStoreCompanion(meta) ? (depth[pose] ?? 12) : 0
  return Math.round(size * (margin + extra / 128))
}

var ROUTE_SEGMENT = '/dsh-desk-pet'

export var BUILTIN_SKINS = [
  ...Object.entries(bundledNames).map(([id,label])=>({
    id,kind:'layers',builtin:true,overhang:['deepseek-3d','deepseek-live2d'].includes(id)?.137:.18,name:{zh:label,en:label},
    description:{
      'deepseek-live2d':{zh:'六组动作，支持实时和预渲染播放。',en:'Six real-time or recorded animations.'},
      'deepseek-3d':{zh:'Blender 骨骼模型 · 六种动作。',en:'Blender model with six animations.'},
      deepseek:{zh:'无花版 · 蓝发与白色发带，19 种姿态。',en:'Blue hair and white headband · 19 poses.'},
      whale:{zh:'女仆装与向日葵发饰，19 种姿态。',en:'Maid outfit and sunflower · 19 poses.'},
      'whale-hoodie':{zh:'米白卫衣与 Claude 工牌，19 种姿态。',en:'Cream hoodie and Claude badge · 19 poses.'}
    }[id]
  })),
  {
    id: 'slime',
    kind: 'slime',
    builtin: true,
    overhang: 0,
    name: { zh: '凝胶史莱姆（经典）', en: 'Gel Slime (Classic)' },
    description: {
      zh: '19 种姿态，随上下文变色，查阅时翻书，执行时打开终端。',
      en: '19 poses with context colours, a book and a terminal.',
    },
  },
]

// The mount prefix matters when DSH is served under a sub-path: the browser
// resolves `/dsh-desk-pet/...` against the document, not the server root.
export function routeBase() {
  try {
    var base = window.document && window.document.baseURI
    if (typeof base !== 'string' || !base.length) return ROUTE_SEGMENT
    var parsed = new URL(base)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return ROUTE_SEGMENT
    return parsed.pathname.replace(/\/+$/, '') + ROUTE_SEGMENT
  } catch (error) {
    return ROUTE_SEGMENT
  }
}

export var skinState = {
  list: BUILTIN_SKINS.slice(),
  catalog: [],
  loaded: false,
  error: null,
  busy: null,
}
var skinListeners = []

function notifySkins() {
  var list = skinListeners.slice()
  for (var i = 0; i < list.length; i++) {
    try {
      list[i]()
    } catch (error) {
      /* One failing listener must not stop the others. */
    }
  }
}

function putSkins(patch) {
  skinState = Object.assign({}, skinState, patch)
  notifySkins()
}

function skinList() {
  return skinState.list.length ? skinState.list : BUILTIN_SKINS
}

export function skinMeta(id) {
  var list = skinList()
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i]
  }
  for (var j = 0; j < BUILTIN_SKINS.length; j++) {
    if (BUILTIN_SKINS[j].id === id) return BUILTIN_SKINS[j]
  }
  return null
}

export const variants=['deepseek-live2d','deepseek','deepseek-3d']
export function profileList(list,settings){
  const active=variants.includes(settings.skin)?settings.skin:settings.deepseekProfile
  const visible=list.some(item=>item.builtin && item.id===active)?active:
    list.find(item=>item.builtin && variants.includes(item.id))?.id
  return list.filter(item=>!item.builtin || !variants.includes(item.id) || item.id===visible)
}
export function appearance(profile, settings, list=skinList()) {
  if (!profile?.builtin || !variants.includes(profile.id)) return profile
  const id=settings.appearances?.[profile.id] || profile.id
  return list.find(item=>item.builtin && item.id===id && (item.rig || item.poses)) || profile
}

export function skinKindOf(id) {
  var meta = skinMeta(id)
  return meta && meta.kind === 'slime' ? 'slime' : 'layers'
}

// A skin without a pose table is the code-drawn slime, so returning null here
// lets WhaleArt fall through to PetArt. Layer skins always carry poses, which
// the Host resolves to asset URLs.
export function layersOf(id, pose, literal) {
  var meta = skinMeta(id)
  var poses = meta && meta.poses
  if (!poses) return null
  return poses[resolvePose(meta,pose,literal || store.get().settings.defaultActions?.[id]===true)] || null
}

// The Host reports asset paths rooted at the bare route segment, because the
// server never knows the browser's mount prefix. Re-root them here: under a
// sub-path deployment `/dsh-desk-pet/...` would otherwise resolve against the
// document root and every sprite would 404.
export function mountPath(url) {
  if (typeof url !== 'string' || !url.length) return url || null
  if (url.charAt(0) !== '/') return url
  if (url.indexOf(ROUTE_SEGMENT + '/') !== 0 && url !== ROUTE_SEGMENT) return url
  return routeBase() + url.slice(ROUTE_SEGMENT.length)
}

function remapPoses(poses) {
  if (!poses || typeof poses !== 'object') return poses || null
  var out = {}
  for (var pose in poses) {
    var entry = poses[pose]
    if (typeof entry === 'string') {
      out[pose] = { body: mountPath(entry) }
      continue
    }
    if (!entry || typeof entry !== 'object') continue
    var layers = {}
    for (var layer in entry) {
      layers[layer] = mountPath(entry[layer])
    }
    out[pose] = layers
  }
  return out
}

// The Host reports skins in its own shape (`preview`, `renderer`, `poses`
// rooted at the route segment); normalize once so the panel and the
// renderer only ever see one form.
function normalizeSkinEntry(entry) {
  if (!entry || typeof entry !== 'object') return null
  var id = normalizeSkin(entry.id)
  if (id !== entry.id) return null
  return {
    id: id,
    rig: ['glb','live2d'].includes(entry.renderer) && entry.model ? {...entry.model,type:entry.renderer,recorded:entry.recorded===true} : null,
    kind: entry.renderer === 'slime' || entry.kind === 'slime' ? 'slime' : 'layers',
    // Older Hosts returned builtin=false for bundled skins. Only user copies are removable.
    fromStore: !!entry.fromStore, needsRepair: !!entry.needsRepair,
    version: entry.version, revision:entry.revision, backupVersion:entry.backupVersion,minPluginVersion:entry.minPluginVersion,
    persona: publicPersona(entry.persona),
    motion: normalizeMotion(entry.motion), speech: normalizeSpeech(entry.speech),
    builtin: entry.source !== 'user',
    overhang: Number.isFinite(entry.overhang) ? entry.overhang : 0,
    name: entry.source!=='user' && Object.hasOwn(bundledNames,id)?{zh:bundledNames[id],en:bundledNames[id]}:entry.name, github: entry.github, author: entry.author, license: entry.license, tags: entry.tags, category: entry.category,
    description: entry.description,
    thumbUrl: mountPath(entry.preview || entry.thumbUrl),
    poses: remapPoses(entry.poses),
  }
}

var skinRequest = 0
export function loadSkins(query) {
  var request = ++skinRequest
  if (typeof window.fetch !== 'function') return Promise.resolve()
  putSkins({ refreshing: !!query })
  return window
    .fetch(routeBase() + '/skins' + (query || ''), { headers: { accept: 'application/json' } })
    .then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status)
      return resp.json()
    })
    .then(function (data) {
      if (request !== skinRequest) return
      if (!data || !Array.isArray(data.skins)) throw new Error('malformed skin list')
      const previous = new Map(skinState.list.map(item=>[item.id,item]))
      var list = []
      for (var i = 0; i < data.skins.length; i++) {
        var normalized = normalizeSkinEntry(data.skins[i])
        if (normalized) {
          list.push(normalized)
        }
      }
      // A valid Host always has bundled skins. A transient empty response must
      // not erase a user's choice or cached artwork.
      if (!list.length) throw new Error('Empty skin list')
      const original=list.find(s=>s.builtin && s.id==='deepseek')
      if(original) for(const item of list) {
        if(item.builtin && variants.includes(item.id) && item.rig){
          item.speech=original.speech
          item.poses=original.poses
        }
      }
      putSkins({
        list:list.map(item=>{
          const old=previous.get(item.id)
          return old && JSON.stringify(old)===JSON.stringify(item)?old:item
        }).sort(byCompanionOrder),
        offline: !!data.offline, refreshing: false,
        catalog: Array.isArray(data.catalog) ? data.catalog : [],
        loaded: true,
        error: null,
      })
      // A skin can disappear between runs (its directory removed, or the
      // catalogue entry withdrawn). Fall back rather than rendering a
      // different creature while the setting still names the missing one.
      var current = store.get().settings.skin
      var known = false
      for (var k = 0; k < list.length; k++) {
        if (list[k].id === current) {
          known = true
          break
        }
      }
      if (!known && current !== DEFAULT_SKIN) {
        const legacy = Object.hasOwn(standingRoles,current) && list.some(item => item.id === 'deepseek')
        writeSettings({ skin: legacy ? 'deepseek' : DEFAULT_SKIN })
      }
    })
    .catch(function (error) {
      // Keep the built-ins: the pet must stay usable without the Host half.
      if (request !== skinRequest) return
      putSkins({ refreshing: false, loaded: true, error: String((error && error.message) || error) })
    })
}

// A successful mutation is final. A failed GET must never replay a write.
async function reconcileSkin(entry) {
  const item=normalizeSkinEntry(entry)
  if(item && item.poses) {
    const old=skinMeta(item.id)
    const list=skinState.list.filter(s=>s.id!==item.id)
    if(old)item.backupVersion=entry.backupVersion || (old.version!==item.version?old.version:old.backupVersion)
    putSkins({list:[...list,item],catalog:skinState.catalog.map(row=>row.id===item.id ?
      {...row,installed:true,update:item.fromStore && row.version!==item.version,repair:false}:row)})
  }
  await loadSkins()
}

export function downloadSkin(id, activate) {
  var previous = store.get().settings.skin
  if (typeof window.fetch !== 'function') return Promise.reject(new Error('unsupported'))
  const key=window.crypto?.randomUUID?.() || (window.crypto?.getRandomValues && Array.from(window.crypto.getRandomValues(new Uint32Array(4)),v=>v.toString(16).padStart(8,'0')).join(''))
  const url=routeBase()+'/skins/progress?key='+key
  let timer
  if (key) timer=window.setInterval(async()=>{
    try {
      const result=await (await window.fetch(url,{cache:'no-store'})).json()
      if (skinState.job===url && result.total) putSkins({progress:result})
    } catch { /* The download request reports the final result. */ }
  },600)
  putSkins({ busy: id, job:key?url:null, progress:null, retry:null })
  return window
    .fetch(routeBase() + '/skins/download', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id, key }),
    })
    .then(function (resp) {
      return resp.json().then(function (data) {
        if (!resp.ok) throw new Error((data && data.error) || 'HTTP ' + resp.status)
        return data
      })
    })
    .then(data=>reconcileSkin(data.skin))
    .then(function () {
      putSkins({ busy: null })
      if (skinMeta(id) && activate && store.get().settings.skin === previous) writeSettings({ skin: id })
    })
    .catch(function (error) {
      putSkins({ busy: null, retry:error.message==='Cancelled'?null:{id,activate,previous} })
      throw error
    }).finally(()=>{if(timer)window.clearInterval(timer);putSkins({job:null,progress:null})})
}

export async function manageSkin(action,id,copyId) {
  const previous = store.get().settings.skin
  putSkins({busy:id})
  try {
    const response = await window.fetch(routeBase()+'/skins/manage',{method:'POST',
      headers:{'content-type':'application/json'},body:JSON.stringify({action,id,copyId})})
    const data = await response.json()
    if (!response.ok) throw Error(data.error)
    await reconcileSkin(data.skin)
    if (action==='copy' && previous === store.get().settings.skin) writeSettings({skin:data.skin.id})
  } finally {putSkins({busy:null})}
}

export function importError(message, t) {
  if (message==='Cancelled') return t('v.cancelled')
  if (/Incompatible/.test(message)) return t('v.incompatible')
  var detail = message.slice(message.indexOf(':') + 1).trim()
  if (/already exists|already installed/i.test(message)) return t('skin.conflict')
  if (/skin is busy/i.test(message)) return t('skin.busy')
  if (/^Unknown layer:/.test(message)) return t('skin.badLayer') + ' · ' + detail
  if (/fetch|network|offline|timed? ?out/i.test(message)) return t('skin.retry')
  if (/^Missing pose:/.test(message)) return t('skin.missing') + ' · ' + detail
  if (/^Missing image:/.test(message)) return t('skin.missingImage') + ' · ' + detail
  if (/^Invalid strip:/.test(message)) return t('skin.badStrip') + ' · ' + detail
  if (/^Invalid image/.test(message)) return t('skin.badImage') + ' · ' + detail
  if (/skin id/i.test(message)) return t('skin.badId')
  if (/manifest|JSON/i.test(message)) return t('skin.badManifest')
  if (/too large|exceeds|Invalid upload/i.test(message)) return t('skin.limits')
  return message
}

export async function importSkin(files, kind, replace) {
  putSkins({ busy: ':import' })
  try {
    var body
    var headers = {}
    var limit = 32 * 1024 * 1024
    if (kind === 'image') {
      var image = files[0]
      if (image.size > 4 * 1024 * 1024 || !/\.(png|webp|gif)$/i.test(image.name)) throw new Error('Invalid image: ' + image.name)
      var title = image.name.replace(/\.[^.]+$/, '')
      var filename = 'pet.' + image.name.split('.').pop().toLowerCase()
      var single = { id: 'pet-' + Date.now().toString(36), name: { zh: title, en: title }, poses: {} }
      BASE_POSES.forEach(function (key) { single.poses[key] = { body: filename } })
      body = new FormData()
      body.append('manifest.json', new Blob([JSON.stringify(single)], { type: 'application/json' }), 'manifest.json')
      body.append(filename, image)
    } else if (kind === 'folder') {
      var manifest = files.find(function (file) {
        return file.webkitRelativePath.split('/').length === 2 && file.name === 'manifest.json'
      })
      if (!manifest || manifest.size > 65536) throw new Error('Select a folder containing manifest.json')
      var data
      try { data = JSON.parse((await manifest.text()).replace(/^\uFEFF/, '')) }
      catch (error) { throw new Error('Invalid manifest.json') }
      var paths = new Set(['manifest.json', data.preview])
      if(['glb','live2d'].includes(data.renderer))for(const f of data.model.files)paths.add(f)
      Object.values(data.poses || {}).forEach(function (pose) {
        if (typeof pose === 'string') paths.add(pose)
        else Object.values(pose || {}).forEach(function (file) { paths.add(file) })
      })
      body = new FormData()
      files.forEach(function (file) {
        var rel = file.webkitRelativePath.split('/').slice(1).join('/')
        if (!paths.has(rel) || (rel !== 'manifest.json' && !/\.(png|webp|gif|glb|moc3|json)$/i.test(rel))) return
        limit -= file.size
        if (limit < 0) throw new Error('Skin exceeds 32 MiB')
        body.append(rel, file)
      })
    } else {
      body = files[0]
      if (body.size > limit) throw new Error('ZIP exceeds 32 MiB')
      headers['content-type'] = 'application/zip'
    }
    var resp = await window.fetch(routeBase() + '/skins/import'+(replace?'?replace='+encodeURIComponent(replace):''), { method: 'POST', headers: headers, body: body })
    var result = await resp.json()
    if (!resp.ok || !result.skin) throw new Error(result.error || 'HTTP ' + resp.status)
    await reconcileSkin(result.skin)
    return result.skin.id
  } finally {
    putSkins({ busy: null })
  }
}

export function removeSkin(id,clear=false) {
  if (typeof window.fetch !== 'function') return Promise.reject(new Error('unsupported'))
  putSkins({ busy: id })
  return window
    .fetch(routeBase() + '/skins/' + encodeURIComponent(id), { method:'DELETE',headers:clear ? {'x-dsh-desk-pet':'clear-settings'} : {} })
    .then(function (resp) {
      return resp.json().then(function (data) {
        if (!resp.ok) throw new Error((data && data.error) || 'HTTP ' + resp.status)
        return data
      })
    })
    .then(function () {
      // DELETE is authoritative even if the subsequent catalog request fails.
      putSkins({
        list: skinState.list.filter(item => item.id !== id),
        catalog: skinState.catalog.map(item => item.id === id
          ? { ...item, installed: false, update: false, repair: false } : item),
        retry: skinState.retry?.id === id ? null : skinState.retry,
      })
      var current = store.get().settings.skin
      if (current === id) writeSettings({ skin: DEFAULT_SKIN })
      return loadSkins()
    })
    .finally(() => putSkins({ busy: null }))
}

export function useSkins() {
  var pair = React.useState(skinState)
  var setSnapshot = pair[1]
  React.useEffect(function () {
    var listener = function () {
      setSnapshot(skinState)
    }
    skinListeners.push(listener)
    listener()
    return function () {
      var index = skinListeners.indexOf(listener)
      if (index >= 0) skinListeners.splice(index, 1)
    }
  }, [])
  return pair[0]
}
