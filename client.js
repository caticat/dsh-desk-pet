// dsh-desk-pet — Client module
//
// Renders an original, procedurally drawn pet into the frame-wide
// `shell.overlay` slot and mirrors the *currently selected* Session's context
// pressure onto it. Three entry points are registered:
//
//   shell.overlay              the pet itself (fixed, click-through by default)
//   conversation.composer.dock renderless probe reporting which Session the
//                              Conversation currently shows, so switching
//                              Sessions moves the pet's reading with it
//   settings.section           pointer mode, size and position controls
//
// No Session event, tool, prompt or Host service is added.

window.__ModuleLoader__.load({
  id: 'dsh-desk-pet',
  factory(require) {
    var React = require('react')
    var h = React.createElement

    // ---------------------------------------------------------------------
    // Persisted settings
    // ---------------------------------------------------------------------

    var STORAGE_KEY = 'dsh-desk-pet.settings'
    // A hot reload re-evaluates this module, creating a fresh set of module-level
    // singletons while the previous instance's component may still be mounted.
    // Ownership therefore lives on `window`, not in this module, so the newest
    // instance can retire a stale one instead of both painting a pet.
    var OWNER_KEY = '__DSH_DESK_PET_OWNER__'
    var MODULE_TOKEN = Math.random().toString(36).slice(2)

    function claimOwnership() {
      try {
        window[OWNER_KEY] = MODULE_TOKEN
      } catch (error) {
        /* A frozen window still works, just without the hand-off. */
      }
    }

    function superseded() {
      try {
        var owner = window[OWNER_KEY]
        return typeof owner === 'string' && owner.length > 0 && owner !== MODULE_TOKEN
      } catch (error) {
        return false
      }
    }

    // A reload can leave the previous pet in the DOM without its component ever
    // rendering again, so the new instance removes any pet node owned by another
    // module instance. Each pet carries the token that created it, so this never
    // touches the caller's own node.
    function evictStalePets() {
      try {
        var doc = window.document
        if (!doc || typeof doc.querySelectorAll !== 'function') return
        var stray = doc.querySelectorAll('.dsh-desk-pet')
        for (var i = 0; i < stray.length; i++) {
          var node = stray[i]
          if (!node || node.getAttribute) {
            if (node && typeof node.getAttribute === 'function' && node.getAttribute('data-pet-owner') === MODULE_TOKEN) continue
          }
          var parent = node && node.parentElement
          if (parent) parent.removeChild(node)
        }
      } catch (error) {
        /* Cleanup is best effort. */
      }
    }
    var SIZE_MIN = 32
    var SIZE_MAX = 256
    // Skins are data-driven: the built-in whale and slime plus any skin the
    // Host route reports from `~/.dsh/desk-pet-skins`. Only the shape of an id
    // is constrained here so an unknown id never breaks rendering.
    var SKIN_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/
    var DEFAULT_SKIN = 'whale'
    var DEFAULT_THRESHOLDS = { full: 15, anxious: 60, critical: 85 }

    function normalizeSkin(value) {
      return typeof value === 'string' && SKIN_ID_RE.test(value) ? value : DEFAULT_SKIN
    }

    function normalizeThresholds(raw) {
      var full = DEFAULT_THRESHOLDS.full
      var anxious = DEFAULT_THRESHOLDS.anxious
      var critical = DEFAULT_THRESHOLDS.critical
      if (raw && typeof raw === 'object') {
        if (Number.isFinite(raw.full)) full = Math.round(raw.full)
        if (Number.isFinite(raw.anxious)) anxious = Math.round(raw.anxious)
        if (Number.isFinite(raw.critical)) critical = Math.round(raw.critical)
      }
      full = Math.min(97, Math.max(1, full))
      anxious = Math.min(98, Math.max(full + 1, anxious))
      critical = Math.min(99, Math.max(anxious + 1, critical))
      return { full: full, anxious: anxious, critical: critical }
    }

    function perchOverhang(skin, size) {
      // Each skin declares how far its dangling feet reach into the card's top
      // border. Layer skins perch with an overhang for 3D depth; the vector
      // slime rests flush on top.
      var meta = skinMeta(skin)
      var ratio = meta && Number.isFinite(meta.overhang) ? meta.overhang : 0
      return Math.round(size * ratio)
    }

    function clampSize(value) {
      return Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(value)))
    }

    // ---------------------------------------------------------------------
    // Skin registry
    // ---------------------------------------------------------------------
    //
    // Skins are data, not code. The Host half serves `/dsh-desk-pet/skins` with
    // the built-in entries plus anything the user downloaded into
    // `~/.dsh/desk-pet-skins`, so adding a skin never touches this file.
    //
    // Until that fetch settles (or when the Host half is unavailable) the pet
    // Fallbacks used before the Host answers, and if it never does. Sprites are
    // served by the Host, so a layer skin has no artwork until its pose URLs
    // arrive: the placeholder below keeps the pet invisible rather than blank
    // while that first fetch is in flight.
    var ROUTE_SEGMENT = '/dsh-desk-pet'

    var BUILTIN_SKINS = [
      {
        id: 'whale',
        kind: 'layers',
        builtin: true,
        overhang: 0.18,
        name: { zh: '像素大肥鱼', en: 'Pixel Whale Maid' },
        description: {
          zh: '女仆装大肥鱼，16 种姿态，支持读书、敲电脑、打盹和摸头。',
          en: 'Maid outfit pixel whale with 16 animated poses (ahoge, blink, sparkles)',
        },
      },
      {
        id: 'slime',
        kind: 'slime',
        builtin: true,
        overhang: 0,
        name: { zh: '凝胶史莱姆（经典）', en: 'Gel Slime (Classic)' },
        description: {
          zh: '16 种姿态，随上下文变色，查阅时翻书，执行时打开终端。',
          en: '16 poses with context colours, a book and a terminal.',
        },
      },
    ]

    // The mount prefix matters when DSH is served under a sub-path: the browser
    // resolves `/dsh-desk-pet/...` against the document, not the server root.
    function routeBase() {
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

    var skinState = {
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

    function skinMeta(id) {
      var list = skinList()
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) return list[i]
      }
      for (var j = 0; j < BUILTIN_SKINS.length; j++) {
        if (BUILTIN_SKINS[j].id === id) return BUILTIN_SKINS[j]
      }
      return null
    }

    function skinKindOf(id) {
      var meta = skinMeta(id)
      return meta && meta.kind === 'slime' ? 'slime' : 'layers'
    }

    // A skin without a pose table is the code-drawn slime, so returning null here
    // lets WhaleArt fall through to PetArt. Layer skins always carry poses, which
    // the Host resolves to asset URLs.
    function layersOf(id, pose) {
      var meta = skinMeta(id)
      var poses = meta && meta.poses
      if (!poses) return null
      var fallback = {
        sleeping: 'idle-calm', reading: 'thinking', executing: 'working-calm',
        compacting: 'thinking', celebrating: 'idle-full', error: 'idle-anxious', petted: 'idle-calm',
      }
      return poses[pose] || poses[fallback[pose]] || poses['idle-calm'] || null
    }

    // The Host reports asset paths rooted at the bare route segment, because the
    // server never knows the browser's mount prefix. Re-root them here: under a
    // sub-path deployment `/dsh-desk-pet/...` would otherwise resolve against the
    // document root and every sprite would 404.
    function mountPath(url) {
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
        kind: entry.renderer === 'slime' || entry.kind === 'slime' ? 'slime' : 'layers',
        // Older Hosts returned builtin=false for bundled skins. Only user copies are removable.
        fromStore: !!entry.fromStore,
        version: entry.version,
        builtin: entry.source !== 'user',
        overhang: Number.isFinite(entry.overhang) ? entry.overhang : 0,
        name: entry.name,
        description: entry.description,
        thumbUrl: mountPath(entry.preview || entry.thumbUrl),
        poses: remapPoses(entry.poses),
      }
    }

    var skinRequest = 0
    function loadSkins(query) {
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
          var list = []
          for (var i = 0; i < data.skins.length; i++) {
            var normalized = normalizeSkinEntry(data.skins[i])
            if (normalized) list.push(normalized)
          }
          putSkins({
            list: list.length ? list : BUILTIN_SKINS.slice(),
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
          if (!known && current !== DEFAULT_SKIN) writeSettings({ skin: DEFAULT_SKIN })
        })
        .catch(function (error) {
          // Keep the built-ins: the pet must stay usable without the Host half.
          if (request !== skinRequest) return
          putSkins({ refreshing: false, loaded: true, error: String((error && error.message) || error) })
        })
    }

    function downloadSkin(id, activate) {
      var previous = store.get().settings.skin
      if (typeof window.fetch !== 'function') return Promise.reject(new Error('unsupported'))
      putSkins({ busy: id })
      return window
        .fetch(routeBase() + '/skins/download', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ id: id }),
        })
        .then(function (resp) {
          return resp.json().then(function (data) {
            if (!resp.ok) throw new Error((data && data.error) || 'HTTP ' + resp.status)
            return data
          })
        })
        .then(function () {
          return loadSkins()
        })
        .then(function () {
          putSkins({ busy: null })
          if (skinState.error || !skinMeta(id)) throw new Error(skinState.error || 'Missing skin')
          if (activate && store.get().settings.skin === previous) writeSettings({ skin: id })
        })
        .catch(function (error) {
          putSkins({ busy: null })
          throw error
        })
    }

    var BASE_POSES = 'idle-calm idle-full idle-anxious idle-critical thinking working-calm working-stressed waiting grabbed'.split(' ')
    var EXTRA_POSES = 'sleeping reading executing compacting celebrating error petted'.split(' ')

    function importError(message, t) {
      var detail = message.slice(message.indexOf(':') + 1).trim()
      if (/^Missing pose:/.test(message)) return t('skin.missing') + ' · ' + detail
      if (/^Missing image:/.test(message)) return t('skin.missingImage') + ' · ' + detail
      if (/^Invalid image/.test(message)) return t('skin.badImage') + ' · ' + detail
      if (/skin id/i.test(message)) return t('skin.badId')
      if (/manifest|JSON/i.test(message)) return t('skin.badManifest')
      if (/too large|exceeds|Invalid upload/i.test(message)) return t('skin.limits')
      return message
    }

    async function importSkin(files, kind) {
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
          Object.values(data.poses || {}).forEach(function (pose) {
            if (typeof pose === 'string') paths.add(pose)
            else Object.values(pose || {}).forEach(function (file) { paths.add(file) })
          })
          body = new FormData()
          files.forEach(function (file) {
            var rel = file.webkitRelativePath.split('/').slice(1).join('/')
            if (!paths.has(rel) || (rel !== 'manifest.json' && !/\.(png|webp|gif)$/i.test(rel))) return
            limit -= file.size
            if (limit < 0) throw new Error('Skin exceeds 32 MiB')
            body.append(rel, file)
          })
        } else {
          body = files[0]
          if (body.size > limit) throw new Error('ZIP exceeds 32 MiB')
          headers['content-type'] = 'application/zip'
        }
        var resp = await window.fetch(routeBase() + '/skins/import', { method: 'POST', headers: headers, body: body })
        var result = await resp.json()
        if (!resp.ok || !result.skin) throw new Error(result.error || 'HTTP ' + resp.status)
        await loadSkins()
        if (skinState.error || !skinMeta(result.skin.id)) throw new Error(skinState.error || 'Missing skin')
      } finally {
        putSkins({ busy: null })
      }
    }

    function removeSkin(id) {
      if (typeof window.fetch !== 'function') return Promise.reject(new Error('unsupported'))
      putSkins({ busy: id })
      return window
        .fetch(routeBase() + '/skins/' + encodeURIComponent(id), { method: 'DELETE' })
        .then(function (resp) {
          return resp.json().then(function (data) {
            if (!resp.ok) throw new Error((data && data.error) || 'HTTP ' + resp.status)
            return data
          })
        })
        .then(function () {
          putSkins({ busy: null })
          var current = store.get().settings.skin
          if (current === id) writeSettings({ skin: DEFAULT_SKIN })
          return loadSkins()
        })
        .catch(function (error) {
          putSkins({ busy: null })
          throw error
        })
    }

    function useSkins() {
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


    function readSettings() {
      var next = {
        passThrough: true,
        snapToSurface: true,
        notifyOnComplete: true,
        notifyWhenFocused: true,
        skin: DEFAULT_SKIN,
        size: 128,
        thresholds: normalizeThresholds(null),
        x: null,
        y: null,
      }
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return next
        var parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object') return next
        if (typeof parsed.passThrough === 'boolean') next.passThrough = parsed.passThrough
        if (typeof parsed.snapToSurface === 'boolean') next.snapToSurface = parsed.snapToSurface
        if (typeof parsed.notifyOnComplete === 'boolean') next.notifyOnComplete = parsed.notifyOnComplete
        if (typeof parsed.notifyWhenFocused === 'boolean') next.notifyWhenFocused = parsed.notifyWhenFocused
        if (typeof parsed.skin === 'string') next.skin = normalizeSkin(parsed.skin)
        if (Number.isFinite(parsed.size)) next.size = clampSize(parsed.size)
        if (parsed.thresholds && typeof parsed.thresholds === 'object') {
          next.thresholds = normalizeThresholds(parsed.thresholds)
        }
        if (Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
          next.x = parsed.x
          next.y = parsed.y
        }
        // Positions saved by older builds were pinned by a drag and then shadowed
        // every later placement change. With "Rest on panels" on, the pet stands on
        // the composer card instead, so a stored position is discarded once.
        if (next.snapToSurface && !parsed.surfaceMigration) {
          next.x = null
          next.y = null
          try {
            window.localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(Object.assign({}, next, { surfaceMigration: true }))
            )
          } catch (error) {
            /* The in-memory value already applies for this session. */
          }
        }
      } catch (error) {
        /* A blocked or corrupt entry falls back to the defaults. */
      }
      return next
    }

    // ---------------------------------------------------------------------
    // Shared observable state
    // ---------------------------------------------------------------------

    var store = (function () {
      var state = {
        settings: readSettings(),
        pressure: null,
        level: 'calm',
        running: false,
        activity: 'idle',
        sessionId: null,
        // The composer card the pet stands on, reported by the session probe.
        // Null until the probe has measured one.
        anchor: null,
      }
      var listeners = []
      // The anchor carries its DOM element for observation, so a fresh object with
      // identical geometry must not count as a change: otherwise every re-measure
      // would re-render the whole overlay.
      function sameAnchor(a, b) {
        if (a === b) return true
        if (!a || !b) return false
        return a.left === b.left && a.top === b.top &&
          a.width === b.width && a.height === b.height &&
          a.element === b.element
      }
      return {
        get: function () {
          return state
        },
        put: function (patch) {
          var next = null
          for (var key in patch) {
            var equal = key === 'anchor'
              ? sameAnchor(state.anchor, patch.anchor)
              : state[key] === patch[key]
            if (!equal) {
              next = next || Object.assign({}, state)
              next[key] = patch[key]
            }
          }
          if (!next) return
          state = next
          for (var i = 0; i < listeners.length; i++) {
            try {
              listeners[i]()
            } catch (error) {
              /* One failing listener must not stop the others. */
            }
          }
        },
        subscribe: function (listener) {
          listeners.push(listener)
          return function () {
            var index = listeners.indexOf(listener)
            if (index >= 0) listeners.splice(index, 1)
          }
        },
      }
    })()

    function writeSettings(patch) {
      var current = store.get()
      var settings = Object.assign({}, current.settings, patch)
      if (patch && patch.thresholds !== undefined) {
        settings.thresholds = normalizeThresholds(patch.thresholds)
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.assign({}, settings, { surfaceMigration: true })))
      } catch (error) {
        /* Storage is best effort; the in-memory value still applies. */
      }
      var nextPatch = { settings: settings }
      if (patch && patch.thresholds !== undefined) {
        nextPatch.level = levelOf(current.pressure, settings.thresholds)
      }
      store.put(nextPatch)
    }

    function useSnapshot() {
      var pair = React.useState(store.get())
      var setSnapshot = pair[1]
      React.useEffect(function () {
        return store.subscribe(function () {
          setSnapshot(store.get())
        })
      }, [])
      return pair[0]
    }

    // ---------------------------------------------------------------------
    // Context pressure of the selected Session
    // ---------------------------------------------------------------------

    function levelOf(percent, thresholds) {
      if (percent === null || percent === undefined) return 'calm'
      var t = thresholds || (store.get().settings && store.get().settings.thresholds) || DEFAULT_THRESHOLDS
      if (percent >= t.critical) return 'critical'
      if (percent >= t.anxious) return 'anxious'
      if (percent >= t.full) return 'full'
      return 'calm'
    }

    function occupancyOf(value) {
      if (!value || typeof value !== 'object') return null
      var used = typeof value.pressureTokens === 'number' ? value.pressureTokens : null
      var window_ = typeof value.contextWindow === 'number' ? value.contextWindow : null
      if (used === null || window_ === null) return null
      if (!Number.isFinite(used) || !Number.isFinite(window_) || window_ <= 0) return null
      return Math.min(100, Math.max(0, Math.round((used / window_) * 100)))
    }

    // `sessions` is injected optionally; without it the pet stays calm rather
    // than failing to load.
    var sessionApi = null

    function bindingFaceNamed(sessionId, name) {
      var sessions = sessionApi
      if (!sessions || !sessionId) return null
      try {
        var binding = typeof sessions.binding === 'function' ? sessions.binding(sessionId) : null
        var projections = binding && binding.session && binding.session.projections
        if (!projections || typeof projections.faceOf !== 'function') return null
        var face = projections.faceOf(name)
        return face && typeof face.getSnapshot === 'function' ? face : null
      } catch (error) {
        return null
      }
    }

    function bindingFace(sessionId) {
      return bindingFaceNamed(sessionId, 'contextPressure')
    }

    function bindingSession(sessionId) {
      var sessions = sessionApi
      if (!sessions || !sessionId) return null
      try {
        var binding = typeof sessions.binding === 'function' ? sessions.binding(sessionId) : null
        return binding && binding.session ? binding.session : null
      } catch (error) {
        return null
      }
    }

    function listedOccupancy(sessionId) {
      var sessions = sessionApi
      if (!sessions || !sessionId) return undefined
      try {
        var list = sessions.list && typeof sessions.list.getSnapshot === 'function'
          ? sessions.list.getSnapshot()
          : null
        var row = list && list.projectionsBySession ? list.projectionsBySession[sessionId] : null
        var value = row && row.values ? row.values.contextPressure : null
        return occupancyOf(value)
      } catch (error) {
        return undefined
      }
    }

    function readOccupancy(sessionId) {
      var face = bindingFace(sessionId)
      if (face) {
        try {
          var live = occupancyOf(face.getSnapshot())
          if (live !== null) return live
        } catch (error) {
          /* Fall through to the listed value. */
        }
      }
      return listedOccupancy(sessionId)
    }

    // More than one Conversation occurrence can be mounted at once: the main
    // view plus a side conversation in the right sidebar. Each mounts its own
    // probe, so they arbitrate here instead of letting whichever mounted last
    // win. A Session shown in the main view outranks one that only lives in a
    // side conversation; among equal ranks the earliest mount holds, which keeps
    // the reading stable while panels open and close.
    var probes = []
    var probeSeq = 0
    var activeProbe = null

    function originRank(sessionId) {
      try {
        var sessions = sessionApi
        var list = sessions && sessions.list && typeof sessions.list.getSnapshot === 'function'
          ? sessions.list.getSnapshot()
          : null
        var row = list && list.byId ? list.byId[sessionId] : null
        var origin = row && row.origin
        if (origin === 'side') return 2
        if (origin === 'subagent') return 1
      } catch (error) {
        /* An unknown origin ranks as an ordinary Session. */
      }
      return 0
    }

    function readRunning(sessionId) {
      var sessions = sessionApi
      if (!sessions || !sessionId) return false
      try {
        var list = sessions.list && typeof sessions.list.getSnapshot === 'function'
          ? sessions.list.getSnapshot()
          : null
        var row = list && list.byId ? list.byId[sessionId] : null
        if (row && typeof row.running === 'boolean') return row.running
      } catch (error) {
        /* Ignore unreadable list snapshot. */
      }
      return false
    }

    function hasPendingQuestions(snapshot) {
      if (!snapshot || typeof snapshot !== 'object') return false
      var list = Array.isArray(snapshot)
        ? snapshot
        : Array.isArray(snapshot.pending)
          ? snapshot.pending
          : Array.isArray(snapshot.questions)
            ? snapshot.questions
            : Array.isArray(snapshot.items)
              ? snapshot.items
              : null
      if (!list || !list.length) return false
      for (var i = 0; i < list.length; i++) {
        var item = list[i]
        if (!item) continue
        if (item.answered || item.resolved) continue
        if (item.status === 'answered' || item.status === 'resolved' || item.status === 'dismissed') continue
        return true
      }
      return false
    }

    function toolPose(name) {
      // Match read-only tool names, never the command text or file contents.
      return /(^|[._:/-])(read|search|find|list|fetch|glob|grep|lookup|browse|view|open|ls|cat)([._:/-]|$)/i.test(String(name || '').replace(/([a-z])([A-Z])/g, '$1_$2'))
        ? 'reading' : 'executing'
    }

    function sessionEvents(id) {
      try {
        var b = sessionApi && sessionApi.binding(id)
        return b && (b.eventSource || (b.session && b.session.eventSource))
      } catch (error) { return null }
    }

    function readActivity(sessionId, running, tracker) {
      var qFace = bindingFaceNamed(sessionId, 'userQuestions')
      try {
        if (qFace && hasPendingQuestions(qFace.getSnapshot())) return 'waiting'
      } catch (error) { /* The question projection is optional. */ }
      var entries
      try {
        var es = sessionEvents(sessionId)
        entries = es && es.getSnapshot().entries
      } catch (error) { /* The summary is available before the event window. */ }
      if (!Array.isArray(entries)) return running ? 'working' : 'idle'

      // Apply appends incrementally. On history replacement reconstruct only
      // the latest turn, including long calls with thousands of stream chunks.
      var start = tracker.count || 0
      if (!start || start > entries.length || entries[start - 1] !== tracker.last || entries[0] !== tracker.first) {
        start = entries.length
        while (start > 0) {
          var entry = entries[--start]
          var boundary = (entry.event || entry).type
          if (boundary === 'turn/start' || boundary === 'turn/end') break
        }
        Object.assign(tracker, { tools: new Map(), approvals: 0, compacting: false, phase: 'working' })
      }
      var { tools, approvals, compacting, phase } = tracker
      for (var i = start; i < entries.length; i++) {
        var ev = entries[i].event || entries[i]
        var type = ev.type || ''
        var data = ev.data || {}
        if (type === 'turn/start' || type === 'turn/end') {
          tools.clear()
          approvals = 0
          compacting = false
          phase = type === 'turn/start' ? 'thinking' : 'working'
        } else if (type === 'compaction/start' || type === 'compaction/summary') {
          compacting = true
        } else if (type === 'compaction/end') {
          compacting = false
        } else if (type === 'approval/asked' || type === 'approval/request' || type === 'permission/request') {
          approvals++
        } else if (type === 'approval/decided' || type === 'approval/response' || type === 'permission/response') {
          approvals = Math.max(0, approvals - 1)
        } else if (type === 'tool/call') {
          tools.set(data.callId || data.id, toolPose(data.name))
        } else if (type === 'tool/result') {
          var source = data.message && data.message.source
          tools.delete(data.callId || data.id || (source && source.callId))
          phase = 'thinking'
        } else if (type === 'assistant/live-chunk' && data.chunk) {
          var chunk = data.chunk
          if (chunk.type === 'reasoning-delta' || chunk.blockType === 'reasoning') phase = 'thinking'
          if (chunk.type === 'text-delta' || chunk.blockType === 'text') phase = 'working'
          if (chunk.type === 'tool-call-delta' && chunk.name) phase = toolPose(chunk.name)
        } else if (type === 'assistant/message') {
          phase = 'working'
        } else if (type === 'step/start' || type === 'user/message' || /thinking|reasoning/.test(type)) {
          phase = 'thinking'
        }
      }
      Object.assign(tracker, { approvals, compacting, phase, first: entries[0], last: entries[entries.length - 1], count: entries.length })
      if (approvals) return 'waiting'
      if (compacting) return 'compacting'
      if (!running) return 'idle'
      if (tools.size) return Array.from(tools.values()).includes('executing') ? 'executing' : 'reading'
      return phase
    }

    // Only appended events can trigger a one-shot reaction. History loads,
    // scrolling back and switching conversations must never replay them.
    function reactToAppend(sessionId, source) {
      var change = source.getSnapshot().change
      if (!change || change.kind !== 'append') return
      for (var item of change.entries) {
        var ev = item.event || item
        if (ev.type === 'turn/start') {
          store.put({ toolCue: null, reaction: null, impulse: { sessionId: sessionId, name: 'wake' } })
        } else if (ev.type === 'tool/call') {
          // Capture even a call and result delivered in a single React batch.
          store.put({ toolCue: { sessionId: sessionId, pose: toolPose(ev.data?.name), until: nowMs() + 1500 } })
        } else if (ev.type === 'compaction/end') {
          store.put({ impulse: { sessionId: sessionId, name: 'relief' } })
        } else if (ev.type === 'turn/end') {
          var reason = ev.data && ev.data.reason && ev.data.reason.kind
          var pose = reason === 'completed' ? 'celebrating' : reason === 'error' ? 'error' : null
          store.put({ toolCue: null, reaction: pose && { sessionId: sessionId, pose: pose, until: nowMs() + (pose === 'error' ? 5000 : 3000) } })
        }
      }
    }

    function publishNone() {
      store.put({ pressure: null, level: 'calm', running: false, activity: 'idle', sessionId: null, reaction: null, toolCue: null, impulse: null })
    }

    function refreshAnchor() {
      var anchor = composerAnchor()
      if (anchor) {
        store.put({ anchor: anchor })
        return anchor
      }
      // During a Session switch the composer may unmount for a single frame.
      // Only clear the anchor when it is genuinely gone after settling (handled
      // by the overlay's scheduled re-measure), not synchronously inside
      // `electProbe`, so the pet does not flash to the bottom-right corner and
      // slide back on every conversation switch.
      return null
    }

    function clearAnchorIfMissing() {
      var anchor = composerAnchor()
      store.put({ anchor: anchor })
      return anchor
    }

    function electProbe() {
      var best = null
      for (var i = 0; i < probes.length; i++) {
        var candidate = probes[i]
        if (!best || candidate.rank < best.rank) {
          best = candidate
          continue
        }
        if (candidate.rank === best.rank && candidate.seq < best.seq) best = candidate
      }
      if (best === activeProbe) return
      activeProbe = best
      // Going through "no reading" first stops the previous Session's
      // percentage from being shown against the new one.
      publishNone()
      if (best) best.publish()
      // Re-measure the composer card whenever the active conversation changes,
      // including when switching to a blank New Session where no probe is mounted.
      refreshAnchor()
    }

    // The `sessions` service can arrive after a probe has already mounted (the
    // optional injection resolves asynchronously). Re-elect so the active probe
    // binds its projection then, instead of the pet sitting at "no reading".
    function sessionsBecameAvailable() {
      activeProbe = null
      electProbe()
    }

    // A near-invisible occupant of a Session-scoped slot: it renders exactly
    // while the Conversation shows that Session, which is the "current Session"
    // the pet must follow. Its `sessionId` standard prop is authoritative, so the
    // pet never guesses from "most recently updated".
    //
    // It also *is* the anchor: this node sits inside the composer card, so the
    // ancestor walk from it finds the real, always-visible surface the pet stands
    // on. No page-wide scanning is involved.
    function SelectedSessionProbe(props) {
      var sessionId = props && props.sessionId ? props.sessionId : null
      var hostRef = React.useRef(null)

      React.useEffect(function () {
        if (!sessionId) return undefined

        var disposed = false
        var tracker = {}
        var bindings = new Map()
        var frame = 0

        function publish() {
          if (disposed) return
          if (activeProbe !== entry) return
          var percent = readOccupancy(sessionId)
          var running = readRunning(sessionId)
          var activity = readActivity(sessionId, running, tracker)
          var cue = store.get().toolCue
          store.put({
            toolCue: cue?.sessionId === sessionId && activity !== 'waiting' && activity !== 'compacting' ? cue : null,
            pressure: percent === undefined ? null : percent,
            level: levelOf(percent === undefined ? null : percent),
            running: running,
            activity: activity,
            sessionId: sessionId,
          })
        }

        function reportAnchor() {
          if (disposed) return
          if (activeProbe !== entry) return
          var anchor = refreshAnchor()
          if (anchor) {
            // Observe the card itself. The probe is a zero-size node, so watching
            // it never fires; the card is what actually changes height when an
            // image is attached or the draft grows.
            watchCard(anchor.element)
          }
        }

        function scheduleAnchor() {
          if (frame) return
          frame = window.requestAnimationFrame(function () {
            frame = 0
            reportAnchor()
          })
        }

        // Re-measure whenever the composer card changes size. This is what keeps
        // the pet standing on the card after an image is attached, the draft grows
        // past a line, or the attachment rail appears.
        var cardObserver = null
        var watchedCard = null
        function watchCard(element) {
          if (!element || element === watchedCard) return
          if (typeof window.ResizeObserver !== 'function') return
          if (cardObserver) {
            try {
              cardObserver.disconnect()
            } catch (error) {
              /* Already gone. */
            }
          }
          watchedCard = element
          cardObserver = new window.ResizeObserver(scheduleAnchor)
          try {
            cardObserver.observe(element)
          } catch (error) {
            cardObserver = null
            watchedCard = null
          }
        }

        function watch(name, source, listener) {
          var old = bindings.get(name)
          if (old && old.source === source) return
          if (old) old.off?.()
          bindings.delete(name)
          if (name === 'events') tracker = {}
          if (source && typeof source.subscribe === 'function') {
            bindings.set(name, { source: source, off: source.subscribe(listener) })
          }
        }
        function bind() {
          watch('list', sessionApi?.list, function () {
            if (disposed) return
            var rank = originRank(sessionId)
            if (rank !== entry.rank) {
              entry.rank = rank
              electProbe()
            }
            bind()
            if (activeProbe === entry) {
              publish()
              scheduleAnchor()
            }
          })
          watch('pressure', bindingFace(sessionId), publish)
          watch('questions', bindingFaceNamed(sessionId, 'userQuestions'), publish)
          var es = sessionEvents(sessionId)
          watch('events', es, function () {
            if (disposed || activeProbe !== entry) return
            reactToAppend(sessionId, es)
            publish()
          })
        }

        var entry = {
          seq: probeSeq++,
          rank: originRank(sessionId),
          sessionId: sessionId,
          publish: function () {
            bind()
            publish()
          },
          reportAnchor: function () {
            bind()
            publish()
            reportAnchor()
          },
        }

        probes.push(entry)
        electProbe()

        // Measure once after the frame settles: the composer card has just been
        // mounted, so its geometry is not final during the effect itself.
        scheduleAnchor()

        // Resize and scroll tracking are handled once by the always-mounted
        // PetLayer overlay, so the session probe does not attach duplicate
        // global scroll/resize listeners.

        bind()
        return function () {
          disposed = true
          for (var binding of bindings.values()) {
            try { binding.off?.() } catch (error) { /* Already detached. */ }
          }
          bindings.clear()
          if (frame) window.cancelAnimationFrame(frame)
          if (cardObserver) {
            try {
              cardObserver.disconnect()
            } catch (error) {
              /* Already gone. */
            }
            cardObserver = null
            watchedCard = null
          }
          var index = probes.indexOf(entry)
          if (index >= 0) probes.splice(index, 1)
          if (activeProbe === entry) {
            activeProbe = null
            publishNone()
            electProbe()
          }
        }
      }, [sessionId])

      // The anchor node must exist in the page for the ancestor walk to work, so
      // the probe renders a zero-size, non-interactive box instead of null.
      return h('div', {
        ref: hostRef,
        'data-pet-anchor': sessionId || '',
        'aria-hidden': 'true',
        style: { width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' },
      })
    }

    // ---------------------------------------------------------------------
    // Anchor: the composer card, found from the editing surface
    // ---------------------------------------------------------------------
    //
    // The composer slot the probe occupies sits *below* the input card, so walking
    // up from the probe reaches outer layout containers before it reaches the card.
    // That is what kept selecting a tall page-level wrapper and leaving the pet in
    // mid-air.
    //
    // The card is instead located from the editing surface itself: the page's
    // contenteditable element is inside the composer card, and walking up from
    // there reaches the card within a couple of hops. The first ancestor that is
    // wide enough to stand on and is not the full window is the card.

    var ANCHOR_MIN_WIDTH = 240
    var ANCHOR_MAX_DEPTH = 8

    function rectOf(node) {
      try {
        return node.getBoundingClientRect()
      } catch (error) {
        return null
      }
    }

    // The page's editing surface: the composer editor is a contenteditable host
    // (or textarea fallback). There may be several (a side conversation, a rename
    // field); the one that is visible, focused or largest wins.
    function editingSurface() {
      var doc = window.document
      if (!doc || typeof doc.querySelectorAll !== 'function') return null
      var nodes
      try {
        nodes = doc.querySelectorAll('[contenteditable="true"],[contenteditable=""],textarea')
      } catch (error) {
        return null
      }
      var best = null
      var bestScore = -1
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i]
        if (node.closest && node.closest('.dsh-desk-pet')) continue
        var rect = rectOf(node)
        if (!rect || rect.width < 80 || rect.height < 8) continue
        if (rect.top < 0 || rect.top > (window.innerHeight || 0)) continue
        var score = rect.width * rect.height
        var active = false
        try {
          active = doc.activeElement === node || (node.contains && node.contains(doc.activeElement))
        } catch (error) {
          active = false
        }
        if (active) score += 1e7
        if (score > bestScore) {
          bestScore = score
          best = node
        }
      }
      return best
    }

    // Walk up from the editing surface to the composer card that holds it.
    // DSH marks the real outer card with `data-composer-card`, which wraps the
    // attachment rail, the editor scroll wrapper and the bottom tool row. Prefer
    // that element so attaching images or growing the draft moves the pet along
    // the card's true top edge instead of an inner `.scroll` wrapper inside it.
    function isComposerCard(node) {
      try {
        return !!(node && typeof node.hasAttribute === 'function' && node.hasAttribute('data-composer-card'))
      } catch (error) {
        return false
      }
    }

    function directComposerCard() {
      var doc = window.document
      if (!doc || typeof doc.querySelectorAll !== 'function') return null
      var nodes
      try {
        nodes = doc.querySelectorAll('[data-composer-card]')
      } catch (error) {
        return null
      }
      if (!nodes || !nodes.length) return null
      var viewWidth = window.innerWidth || 0
      var viewHeight = window.innerHeight || 0
      var best = null
      var bestScore = -1
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i]
        if (node.closest && node.closest('.dsh-desk-pet')) continue
        var rect = rectOf(node)
        if (!rect || rect.width < ANCHOR_MIN_WIDTH || rect.height < 16) continue
        if (viewWidth && rect.width > viewWidth - 8) continue
        if (rect.top < 0 || (viewHeight && rect.top > viewHeight)) continue
        var score = rect.width * rect.height
        var active = false
        try {
          active = doc.activeElement === node || (node.contains && node.contains(doc.activeElement))
        } catch (error) {
          active = false
        }
        if (active) score += 1e7
        if (score > bestScore) {
          bestScore = score
          best = {
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height,
            source: 'composer-card-direct',
            depth: 0,
            element: node,
          }
        }
      }
      return best
    }

    function composerAnchor() {
      // Prefer querying `[data-composer-card]` directly so the pet stays
      // anchored even when the inner editor is temporarily non-editable
      // (`contenteditable="false"` during streaming/inert/disabled phases).
      var direct = directComposerCard()
      if (direct) {
        lastAnchorTrace = [{
          depth: 0,
          tag: direct.element && direct.element.tagName ? direct.element.tagName : 'DIV',
          cls: direct.element && typeof direct.element.className === 'string' ? direct.element.className.slice(0, 80) : '',
          w: Math.round(direct.width),
          h: Math.round(direct.height),
          top: Math.round(direct.top),
          ok: true,
          card: true,
        }]
        return direct
      }

      var seed = editingSurface()
      if (!seed) return null

      var viewWidth = window.innerWidth || 0
      var trace = []
      var fallback = null
      var result = null
      var node = seed
      for (var depth = 0; node && depth < ANCHOR_MAX_DEPTH; depth++) {
        if (node.classList && typeof node.classList.contains === 'function' && node.classList.contains('dsh-desk-pet')) break
        var rect = rectOf(node)
        if (rect) {
          var wideEnough = rect.width >= ANCHOR_MIN_WIDTH
          var insideWindow = !viewWidth || rect.width <= viewWidth - 8
          var tallEnough = rect.height >= 16
          var markedCard = isComposerCard(node)
          var ok = wideEnough && insideWindow && tallEnough
          trace.push({
            depth: depth,
            tag: node.tagName || '',
            cls: typeof node.className === 'string' ? node.className.slice(0, 80) : '',
            w: Math.round(rect.width),
            h: Math.round(rect.height),
            top: Math.round(rect.top),
            ok: ok,
            card: markedCard,
          })
          if (markedCard && ok) {
            result = {
              left: rect.left,
              top: rect.top,
              right: rect.right,
              bottom: rect.bottom,
              width: rect.width,
              height: rect.height,
              source: 'composer-card',
              depth: depth,
              element: node,
            }
            break
          }
          // Fallback for hosts without `data-composer-card` (or unit tests):
          // skip the editor itself and take the first ancestor wide enough to
          // stand on that is not the full window.
          if (!fallback && depth > 0 && ok) {
            fallback = {
              left: rect.left,
              top: rect.top,
              right: rect.right,
              bottom: rect.bottom,
              width: rect.width,
              height: rect.height,
              source: 'composer',
              depth: depth,
              // Kept out of the store comparison by `store.put`, which only looks
              // at own enumerable values; the element is what the observer needs.
              element: node,
            }
          }
        }
        node = node.parentElement
      }
      lastAnchorTrace = trace
      return result || fallback
    }

    var lastAnchorTrace = []
    var lastPetNode = null


    // Where the pet stands on the composer card.
    //
    // Vertically it always rests with its base on the card's top edge, so it rises
    // and falls as the draft grows and shrinks.
    //
    // Horizontally it keeps where it was dropped. `preferredX` is the pet's current
    // horizontal centre, so releasing a drag beside the card's left edge lands
    // there rather than snapping back to one fixed fraction. Only when there is no
    // usable preference does it fall back to a sensible default on the card.
    function restingPosition(surface, size, preferredX, overhang) {
      var viewWidth = window.innerWidth
      var viewHeight = window.innerHeight
      var maxX = Math.max(8, viewWidth - size - 8)
      var maxY = Math.max(8, viewHeight - size - 8)
      if (!surface) {
        return {
          x: Math.min(maxX, Math.max(8, viewWidth - size - 24)),
          y: Math.min(maxY, Math.max(8, viewHeight - size - 24)),
        }
      }

      var minX = surface.left + 8
      var limitX = Math.min(surface.right - size - 8, maxX)
      var x
      if (typeof preferredX === 'number' && Number.isFinite(preferredX)) {
        // `preferredX` is the pet's horizontal centre; convert back to left edge
        // before clamping onto the surface so re-placements stay put instead of
        // creeping right by `size / 2`.
        x = Math.min(Math.max(minX, preferredX - size / 2), limitX)
      } else {
        // No preference yet: sit near the right end, clear of the toolbar.
        x = Math.min(Math.max(minX, surface.left + surface.width * 0.78), limitX)
      }

      // Contact: the pet's sitting line meets the card's top edge (with optional
      // overhang so dangling feet drape slightly over the border).
      var y = surface.top - size + (overhang || 0)
      return {
        x: Math.min(maxX, Math.max(8, x)),
        y: Math.min(maxY, Math.max(8, y)),
      }
    }

    // ---------------------------------------------------------------------
    // The pet overlay
    // ---------------------------------------------------------------------

    // Hysteresis band around the pet while it is hidden, so a pointer resting
    // on the edge does not make it flicker between shown and hidden.
    var REVEAL_PADDING = 26

    // ---------------------------------------------------------------------
    // Flight physics
    // ---------------------------------------------------------------------
    //
    // Releasing the pet starts a small simulation instead of a CSS tween: it keeps
    // the throw's momentum, falls under gravity, and bounces on the surface it
    // lands on. A tween cannot express "thrown upward, comes back down, bounces
    // twice and settles", which is what a desktop pet needs to feel physical.
    //
    // The numbers are tuned for a light body: gravity is modest so the fall reads as
    // a drop rather than a snap, and the bounce loses most of its energy so it
    // settles quickly instead of jittering.

    var PHYSICS = {
      // Modest gravity: the pet should read as a light object being carried, not
      // as a stone. Measured against the composer, a full-height drop takes about
      // half a second and the first bounce is a short hop, not a bound.
      gravity: 1150,
      // Energy kept on each bounce off the resting surface.
      restitution: 0.3,
      // Horizontal energy kept per bounce, so a throw slides and then stops.
      friction: 0.7,
      airDrag: 0.9982,
      // Below this speed the pet is considered settled.
      sleepSpeed: 70,
      // Keep one speed unit of sanity on a flick.
      maxThrow: 2200,
      // Samples older than this do not contribute to the throw velocity.
      throwWindowMs: 90,
      // A throw is scaled down: the raw pointer velocity is much larger than a
      // comfortable flight across the composer.
      throwScale: 0.42,
    }

    function nowMs() {
      if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
        return performance.now()
      }
      return Date.now()
    }

    function prefersReducedMotion() {
      try {
        return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      } catch (error) {
        return false
      }
    }

    function accent(ref, name) {
      var node = ref.current && ref.current.firstElementChild
      if (!node || !node.animate || prefersReducedMotion()) return
      var frames = {
        wake: [{ translate: '0 0' }, { translate: '0 -7%' }, { translate: '0 0' }],
        land: [{ scale: '1' }, { scale: '1.08 .9' }, { scale: '.98 1.03' }, { scale: '1' }],
        relief: [{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '2deg' }, { rotate: '0deg' }],
        peek: [{ rotate: '0deg' }, { rotate: '5deg' }, { rotate: '5deg' }, { rotate: '0deg' }],
      }
      node.animate(frames[name], {
        duration: name === 'peek' ? 1500 : name === 'relief' ? 850 : 380,
        easing: 'ease-in-out',
      })
    }

    function usePetPose(snapshot, dragging, ref) {
      var session = snapshot.sessionId
      var level = snapshot.level || 'calm'
      var mode = snapshot.activity || 'idle'
      var cue = snapshot.toolCue
      React.useEffect(function () {
        if (!cue || !window.setTimeout) return
        var timer = window.setTimeout(function () {
          if (store.get().toolCue === cue) store.put({ toolCue: null })
        }, Math.max(0, cue.until - nowMs()))
        return function () { window.clearTimeout(timer) }
      }, [cue])
      if (cue && cue.sessionId === session && cue.until > nowMs() &&
          mode !== 'waiting' && mode !== 'compacting' && mode !== 'executing') mode = cue.pose
      var working = mode === 'working' || (mode === 'idle' && snapshot.running)
      var desired = working ? (level === 'critical' || level === 'anxious' ? 'working-stressed' : 'working-calm')
        : mode === 'idle' ? 'idle-' + level : mode
      var inWork = working || mode === 'thinking'
      var sleeping = React.useState(false)
      var reaction = snapshot.reaction
      var impulse = snapshot.impulse
      var idle = mode === 'idle' && !snapshot.running && !dragging && !reaction
      var last = React.useRef(null)
      var held = React.useState(null)

      // Coalesce rapid thinking and text changes. User input, outcomes, approvals and
      // session switches bypass the hold, and no stale pose is queued.
      React.useEffect(function () {
        var previous = last.current
        function commit() {
          last.current = { session: session, pose: desired, at: nowMs() }
          held[1](last.current)
        }
        if (!inWork || !window.setTimeout) {
          last.current = null
          held[1](null)
          return
        }
        if (!previous || previous.session !== session) return commit()
        if (previous.pose === desired) return
        var wait = 1000 - (nowMs() - previous.at)
        if (wait <= 0) return commit()
        var timer = window.setTimeout(commit, wait)
        return function () { window.clearTimeout(timer) }
      }, [session, desired, inWork])

      React.useEffect(function () {
        if (!reaction || !window.setTimeout) return
        var timer = window.setTimeout(function () {
          if (store.get().reaction === reaction) store.put({ reaction: null })
        }, Math.max(0, reaction.until - nowMs()))
        return function () { window.clearTimeout(timer) }
      }, [reaction])

      React.useEffect(function () {
        if (impulse && impulse.sessionId === session) accent(ref, impulse.name)
      }, [impulse, session])

      React.useEffect(function () {
        sleeping[1](false)
        if (!idle || !window.setTimeout) return
        var nap, glance, asleep = false
        function look() {
          glance = window.setTimeout(function () {
            if (!document.hidden) accent(ref, 'peek')
            look()
          }, 20000 + Math.random() * 25000)
        }
        function reset() {
          if (asleep) {
            asleep = false
            sleeping[1](false)
            accent(ref, 'wake')
            look()
          }
          window.clearTimeout(nap)
          nap = window.setTimeout(function () {
            window.clearTimeout(glance)
            asleep = true
            sleeping[1](true)
          }, 300000)
        }
        reset()
        look()
        window.addEventListener('keydown', reset)
        window.addEventListener('pointerdown', reset, true)
        return function () {
          window.removeEventListener('keydown', reset)
          window.removeEventListener('pointerdown', reset, true)
          window.clearTimeout(nap)
          window.clearTimeout(glance)
        }
      }, [idle, session])

      if (dragging) return 'grabbed'
      if (mode === 'waiting') return mode
      if (reaction && reaction.sessionId === session && reaction.until > nowMs()) return reaction.pose
      if (idle && sleeping[0]) return 'sleeping'
      if (inWork && held[0] && held[0].session === session) return held[0].pose
      return desired
    }

    function PetLayer() {
      useSkins()
      var snapshot = useSnapshot()

      var petRef = React.useRef(null)
      // Claim the overlay for this module instance, then evict any pet node left
      // behind by a previous module instance. A reload re-evaluates this module
      // without unmounting the old tree, and the old component may never render
      // again, so it cannot hide itself: the DOM is cleaned from the new side.
      React.useEffect(function () {
        claimOwnership()
        evictStalePets()
        return undefined
      }, [])
      // Kept for the diagnostic handle so placement can be inspected from the
      // page console without opening devtools' element picker.
      React.useEffect(function () {
        lastPetNode = petRef.current
        return function () {
          if (lastPetNode === petRef.current) lastPetNode = null
        }
      }, [snapshot.anchor, snapshot.settings.size])
      var positionRef = React.useRef(null)
      var hoverRef = React.useRef(false)
      var ctrlRef = React.useRef(false)
      var dragRef = React.useRef(null)
      var frameRef = React.useRef(0)
      // The flight simulation: null while the pet is resting.
      var flightRef = React.useRef(null)

      var hoverPair = React.useState(false)
      var hovered = hoverPair[0]
      var setHovered = hoverPair[1]
      var ctrlPair = React.useState(false)
      var ctrlDown = ctrlPair[0]
      var setCtrlDown = ctrlPair[1]
      var posPair = React.useState(null)
      var position = posPair[0]
      var setPosition = posPair[1]
      // Drag start and end must force a render: `dragRef` is a ref, so without a
      // tick the pet could stay in its clickable state after the button is
      // released and keep swallowing clicks.
      var dragTick = React.useState(0)
      var bumpDrag = dragTick[1]

      var size = clampSize(snapshot.settings.size)
      var skin = normalizeSkin(snapshot.settings.skin)
      var skinKind = skinKindOf(skin)
      var overhang = perchOverhang(skin, size)
      var passThrough = snapshot.settings.passThrough
      var snapToSurface = snapshot.settings.snapToSurface

      // Sway angle (degrees) while the pet is dragged by the pointer: horizontal
      // motion tilts it like a pendulum hung from the top of its head and eases
      // back to 0 when held still or released.
      var swayPair = React.useState(0)
      var swayDeg = swayPair[0]
      var setSwayDeg = swayPair[1]
      var swayRef = React.useRef(0)
      var swayTimerRef = React.useRef(0)
      // Horizontal facing with ±20px hysteresis around the surface centre so
      // moving near the middle never flickers between mirrored and unmirrored.
      var facingLeftRef = React.useRef(false)

      // Where the pet rests. The composer card reported by the session probe is
      // the surface; a saved absolute position only applies when resting is off.
      var savedX = snapshot.settings.x
      var savedY = snapshot.settings.y
      var anchor = snapshot.anchor

      // Handles the drag handlers use to start a flight and re-run placement
      // without re-subscribing to the layout effect.
      var launchRef = React.useRef(null)
      var placeRef = React.useRef(null)
      // The surface the flight lands on, kept in a ref so the animation loop reads
      // the current one rather than the one captured when it started.
      var anchorRef = React.useRef(anchor)
      anchorRef.current = anchor

      // The horizontal column the pet keeps across re-placements. Set from the
      // pet's own centre whenever it moves, so a drop lands where it was released
      // and later re-placements stay in that column.
      var preferredXRef = React.useRef(null)
      // Bumped when a drag ends, so placement runs again immediately and the pet
      // settles onto the card instead of hanging where it was released.
      var settlePair = React.useState(0)
      var settleTick = settlePair[0]
      var bumpSettle = settlePair[1]

      // Track the composer anchor directly from the always-mounted overlay.
      // `conversation.composer.dock` is session-scoped, so on a blank New Session
      // (before the first message creates a sessionId) no probe is mounted at all.
      // Observing the editing surface here keeps the pet anchored on both New
      // Session (centered hero composer) and active Sessions (bottom composer),
      // and clears the anchor when no composer is on screen.
      React.useEffect(function () {
        var disposed = false
        var frame = 0
        var pending = 0
        var clearTimer = 0
        var cardObserver = null
        var watchedCard = null

        function watchCard(element) {
          if (element === watchedCard) return
          if (cardObserver) {
            try {
              cardObserver.disconnect()
            } catch (error) {
              /* Already gone. */
            }
            cardObserver = null
          }
          watchedCard = element || null
          if (!element || typeof window.ResizeObserver !== 'function') return
          cardObserver = new window.ResizeObserver(scheduleMeasure)
          try {
            cardObserver.observe(element)
          } catch (error) {
            cardObserver = null
            watchedCard = null
          }
        }

        function measure() {
          if (disposed) return
          var next = composerAnchor()
          if (next) {
            if (clearTimer) {
              window.clearTimeout(clearTimer)
              clearTimer = 0
            }
            store.put({ anchor: next })
            watchCard(next.element)
            return
          }
          // If we already had a composer anchor, wait briefly before clearing
          // to null so single-frame re-mounts or transient tab/session switches
          // do not send the pet sliding to the bottom-right window corner.
          if (!store.get().anchor) {
            watchCard(null)
            return
          }
          if (clearTimer) return
          if (typeof window.setTimeout === 'function') {
            clearTimer = window.setTimeout(function () {
              clearTimer = 0
              if (disposed) return
              var retry = clearAnchorIfMissing()
              watchCard(retry ? retry.element : null)
            }, 250)
          } else {
            var cleared = clearAnchorIfMissing()
            watchCard(cleared ? cleared.element : null)
          }
        }

        function scheduleMeasure() {
          if (disposed || frame) return
          frame = window.requestAnimationFrame(function () {
            frame = 0
            measure()
          })
        }

        measure()
        scheduleMeasure()

        window.addEventListener('resize', scheduleMeasure)
        window.addEventListener('scroll', scheduleMeasure, true)

        var observer = null
        if (typeof window.MutationObserver === 'function' && window.document && window.document.body) {
          observer = new window.MutationObserver(function () {
            if (pending) return
            pending = window.setTimeout(function () {
              pending = 0
              scheduleMeasure()
            }, 80)
          })
          try {
            observer.observe(window.document.body, { childList: true, subtree: true })
          } catch (error) {
            observer = null
          }
        }

        return function () {
          disposed = true
          window.removeEventListener('resize', scheduleMeasure)
          window.removeEventListener('scroll', scheduleMeasure, true)
          if (frame) window.cancelAnimationFrame(frame)
          if (pending) window.clearTimeout(pending)
          if (clearTimer) window.clearTimeout(clearTimer)
          if (swayTimerRef.current) {
            window.clearTimeout(swayTimerRef.current)
            swayTimerRef.current = 0
          }
          if (observer) observer.disconnect()
          if (cardObserver) {
            try {
              cardObserver.disconnect()
            } catch (error) {
              /* Already gone. */
            }
          }
        }
      }, [])

      React.useEffect(function () {
        var frame = 0
        var disposed = false

        function apply(next) {
          if (disposed || !next) return
          var prev = positionRef.current
          if (prev && prev.x === next.x && prev.y === next.y) return
          positionRef.current = next
          setPosition(next)
        }

        // Runs the pet through its flight. `surface` is the rect it should land
        // on; it is re-read every frame so a moving composer is tracked.
        function fly() {
          if (disposed) return
          var flight = flightRef.current
          if (!flight) return

          var last = nowMs()
          var step = function () {
            if (disposed) return
            flight = flightRef.current
            if (!flight) return

            var time = nowMs()
            var dt = Math.min(0.05, Math.max(0.001, (time - last) / 1000))
            last = time

            flight.vy += PHYSICS.gravity * dt
            flight.vx *= Math.pow(PHYSICS.airDrag, dt * 60)
            flight.x += flight.vx * dt
            flight.y += flight.vy * dt

            // Landing surface: the composer card when resting is on.
            var surface = snapToSurface ? anchorRef.current : null
            var floorY = Math.max(8, window.innerHeight - size - 8)
            var contactY = floorY
            if (surface) {
              var target = surface.top - size + overhang
              if (target >= 0 && target < floorY) contactY = target
            }

            // Horizontal bounds. With a surface, the pet may only travel along it:
            // letting a throw carry it past the card's end would leave it hanging
            // beside the surface, which is the floating problem again. Without a
            // surface the window edges bound it.
            var minX = 8
            var maxX = Math.max(8, window.innerWidth - size - 8)
            if (surface) {
              minX = Math.max(8, surface.left + 8)
              maxX = Math.max(minX, Math.min(surface.right - size - 8, maxX))
            }
            if (flight.x < minX) {
              flight.x = minX
              flight.vx = Math.abs(flight.vx) * PHYSICS.friction
            } else if (flight.x > maxX) {
              flight.x = maxX
              flight.vx = -Math.abs(flight.vx) * PHYSICS.friction
            }

            var bounced = false
            if (flight.y >= contactY) {
              flight.y = contactY
              if (Math.abs(flight.vy) > PHYSICS.sleepSpeed) {
                flight.vy = -Math.abs(flight.vy) * PHYSICS.restitution
                flight.vx *= PHYSICS.friction
                flight.bounces += 1
                bounced = true
              } else {
                flight.vy = 0
                flight.vx *= PHYSICS.friction
              }
            }
            // The pet may also be thrown upward past the top; let it come back.
            if (flight.y < 8) {
              flight.y = 8
              flight.vy = Math.abs(flight.vy) * PHYSICS.restitution
            }

            apply({ x: flight.x, y: flight.y })

            var resting =
              flight.y >= contactY - 0.5 &&
              Math.abs(flight.vy) < PHYSICS.sleepSpeed &&
              Math.abs(flight.vx) < PHYSICS.sleepSpeed

            if (resting) {
              // Snap exactly onto the surface: a resting pet must not sit a fraction
              // of a pixel above or beside its stand, which would show as a seam.
              flight.y = contactY
              flight.x = Math.min(Math.max(minX, flight.x), maxX)
              apply({ x: flight.x, y: flight.y })
              // Remember where it came to rest so a later re-placement keeps the
              // column the user threw it into.
              preferredXRef.current = flight.x + size / 2
              flightRef.current = null
              accent(petRef, 'land')
              return
            }
            frame = window.requestAnimationFrame(step)
          }
          frame = window.requestAnimationFrame(step)
        }

        function place() {
          // Never fight the pointer: while the pet is being dragged, the drag owns
          // its position. A scroll or DOM mutation mid-drag must not yank it away
          // from the cursor.
          if (dragRef.current) return
          // While flying, the simulation owns the position.
          if (flightRef.current) return

          var maxX = Math.max(8, window.innerWidth - size - 8)
          var maxY = Math.max(8, window.innerHeight - size - 8)

          // A dragged position only applies while "Rest on panels" is off, or
          // while there is no anchor to stand on. Otherwise a single drag would
          // permanently pin the pet and every later anchor improvement would be
          // invisible — which is exactly what happened before this was fixed.
          var draggedWins = savedX !== null && savedY !== null && (!snapToSurface || !anchor)
          if (draggedWins) {
            apply({
              x: Math.min(Math.max(8, savedX), maxX),
              y: Math.min(Math.max(8, savedY), maxY),
            })
            return
          }

          if (!snapToSurface) {
            apply(restingPosition(null, size))
            return
          }

          // The composer card is the only surface the pet stands on. Without it
          // the pet falls back to the window floor rather than guessing at some
          // other element, which is what produced the floating look.
          var next = restingPosition(anchor || null, size, preferredXRef.current, overhang)
          // Seed the column only once, from the first anchored placement.
          // Seeding before an anchor exists would capture the window-floor right
          // edge (viewWidth - size - 24) and pull the pet there on later layouts.
          if (anchor && preferredXRef.current === null) preferredXRef.current = next.x + size / 2
          apply(next)
        }

        // Starts a flight from the current position with the given velocity. Used
        // both for a throw and for the settle after a drop.
        function launch(vx, vy) {
          var from = positionRef.current
          if (!from || prefersReducedMotion()) {
            // Reduced motion: place it directly, no bounce.
            flightRef.current = null
            place()
            return
          }
          // Scale the raw pointer velocity: a normal flick is several thousand
          // pixels per second, which would fling the pet off the card instantly.
          var scaledX = vx * PHYSICS.throwScale
          var scaledY = vy * PHYSICS.throwScale
          flightRef.current = {
            x: from.x,
            y: from.y,
            vx: Math.max(-PHYSICS.maxThrow, Math.min(PHYSICS.maxThrow, scaledX)),
            vy: Math.max(-PHYSICS.maxThrow, Math.min(PHYSICS.maxThrow, scaledY)),
            bounces: 0,
          }
          if (frame) {
            window.cancelAnimationFrame(frame)
            frame = 0
          }
          fly()
        }

        // Exposed to the drag handlers through refs so they can start a flight
        // without re-subscribing.
        launchRef.current = launch
        placeRef.current = place

        function schedule() {
          if (frame) return
          frame = window.requestAnimationFrame(function () {
            frame = 0
            place()
          })
        }

        place()

        // Scrolling moves the surfaces under the pet; observe the scroll
        // container of the page and the window, plus layout changes.
        window.addEventListener('resize', schedule)
        window.addEventListener('scroll', schedule, true)

        var observer = null
        if (typeof window.MutationObserver === 'function' && window.document && window.document.body) {
          var pending = 0
          observer = new window.MutationObserver(function () {
            if (pending) return
            pending = window.setTimeout(function () {
              pending = 0
              schedule()
            }, 180)
          })
          try {
            observer.observe(window.document.body, { childList: true, subtree: true })
          } catch (error) {
            observer = null
          }
        }

        return function () {
          disposed = true
          window.removeEventListener('resize', schedule)
          window.removeEventListener('scroll', schedule, true)
          if (frame) window.cancelAnimationFrame(frame)
          if (observer) observer.disconnect()
        }
      }, [size, skin, overhang, savedX, savedY, snapToSurface, anchor, settleTick])

      // Ctrl is a modifier, never a toggle: a lost keyup, a window blur or a
      // hidden page always returns the pet to mouse-through.
      React.useEffect(function () {
        function press(event) {
          if (event.key !== 'Control' || ctrlRef.current) return
          ctrlRef.current = true
          setCtrlDown(true)
        }
        function releaseKey(event) {
          if (event.key !== 'Control' || !ctrlRef.current) return
          ctrlRef.current = false
          setCtrlDown(false)
        }
        function release() {
          if (!ctrlRef.current) return
          ctrlRef.current = false
          setCtrlDown(false)
        }
        window.addEventListener('keydown', press, true)
        window.addEventListener('keyup', releaseKey, true)
        window.addEventListener('blur', release)
        document.addEventListener('visibilitychange', release)
        return function () {
          window.removeEventListener('keydown', press, true)
          window.removeEventListener('keyup', releaseKey, true)
          window.removeEventListener('blur', release)
          document.removeEventListener('visibilitychange', release)
        }
      }, [])

      // Hover detection: one global passive listener, one rAF per burst, tested
      // against the pet's own rectangle. Page content is never inspected.
      React.useEffect(function () {
        if (!passThrough) {
          if (hoverRef.current) {
            hoverRef.current = false
            setHovered(false)
          }
          return undefined
        }

        var pointer = null

        function measure() {
          frameRef.current = 0
          if (!pointer || dragRef.current) return
          var node = petRef.current
          if (!node) return
          var rect = node.getBoundingClientRect()
          var pad = hoverRef.current ? REVEAL_PADDING : 0
          var inside =
            pointer.x >= rect.left - pad &&
            pointer.x <= rect.right + pad &&
            pointer.y >= rect.top - pad &&
            pointer.y <= rect.bottom + pad
          if (inside === hoverRef.current) return
          hoverRef.current = inside
          setHovered(inside)
        }

        function track(event) {
          pointer = { x: event.clientX, y: event.clientY }
          if (frameRef.current) return
          frameRef.current = window.requestAnimationFrame(measure)
        }

        window.addEventListener('pointermove', track, { passive: true })
        return function () {
          window.removeEventListener('pointermove', track)
          if (frameRef.current) {
            window.cancelAnimationFrame(frameRef.current)
            frameRef.current = 0
          }
        }
      }, [passThrough])

      var dragging = dragRef.current !== null
      // While mouse-through is on and nothing reveals it, the pet fades out
      // completely rather than shrinking: a small shrinking blob read as a
      // glitch. It stays click-through either way.
      var hidden = passThrough && hovered && !ctrlDown && !dragging
      var interactive = !hidden && (passThrough ? ctrlDown || dragging : true)

      function onPointerDown(event) {
        if (!interactive || event.button !== 0) return
        var point = positionRef.current
        if (!point) return
        event.preventDefault()
        event.stopPropagation()
        // A new interaction cancels any flight in progress.
        flightRef.current = null
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX, startY: event.clientY,
          offsetX: event.clientX - point.x,
          offsetY: event.clientY - point.y,
          moved: false,
          // Recent samples, used to derive the throw velocity on release.
          samples: [{ t: nowMs(), x: point.x, y: point.y }],
        }
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch (error) {
          /* Capture is a nicety; ordinary moves still track. */
        }
        setHovered(false)
        bumpDrag(function (value) { return value + 1 })
      }

      function onPointerMove(event) {
        var drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4) return
        drag.moved = true
        var next = {
          x: Math.min(Math.max(8, event.clientX - drag.offsetX), Math.max(8, window.innerWidth - size - 8)),
          y: Math.min(Math.max(8, event.clientY - drag.offsetY), Math.max(8, window.innerHeight - size - 8)),
        }
        positionRef.current = next
        setPosition(next)

        // Keep a short history so releasing a fast flick becomes a throw rather
        // than a dead drop. Only the last ~90ms matter.
        var time = nowMs()
        var prevSample = drag.samples[drag.samples.length - 1]
        drag.samples.push({ t: time, x: next.x, y: next.y })
        while (drag.samples.length > 2 && time - drag.samples[0].t > PHYSICS.throwWindowMs) {
          drag.samples.shift()
        }

        // Pendulum sway: dragging right swings the dangling body to the left
        // (positive rotation around the top-of-head pivot), then relaxes back
        // to 0 once the pointer pauses.
        if (prevSample) {
          var dx = next.x - prevSample.x
          var targetDeg = Math.max(-18, Math.min(18, dx * 1.1))
          var blended = Math.round((swayRef.current * 0.45 + targetDeg * 0.55) * 10) / 10
          if (blended !== swayRef.current) {
            swayRef.current = blended
            setSwayDeg(blended)
          }
          if (swayTimerRef.current) window.clearTimeout(swayTimerRef.current)
          if (typeof window.setTimeout === 'function') {
            swayTimerRef.current = window.setTimeout(function () {
              swayTimerRef.current = 0
              if (swayRef.current !== 0) {
                swayRef.current = 0
                setSwayDeg(0)
              }
            }, 90)
          }
        }
      }

      // Velocity in pixels per second from the drag samples.
      //
      // Only recent movement counts: a pet that was moved and then held still for a
      // moment must drop rather than fly off with the velocity of the earlier move.
      // Samples older than the throw window are ignored, and a release after a pause
      // yields no throw at all.
      function throwVelocity(drag) {
        var samples = drag.samples || []
        if (samples.length < 2) return { vx: 0, vy: 0 }

        var release = nowMs()
        var recent = []
        for (var i = 0; i < samples.length; i++) {
          if (release - samples[i].t <= PHYSICS.throwWindowMs) recent.push(samples[i])
        }
        if (recent.length < 2) return { vx: 0, vy: 0 }

        var first = recent[0]
        var last = recent[recent.length - 1]
        var span = (last.t - first.t) / 1000
        if (!(span > 0.008)) return { vx: 0, vy: 0 }

        return {
          vx: (last.x - first.x) / span,
          vy: (last.y - first.y) / span,
        }
      }

      function endDrag(event) {
        var drag = dragRef.current
        if (!drag || event.pointerId !== drag.pointerId) return
        dragRef.current = null
        if (swayTimerRef.current) {
          window.clearTimeout(swayTimerRef.current)
          swayTimerRef.current = 0
        }
        if (swayRef.current !== 0) {
          swayRef.current = 0
          setSwayDeg(0)
        }
        try {
          event.currentTarget.releasePointerCapture(drag.pointerId)
        } catch (error) {
          /* The capture may already be released. */
        }

        var thrown = { vx: 0, vy: 0 }
        if (drag.moved && positionRef.current) {
          thrown = throwVelocity(drag)
          // Keep the column the pet was released in: it settles onto the card
          // directly below the release point rather than jumping to a fixed
          // fraction of the card.
          preferredXRef.current = positionRef.current.x + size / 2
          // While resting is on, a drag is a temporary nudge, so it is not stored;
          // storing it would pin the pet and hide later placement changes.
          if (snapToSurface) {
            writeSettings({ x: null, y: null })
          } else {
            writeSettings({ x: positionRef.current.x, y: positionRef.current.y })
          }
        }

        bumpDrag(function (value) { return value + 1 })

        if (!drag.moved && event.type !== 'pointercancel') {
          store.put({ reaction: { sessionId: store.get().sessionId, pose: 'petted', until: nowMs() + 1500 } })
          return
        }

        // Let go: the pet flies with whatever momentum the hand gave it, falls
        // under gravity and bounces to rest on the card. A slow release is just a
        // drop; a flick becomes a throw.
        if (typeof launchRef.current === 'function') {
          launchRef.current(thrown.vx, thrown.vy)
        } else {
          bumpSettle(function (value) { return value + 1 })
        }
      }

      var level = snapshot.level || 'calm'
      var pose = usePetPose(snapshot, dragging && dragRef.current.moved, petRef)

      if (position) {
        var petCenterX = position.x + size / 2
        var midX = anchor ? anchor.left + anchor.width / 2 : (window.innerWidth || 0) / 2
        if (midX > 0) {
          if (facingLeftRef.current) {
            if (petCenterX > midX + 20) facingLeftRef.current = false
          } else {
            if (petCenterX < midX - 20) facingLeftRef.current = true
          }
        }
      }
      var flipped = skinKind === 'layers' && facingLeftRef.current

      // A reloaded module owns the overlay; the instance being replaced stops
      // painting instead of fighting it over the position.
      if (superseded()) return null

      return h(
        'div',
        { style: { position: 'fixed', left: 0, top: 0, width: 0, height: 0, overflow: 'visible', pointerEvents: 'none', zIndex: 60 } },
        h('style', { key: 'css' }, CSS),
        h(
          'div',
          {
            key: 'pet',
            ref: petRef,
            className: 'dsh-desk-pet',
            'data-pet': level,
            'data-pet-owner': MODULE_TOKEN,
            'data-pet-skin': skin,
            'data-pet-skin-kind': skinKind,
            'data-pet-pose': pose,
            'data-pet-flipped': flipped ? 'true' : 'false',
            'data-pet-hidden': hidden ? 'true' : 'false',
            'aria-hidden': 'true',
            style: {
              position: 'absolute',
              left: 0,
              top: 0,
              width: size,
              height: size,
              // Positioning lives here and nowhere else: the idle float runs on
              // the inner wrapper so the two transforms never overwrite.
              transform: position
                ? 'translate3d(' + position.x + 'px,' + position.y + 'px,0)'
                : 'translate3d(-9999px,-9999px,0)',
              transition: dragging ? 'none' : 'transform 140ms ease-out',
              pointerEvents: interactive ? 'auto' : 'none',
              cursor: dragging ? 'grabbing' : 'grab',
              visibility: position ? 'visible' : 'hidden',
              opacity: hidden ? 0 : 1,
            },
            onPointerDown: onPointerDown,
            onPointerMove: onPointerMove,
            onPointerUp: endDrag,
            onPointerCancel: endDrag,
          },
          h(
            'div',
            {
              className: dragging ? 'dsh-desk-pet__sway' : 'dsh-desk-pet__float',
              style: {
                width: '100%',
                height: '100%',
                transformOrigin: '50% 8%',
                transform: dragging ? 'rotate(' + swayDeg + 'deg)' : undefined,
                transition: dragging ? 'transform 90ms ease-out' : undefined,
              },
            },
            skinKind === 'layers'
              ? h(
                  'div',
                  {
                    className: 'dsh-desk-pet__mirror',
                    style: {
                      width: '100%',
                      height: '100%',
                      transform: flipped ? 'scaleX(-1)' : undefined,
                      transition: 'transform 160ms ease-out',
                    },
                  },
                  h(WhaleArt, { pose: pose, level: level, size: size, skin: skin })
                )
              : h(PetArt, { level: level, size: size, pose: pose })
          )
        )
      )
    }

    // ---------------------------------------------------------------------
    // Pixel Whale Maid sprites (256x256 transparent PNGs — 2x sharp up to 128px)
    // ---------------------------------------------------------------------

    // <WHALE_SPRITES:START>
    // Sprites come from the Host skin route, not from this bundle.
    var WHALE_SPRITES = {}
    // <WHALE_SPRITES:END>

    // Pixel-art animated overlay. Every pose draws its decoration here instead of
    // baking it into the sprite, so the sparkles actually twinkle and the same
    // cast of shapes re-colours with the tier. The four pressure tiers read
    // distinctly at a glance:
    //   calm     -> steady golden twinkle
    //   full     -> brisker gold + sky-blue sparks
    //   anxious  -> flying cyan pixel sweat drops
    //   critical -> rising overheat steam puffs + red-gold sparks
    function WorkingFx(props) {
      var level = props.level || 'calm'
      var pose = props.pose || ''
      if (pose === 'celebrating') level = 'calm'
      if (pose === 'error') level = 'anxious'
      var shapes = []

      // Grabbed is a reaction, not a reading: it gets its own startled sparks so
      // a throw does not reuse the calm decoration.
      if (pose === 'sleeping' || pose === 'reading' || pose === 'compacting') return null
      if (pose === 'petted') {
        shapes.push(h('path', { key: 'heart', className: 'dsh-desk-pet__fx-spark',
          d: 'M81 23 C67 14 77 8 81 14 C85 8 95 14 81 23', fill: '#ff8199', stroke: '#fff', strokeWidth: 1 }))
      } else if (pose === 'grabbed') {
        shapes.push(
          h(
            'g',
            { key: 'grab-1', className: 'dsh-desk-pet__fx-spark' },
            h('rect', { x: 10, y: 16, width: 3, height: 8, fill: '#FFE47A' }),
            h('rect', { x: 7.5, y: 18.5, width: 8, height: 3, fill: '#FFE47A' })
          ),
          h(
            'g',
            { key: 'grab-2', className: 'dsh-desk-pet__fx-spark', style: { animationDelay: '300ms' } },
            h('rect', { x: 86, y: 14, width: 2.5, height: 7, fill: '#8FE3FF' }),
            h('rect', { x: 84, y: 16, width: 7, height: 2.5, fill: '#8FE3FF' })
          ),
          h(
            'g',
            { key: 'grab-3', className: 'dsh-desk-pet__fx-spark', style: { animationDelay: '600ms' } },
            h('rect', { x: 8, y: 34, width: 3.5, height: 3.5, fill: '#FFE47A' }),
            h('rect', { x: 88, y: 32, width: 3.5, height: 3.5, fill: '#8FE3FF' })
          )
        )
      } else if (level === 'calm' || level === 'full') {
        // Crisp 4-point pixel sparkles, alternating sides so they breathe.
        shapes.push(
          h(
            'g',
            { key: 'spark-1', className: 'dsh-desk-pet__fx-spark' },
            h('rect', { x: 11, y: 14, width: 3, height: 9, fill: '#FFD452' }),
            h('rect', { x: 8, y: 17, width: 9, height: 3, fill: '#FFD452' }),
            h('rect', { x: 11, y: 17, width: 3, height: 3, fill: '#FFF9D6' })
          ),
          h(
            'g',
            { key: 'spark-r', className: 'dsh-desk-pet__fx-spark', style: { animationDelay: '520ms' } },
            h('rect', { x: 84, y: 18, width: 3, height: 9, fill: '#FFD452' }),
            h('rect', { x: 81, y: 21, width: 9, height: 3, fill: '#FFD452' }),
            h('rect', { x: 84, y: 21, width: 3, height: 3, fill: '#FFF9D6' })
          )
        )
        if (level === 'full') {
          shapes.push(
            h(
              'g',
              { key: 'spark-2', className: 'dsh-desk-pet__fx-spark', style: { animationDelay: '260ms' } },
              h('rect', { x: 82, y: 6, width: 2.5, height: 7.5, fill: '#6ED0FF' }),
              h('rect', { x: 79.5, y: 8.5, width: 7.5, height: 2.5, fill: '#6ED0FF' }),
              h('rect', { x: 82, y: 8.5, width: 2.5, height: 2.5, fill: '#FFFFFF' })
            ),
            h(
              'g',
              { key: 'spark-3', className: 'dsh-desk-pet__fx-spark', style: { animationDelay: '720ms' } },
              h('rect', { x: 6, y: 31, width: 4, height: 4, fill: '#FFD452' })
            )
          )
        }
      } else if (level === 'anxious') {
        // Two falling pixel sweat drops beside the temples
        shapes.push(
          h(
            'g',
            { key: 'sweat-1', className: 'dsh-desk-pet__fx-sweat' },
            h('rect', { x: 12, y: 18, width: 3, height: 3, fill: '#5CD3FF', stroke: '#1E3A5F', strokeWidth: 1 }),
            h('rect', { x: 10.5, y: 21, width: 6, height: 6, fill: '#5CD3FF', stroke: '#1E3A5F', strokeWidth: 1 }),
            h('rect', { x: 12, y: 22.5, width: 2, height: 2, fill: '#FFFFFF' })
          ),
          h(
            'g',
            { key: 'sweat-2', className: 'dsh-desk-pet__fx-sweat', style: { animationDelay: '400ms' } },
            h('rect', { x: 84, y: 24, width: 2.5, height: 2.5, fill: '#5CD3FF', stroke: '#1E3A5F', strokeWidth: 1 }),
            h('rect', { x: 83, y: 26.5, width: 5, height: 5, fill: '#5CD3FF', stroke: '#1E3A5F', strokeWidth: 1 }),
            h('rect', { x: 84, y: 27.5, width: 1.8, height: 1.8, fill: '#FFFFFF' })
          )
        )
      } else {
        // Critical overheat: rising pixel steam puffs + heat sparks
        shapes.push(
          h(
            'g',
            { key: 'steam-1', className: 'dsh-desk-pet__fx-steam' },
            h('rect', { x: 14, y: 10, width: 10, height: 6, fill: '#FFFFFF', stroke: '#D9534F', strokeWidth: 1.2 }),
            h('rect', { x: 17, y: 7, width: 6, height: 4, fill: '#FFFFFF' })
          ),
          h(
            'g',
            { key: 'steam-2', className: 'dsh-desk-pet__fx-steam', style: { animationDelay: '340ms' } },
            h('rect', { x: 75, y: 8, width: 11, height: 6, fill: '#FFF0EC', stroke: '#D9534F', strokeWidth: 1.2 }),
            h('rect', { x: 78, y: 5, width: 6, height: 4, fill: '#FFF0EC' })
          ),
          h(
            'g',
            { key: 'heat-1', className: 'dsh-desk-pet__fx-spark' },
            h('rect', { x: 7, y: 26, width: 4, height: 4, fill: '#FF6B57' }),
            h('rect', { x: 88, y: 24, width: 4, height: 4, fill: '#FFBE3B' })
          )
        )
      }

      return h(
        'svg',
        {
          className: 'dsh-desk-pet__fx',
          'data-pet-fx': level,
          viewBox: '0 0 100 100',
          focusable: 'false',
          role: 'presentation',
          shapeRendering: 'crispEdges',
          style: {
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            overflow: 'visible',
            pointerEvents: 'none',
            zIndex: 5,
          },
        },
        shapes
      )
    }

    var LAYER_STYLE = {
      position: 'absolute',
      left: 0,
      top: 0,
      display: 'block',
      width: '100%',
      height: '100%',
      objectFit: 'contain',
      userSelect: 'none',
      pointerEvents: 'none',
      // Keep 256px 2x-supersampled sprite crisp across 32px–128px.
      imageRendering: 'auto',
    }

    function WhaleArt(props) {
      var pose = props.pose || 'idle-calm'
      var level = props.level || 'calm'
      var size = props.size
      var failed = React.useState(null)
      var layers = layersOf(props.skin, pose)
      var broken = failed[0] && failed[0].list === skinState.list ? failed[0].urls : []
      if (layers && broken.includes(layers.body)) layers = layersOf(props.skin, 'idle-calm')

      function layerImg(key, className, src, zIndex) {
        if (!src || broken.includes(src)) return null
        return h('img', {
          onError: function () {
            failed[1](function (prev) {
              return { list: skinState.list, urls: (prev?.list === skinState.list ? prev.urls : []).concat(src) }
            })
          },
          key: key,
          className: className,
          src: src,
          alt: '',
          width: size,
          height: size,
          draggable: false,
          style: Object.assign({}, LAYER_STYLE, { zIndex: zIndex }),
        })
      }

      // Keep the selected skin intact. A later successful refresh retries its artwork.
      if (!layers?.body || broken.includes(layers.body)) {
        return h(PetArt, { level: level, pose: pose, size: size, preview: props.preview })
      }

      return h(
        'div',
        {
          className: 'dsh-desk-pet__sprite-box',
          style: { position: 'relative', width: '100%', height: '100%', isolation: 'isolate' },
        },
        layerImg('tail', 'dsh-desk-pet__tail', layers.tail, 0),
        layerImg('ahoge', 'dsh-desk-pet__ahoge', layers.ahoge, 1),
        layerImg('body', 'dsh-desk-pet__sprite', layers.body, 2),
        layerImg('earL', 'dsh-desk-pet__ear-l', layers.earL, 3),
        layerImg('earR', 'dsh-desk-pet__ear-r', layers.earR, 3),
        layerImg('fxL', 'dsh-desk-pet__fx-l', layers.fxL, 4),
        layerImg('fxR', 'dsh-desk-pet__fx-r', layers.fxR, 4),
        layerImg('blink', 'dsh-desk-pet__blink', layers.blink, 3),
        // Hand-drawn reactions already carry their own heart, sparkle or tears.
        (pose === 'petted' || pose === 'celebrating' || pose === 'error') &&
          skinMeta(props.skin)?.poses?.[pose] ? null : h(WorkingFx, { level: level, pose: pose })
      )
    }

    // ---------------------------------------------------------------------
    // Original artwork
    // ---------------------------------------------------------------------

    var PALETTE = {
      calm: { body: '#5FC8A8', deep: '#2F8F76', eye: '#12332B', blush: '#FF9EB5' },
      full: { body: '#9BD05A', deep: '#5F8F2E', eye: '#233312', blush: '#FFA8BE' },
      anxious: { body: '#F0B44E', deep: '#A97722', eye: '#3A2A0C', blush: '#FF9E80' },
      critical: { body: '#EE7E6B', deep: '#A04134', eye: '#3C140F', blush: '#FF8A72' },
    }

    // One silhouette for every level: a rounded drop with a slightly narrower
    // crown and a wide base. The level changes the colour, the face and the
    // motion only, so the pet stays the same creature as the reading moves.
    var BODY_PATH =
      'M50 13 C66 13 81 30 82 51 C83 73 68 87 50 87 C32 87 17 73 18 51 C19 30 34 13 50 13 Z'
    var INNER_PATH =
      'M50 17 C64 17 77 32 78 51 C79 71 66 83 50 83 C34 83 21 71 22 51 C23 32 36 17 50 17 Z'

    // Props are drawn in the same 100-unit viewBox as the gel body.
    function gelProp(pose) {
      function path(d, fill, stroke) {
        return h('path', { d: d, fill: fill || 'none', stroke: stroke || '#20395a', strokeWidth: 2.4,
          strokeLinejoin: 'round', strokeLinecap: 'round' })
      }
      var gold = '#ffca46'
      switch (pose) {
        case 'reading':
          return h('g', null, path('M50 69 Q40 62 26 64 V83 Q40 81 50 87 Q60 81 74 83 V64 Q60 62 50 69Z', '#ec8260'),
            path('M50 69 V86 M32 70 L43 72 M57 72 L68 70', null, '#fff5de'))
        case 'executing':
          return h('g', null, path('M29 63 H71 L68 83 H32Z M24 84 H76', '#384968'),
            path('M40 69 L45 73 L40 77 M51 77 H59', null, '#97ffd2'))
        case 'compacting':
          return h('g', null, path('M29 82 V60 H45 L50 65 H71 V82Z', gold),
            path('M29 84 L25 69 H75 L71 84Z', '#ffdf82'), path('M44 76 H56'))
        case 'sleeping': return path('M71 26 H81 L71 36 H81 M79 6 H93 L79 20 H93', null, '#58679d')
        case 'petted': return path('M77 32 C49 15 72 4 77 16 C84 4 104 15 77 32Z', '#ff7899', '#ad3659')
        case 'celebrating': return path('M21 12 L24 21 L33 24 L24 27 L21 36 L18 27 L9 24 L18 21Z M78 4 L82 16 L94 20 L82 24 L78 36 L74 24 L62 20 L74 16Z', gold, '#b87714')
        case 'error': return path('M36 56 Q24 73 35 73 Q45 73 36 56 M64 56 Q53 73 65 73 Q76 73 64 56', '#8adfff', '#3075bd')
        case 'thinking': return path('M69 17 C69 4 90 5 86 17 Q85 21 78 24 V27 M78 33 V34', null, '#6653b3')
        case 'waiting': return path('M77 8 V24 M77 31 V33', null, '#c07111')
        case 'grabbed': return path('M16 31 L8 24 M23 24 L19 13 M84 31 L92 24 M77 24 L81 13', null, '#e88423')
        case 'working-calm':
        case 'working-stressed':
          return h('g', null, path('M31 69 H69 L75 84 H25Z', pose === 'working-calm' ? '#badeff' : '#ffac8a'),
            path('M34 75 H66 M38 80 H62'))
        default: return null
      }
    }

    // An original blob: computed here rather than traced from any character. The
    // fill runs from translucent at the crown to solid at the base, so the pet
    // reads as a gel body sitting on the page instead of a flat sticker.
    function PetArt(props) {
      var level = props.level
      var size = props.size
      var gradient = props.preview ? 'dsh-desk-pet-preview-' : 'dsh-desk-pet-'
      var tone = PALETTE[level] || PALETTE.calm
      var bubbles = level === 'critical' ? 4 : level === 'anxious' ? 2 : 0
      var dots = []
      for (var i = 0; i < bubbles; i++) {
        dots.push(
          h('circle', {
            key: 'bubble-' + i,
            className: 'dsh-desk-pet__bubble',
            cx: 22 + i * 16,
            cy: 38 - (i % 2) * 10,
            r: 1.8 + (i % 3) * 0.6,
            fill: '#FFFFFF',
            opacity: 0.5,
            style: { animationDelay: i * 240 + 'ms' },
          })
        )
      }

      var pose = props.pose
      var asleep = pose === 'sleeping'
      var pleased = pose === 'petted' || pose === 'celebrating'
      var happy = pleased || asleep || (pose !== 'error' && (level === 'calm' || level === 'full'))

      return h(
        'svg',
        {
          viewBox: '0 0 100 100',
          width: size,
          height: size,
          focusable: 'false',
          role: 'presentation',
          style: { display: 'block', overflow: 'visible' },
        },
        h(
          'defs',
          { key: 'defs' },
          // Vertical transparency: the crown is see-through, the base is solid.
          h(
            'linearGradient',
            { id: gradient + 'body', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: tone.body, stopOpacity: 0.34 }),
            h('stop', { offset: '42%', stopColor: tone.body, stopOpacity: 0.62 }),
            h('stop', { offset: '78%', stopColor: tone.body, stopOpacity: 0.88 }),
            h('stop', { offset: '100%', stopColor: tone.body, stopOpacity: 1 })
          ),
          h(
            'radialGradient',
            { id: gradient + 'sheen', cx: '34%', cy: '24%', r: '72%' },
            h('stop', { offset: '0%', stopColor: '#FFFFFF', stopOpacity: 0.5 }),
            h('stop', { offset: '45%', stopColor: '#FFFFFF', stopOpacity: 0.06 }),
            h('stop', { offset: '100%', stopColor: '#000000', stopOpacity: 0.1 })
          ),
          h(
            'linearGradient',
            { id: gradient + 'base', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: tone.deep, stopOpacity: 0 }),
            h('stop', { offset: '100%', stopColor: tone.deep, stopOpacity: 0.34 })
          )
        ),
        // Contact shadow: grounds the blob on whatever it stands on.
        h('ellipse', { className: 'dsh-desk-pet__shadow', cx: 50, cy: 90, rx: 24, ry: 3.2, fill: '#000000', opacity: 0.14 }),
        h('path', {
          className: 'dsh-desk-pet__blob',
          d: BODY_PATH,
          fill: 'url(#' + gradient + 'body)',
        }),
        // A darker base so the bottom reads heavier, matching the opacity ramp.
        h('path', { d: BODY_PATH, fill: 'url(#' + gradient + 'base)' }),
        h('path', { d: BODY_PATH, fill: 'url(#' + gradient + 'sheen)' }),
        h('path', {
          d: INNER_PATH,
          fill: 'none',
          stroke: '#FFFFFF',
          strokeOpacity: 0.4,
          strokeWidth: 1.6,
        }),
        dots,
        // Highlight across the crown, the classic gel tell.
        h('ellipse', {
          className: 'dsh-desk-pet__gloss',
          cx: 35,
          cy: 30,
          rx: 9,
          ry: 5.5,
          fill: '#FFFFFF',
          opacity: 0.35,
          transform: 'rotate(-18 35 30)',
        }),
        // Blush.
        h('ellipse', { cx: 30, cy: 61, rx: 6.4, ry: 3.6, fill: tone.blush, opacity: 0.5 }),
        h('ellipse', { cx: 70, cy: 61, rx: 6.4, ry: 3.6, fill: tone.blush, opacity: 0.5 }),
        asleep || pleased ? h('path', {
          d: asleep ? 'M32 51 Q39 56 46 51 M54 51 Q61 56 68 51' : 'M32 52 Q39 41 46 52 M54 52 Q61 41 68 52',
          stroke: tone.eye, strokeWidth: 3, fill: 'none', strokeLinecap: 'round',
        }) : h(
          'g',
          { key: 'face', className: 'dsh-desk-pet__face' },
          h('ellipse', { cx: 39, cy: 50, rx: 6.2, ry: 7, fill: tone.eye }),
          h('ellipse', { cx: 61, cy: 50, rx: 6.2, ry: 7, fill: tone.eye }),
          h('circle', { cx: 36.8, cy: 47, r: 2.2, fill: '#FFFFFF', opacity: 0.95 }),
          h('circle', { cx: 58.8, cy: 47, r: 2.2, fill: '#FFFFFF', opacity: 0.95 }),
          h('circle', { cx: 41.4, cy: 53.4, r: 1, fill: '#FFFFFF', opacity: 0.6 }),
          h('circle', { cx: 63.4, cy: 53.4, r: 1, fill: '#FFFFFF', opacity: 0.6 })
        ),
        happy
          ? h('path', {
              d: 'M43.5 64 Q50 70.5 56.5 64',
              stroke: tone.eye,
              strokeWidth: 2.4,
              strokeLinecap: 'round',
              fill: 'none',
            })
          : level === 'anxious'
            ? h('path', {
                d: 'M44 65 Q47 62.5 50 65 Q53 67.5 56 65',
                stroke: tone.eye,
                strokeWidth: 2,
                strokeLinecap: 'round',
                fill: 'none',
              })
            : h('path', {
                d: 'M44.5 66 Q50 62.5 55.5 66',
                stroke: tone.eye,
                strokeWidth: 2.2,
                strokeLinecap: 'round',
                fill: 'none',
              }),
        gelProp(pose),
        level === 'critical'
          ? h('path', { d: 'M70 30 q4 6 0 8 q-4 -2 0 -8 Z', fill: '#BFE8FF', opacity: 0.85 })
          : null
      )
    }

    // Idle motion, layered so the two transforms never fight: the float wrapper
    // bobs the whole pet, the blob squashes inside it, the face blinks on its own
    // schedule, and the contact shadow widens as the pet rises.
    var CSS = [
      '.dsh-desk-pet__float{animation:dsh-desk-pet-float 4.6s ease-in-out infinite}',
      '@keyframes dsh-desk-pet-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}',
      '.dsh-desk-pet__blob{transform-origin:50% 88%;animation:dsh-desk-pet-breathe 3.8s ease-in-out infinite}',
      '@keyframes dsh-desk-pet-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.045,0.955)}}',
      '.dsh-desk-pet__face{transform-origin:50% 50%;transform-box:fill-box;animation:dsh-desk-pet-blink 6.2s ease-in-out infinite}',
      '@keyframes dsh-desk-pet-blink{0%,92%,100%{transform:scaleY(1)}95%,97%{transform:scaleY(0.08)}}',
      '.dsh-desk-pet__shadow{transform-origin:50% 50%;transform-box:fill-box;animation:dsh-desk-pet-shadow 4.6s ease-in-out infinite}',
      '@keyframes dsh-desk-pet-shadow{0%,100%{opacity:.14;transform:scaleX(1)}50%{opacity:.09;transform:scaleX(.88)}}',
      '[data-pet="anxious"] .dsh-desk-pet__blob{animation-duration:1.4s}',
      '[data-pet="critical"] .dsh-desk-pet__blob{animation-duration:0.9s}',
      '.dsh-desk-pet__bubble{animation:dsh-desk-pet-bubble 2.2s ease-in-out infinite;transform-box:fill-box}',
      '@keyframes dsh-desk-pet-bubble{0%,100%{transform:translateY(0);opacity:.3}50%{transform:translateY(-3.5px);opacity:.75}}',
      '[data-pet-skin-kind="layers"] .dsh-desk-pet__float{animation:none}',
      '[data-pet-skin-kind="layers"] .dsh-desk-pet__sprite-box{transform-origin:50% 86%}',
      '[data-pet-skin-kind="layers"][data-pet-pose="idle-calm"] .dsh-desk-pet__sprite-box{animation:dsh-whale-calm 3.4s ease-in-out infinite}',
      '@keyframes dsh-whale-calm{0%,100%{transform:translateY(0) scale(1,1) rotate(0deg)}25%{transform:translateY(.5px) scale(1.03,0.97) rotate(-1.6deg)}50%{transform:translateY(-2.5px) scale(.985,1.02) rotate(1.6deg)}75%{transform:translateY(.5px) scale(1.025,0.975) rotate(-.8deg)}}',
      '[data-pet-skin-kind="layers"][data-pet-pose="idle-full"] .dsh-desk-pet__sprite-box{animation:dsh-whale-full 2.2s ease-in-out infinite}',
      '@keyframes dsh-whale-full{0%,100%{transform:translateY(0) scale(1,1) rotate(0deg)}22%{transform:translateY(1px) scale(1.05,0.94) rotate(-2.2deg)}48%{transform:translateY(-3.5px) scale(.97,1.04) rotate(2.2deg)}74%{transform:translateY(.5px) scale(1.03,0.97) rotate(-1deg)}}',
      '[data-pet-skin-kind="layers"][data-pet-pose="idle-anxious"] .dsh-desk-pet__sprite-box{animation:dsh-whale-anxious 1.15s ease-in-out infinite}',
      '@keyframes dsh-whale-anxious{0%,100%{transform:translate(0,0) scale(1,1)}25%{transform:translate(-1.2px,.5px) scale(1.04,0.96)}50%{transform:translate(1.2px,-1px) scale(.98,1.03)}75%{transform:translate(-.9px,.5px) scale(1.03,0.97)}}',
      '[data-pet-skin-kind="layers"][data-pet-pose="idle-critical"] .dsh-desk-pet__sprite-box{animation:dsh-whale-critical 1.5s ease-in-out infinite}',
      '@keyframes dsh-whale-critical{0%,100%{transform:translateY(0) rotate(0deg) scale(1,1)}25%{transform:translateY(-1px) rotate(-4.5deg) scale(1.04,0.96)}50%{transform:translateY(1px) rotate(0deg) scale(1.05,0.95)}75%{transform:translateY(-1px) rotate(4.5deg) scale(1.04,0.96)}}',
      '[data-pet-skin-kind="layers"][data-pet-pose="thinking"] .dsh-desk-pet__sprite-box{animation:dsh-whale-think 2.8s ease-in-out infinite}',
      '[data-pet-skin-kind="layers"][data-pet-pose="thinking"][data-pet="anxious"] .dsh-desk-pet__sprite-box{animation-duration:1.8s}',
      '[data-pet-skin-kind="layers"][data-pet-pose="thinking"][data-pet="critical"] .dsh-desk-pet__sprite-box{animation-duration:1.3s}',
      '@keyframes dsh-whale-think{0%,100%{transform:translateY(0) rotate(0deg) scale(1,1)}35%{transform:translateY(-2px) rotate(-3deg) scale(.99,1.015)}70%{transform:translateY(.5px) rotate(2deg) scale(1.02,0.98)}}',
      '[data-pet-skin-kind="layers"][data-pet-pose="waiting"] .dsh-desk-pet__sprite-box{animation:dsh-whale-wait 2.0s ease-in-out infinite}',
      '@keyframes dsh-whale-wait{0%,100%{transform:translateY(0) scale(1,1)}30%{transform:translateY(-3.5px) scale(.975,1.03)}55%{transform:translateY(.8px) scale(1.035,0.965)}80%{transform:translateY(-1.5px) scale(.99,1.015)}}',
      '[data-pet-skin-kind="layers"][data-pet-pose="working-calm"] .dsh-desk-pet__sprite-box{animation:dsh-whale-work 0.72s ease-in-out infinite}',
      '[data-pet-skin-kind="layers"][data-pet-pose="working-calm"][data-pet="full"] .dsh-desk-pet__sprite-box{animation-duration:0.54s}',
      '[data-pet-skin-kind="layers"][data-pet-pose="working-stressed"] .dsh-desk-pet__sprite-box{animation:dsh-whale-work-hot 0.42s ease-in-out infinite}',
      '[data-pet-skin-kind="layers"][data-pet-pose="working-stressed"][data-pet="critical"] .dsh-desk-pet__sprite-box{animation-duration:0.28s}',
      '@keyframes dsh-whale-work{0%,100%{transform:translateY(0) scale(1,1)}45%{transform:translateY(-2.5px) scale(.98,1.03)}75%{transform:translateY(1px) scale(1.03,0.97)}}',
      '@keyframes dsh-whale-work-hot{0%,100%{transform:translate(0,0) scale(1,1)}25%{transform:translate(-1.4px,-2px) scale(.98,1.03)}55%{transform:translate(1.4px,1px) scale(1.04,0.96)}80%{transform:translate(-1px,-1px) scale(1.01,0.99)}}',
      '[data-pet-skin-kind="layers"][data-pet-pose="grabbed"] .dsh-desk-pet__sprite-box{transform-origin:50% 10%;animation:dsh-whale-dangle 0.48s ease-in-out infinite}',
      '@keyframes dsh-whale-dangle{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}',
      '.dsh-desk-pet__fx-spark{transform-box:fill-box;transform-origin:50% 50%;animation:dsh-fx-spark 1.3s ease-in-out infinite}',
      '[data-pet="full"] .dsh-desk-pet__fx-spark{animation-duration:0.95s}',
      '[data-pet="critical"] .dsh-desk-pet__fx-spark{animation-duration:0.55s}',
      '@keyframes dsh-fx-spark{0%,100%{opacity:.25;transform:scale(.75)}50%{opacity:1;transform:scale(1.15)}}',
      '.dsh-desk-pet__fx-sweat{transform-box:fill-box;transform-origin:50% 50%;animation:dsh-fx-sweat 0.85s ease-in infinite}',
      '@keyframes dsh-fx-sweat{0%{opacity:0;transform:translateY(-3px)}25%{opacity:1}100%{opacity:0;transform:translateY(9px)}}',
      '.dsh-desk-pet__fx-steam{transform-box:fill-box;transform-origin:50% 50%;animation:dsh-fx-steam 0.9s ease-out infinite}',
      '@keyframes dsh-fx-steam{0%{opacity:0;transform:translateY(4px) scale(.7)}30%{opacity:.95}100%{opacity:0;transform:translateY(-10px) scale(1.15)}}',
      // Layered whale sub-part animations: ahoge bob, tail wag, natural eye blink,
      // and out-of-phase floating/twinkling surrounding sparkles.
      '.dsh-desk-pet__ahoge{transform-origin:42% 22%;animation:dsh-whale-ahoge 2.8s ease-in-out infinite}',
      '[data-pet-pose="working-calm"] .dsh-desk-pet__ahoge,[data-pet-pose="thinking"] .dsh-desk-pet__ahoge{animation-duration:1.5s}',
      '[data-pet-pose="working-stressed"] .dsh-desk-pet__ahoge,[data-pet-pose="idle-anxious"] .dsh-desk-pet__ahoge,[data-pet-pose="idle-critical"] .dsh-desk-pet__ahoge{animation-duration:1.05s}',
      '@keyframes dsh-whale-ahoge{0%,100%{transform:rotate(0deg)}35%{transform:rotate(-6deg)}70%{transform:rotate(5deg)}}',
      '.dsh-desk-pet__blink{opacity:0;animation:dsh-whale-blink 4.6s step-end infinite}',
      '[data-pet-pose="working-calm"] .dsh-desk-pet__blink,[data-pet-pose="thinking"] .dsh-desk-pet__blink,[data-pet-pose="waiting"] .dsh-desk-pet__blink{animation-duration:3.8s}',
      '@keyframes dsh-whale-blink{0%,96%,100%{opacity:0}93%{opacity:1}}',
      '.dsh-desk-pet__fx-r{transform-origin:86% 38%;animation:dsh-whale-fx-r 2.6s ease-in-out -1.1s infinite}',
      '@keyframes dsh-whale-fx-r{0%,100%{transform:translateY(0) scale(1);opacity:.74}50%{transform:translateY(-2.5px) scale(1.06);opacity:1}}',
      '[data-pet-pose="sleeping"] .dsh-desk-pet__sprite-box{animation:dsh-nap 4.8s ease-in-out infinite}',
      '[data-pet-pose="sleeping"] .dsh-desk-pet__blink{animation:none;opacity:1}',
      '@keyframes dsh-nap{50%{transform:rotate(3deg) scale(1.015,.96)}}',
      '[data-pet-pose="reading"] .dsh-desk-pet__sprite-box{animation:dsh-whale-think 3.6s ease-in-out infinite}',
      '[data-pet-pose="compacting"] .dsh-desk-pet__sprite-box{animation:dsh-whale-full 1.9s ease-in-out infinite}',
      '[data-pet-pose="executing"] .dsh-desk-pet__sprite-box{animation:dsh-whale-work .85s ease-in-out infinite}',
      '[data-pet-pose="celebrating"] .dsh-desk-pet__sprite-box{animation:dsh-nod 1.2s ease-in-out}',
      '[data-pet-pose="petted"] .dsh-desk-pet__sprite-box{animation:dsh-whale-think .75s ease-in-out 2}',
      '[data-pet-pose="error"] .dsh-desk-pet__sprite-box{animation:dsh-whale-anxious 1.4s ease-in-out 2}',
      '@keyframes dsh-nod{35%{transform:translateY(-4%) rotate(-3deg)}65%{transform:scale(1.03,.96)}}',
      '@media (prefers-reduced-motion: reduce){.dsh-desk-pet__float,.dsh-desk-pet__blob,.dsh-desk-pet__face,.dsh-desk-pet__bubble,.dsh-desk-pet__shadow,.dsh-desk-pet__sprite-box,.dsh-desk-pet__fx-spark,.dsh-desk-pet__fx-sweat,.dsh-desk-pet__fx-steam,.dsh-desk-pet__ahoge,.dsh-desk-pet__blink,.dsh-desk-pet__fx-r{animation:none!important}}',
    ].join('')

    // ---------------------------------------------------------------------
    // Settings section
    // ---------------------------------------------------------------------

    var STACK = { display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '520px' }
    var ROW = { display: 'flex', alignItems: 'center', gap: '10px' }
    var PRIMARY = { color: 'var(--dsw-alias-label-primary)' }
    var SECONDARY = {
      color: 'var(--dsw-alias-label-secondary)',
      display: 'block',
      fontSize: '12px',
      lineHeight: '1.5',
    }
    var NUM_INPUT = {
      width: '56px',
      padding: '3px 6px',
      fontSize: '12px',
      borderRadius: '6px',
      border: '1px solid var(--dsw-alias-border-l1)',
      background: 'var(--dsw-alias-bg-layer-2)',
      color: 'var(--dsw-alias-label-primary)',
    }
    var THRESHOLD_ROW = {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '12px',
    }
    var THRESHOLD_ITEM = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
    }
    var SKIN_GRID = {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(min(116px, 100%), 1fr))',
      gap: '10px',
    }
    var SKIN_CARD = {
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '5px',
      padding: '8px 5px',
      borderRadius: '10px',
      border: '1px solid var(--dsw-alias-border-l1)',
      background: 'var(--dsw-alias-bg-layer-2)',
      textAlign: 'left',
      cursor: 'pointer',
      color: 'var(--dsw-alias-label-primary)',
    }
    var SKIN_THUMB = {
      width: '100%',
      height: '88px',
      borderRadius: '8px',
      background: 'var(--dsw-alias-bg-layer-1)',
      objectFit: 'contain',
      imageRendering: 'auto',
    }
    var SKIN_ACTION = {
      fontSize: '11px',
      padding: '2px 8px',
      borderRadius: '6px',
      border: '1px solid var(--dsw-alias-border-l1)',
      background: 'transparent',
      color: 'var(--dsw-alias-label-secondary)',
      cursor: 'pointer',
    }

    // Skin names and blurbs are shipped by the skin itself (both languages), so
    // the panel picks with the same rule the rest of the module uses.
    function skinText(value) {
      if (!value) return ''
      if (typeof value === 'string') return value
      if (typeof value !== 'object') return ''
      var lang = detectFallbackLang(null)
      var text = value[lang] || value.en || value.zh
      return typeof text === 'string' ? text : ''
    }

    function SkinPreview(props) {
      var failed = React.useState(false)
      if (props.kind === 'slime') return h(PetArt, { level: 'calm', size: 88, preview: true })
      if (!props.src || failed[0]) {
        return h('span', { style: Object.assign({}, SECONDARY, { lineHeight: '88px' }) }, props.unavailable)
      }
      return h('img', {
        src: props.src, alt: '', style: SKIN_THUMB, draggable: false,
        onError: function () { failed[1](true) },
      })
    }

    function SkinPicker(props) {
      var t = props.t
      var snapshot = useSkins()
      var tab = React.useState('installed')
      var notice = React.useState('')
      var refresh = React.useState(0)
      var installed = snapshot.list || BUILTIN_SKINS
      var catalog = snapshot.catalog || []
      var busy = !!snapshot.busy || snapshot.refreshing
      var nameStyle = { fontSize: '12px', textAlign: 'center', overflowWrap: 'anywhere' }

      React.useEffect(function () { loadSkins() }, [])

      function show(section, force) {
        notice[1]('')
        tab[1](section)
        refresh[1](refresh[0] + 1)
        if (section === 'store') loadSkins(force ? '?refresh=1' : '?store=1')
        else if (section === 'installed') loadSkins()
      }

      function run(promise, okKey, selectInstalled) {
        notice[1]('')
        promise.then(function () {
          if (selectInstalled) tab[1]('installed')
          notice[1](t(okKey))
        }).catch(function (error) {
          var message = String(error.message || error)
          notice[1](t('skin.error') + ' · ' + (okKey === 'skin.imported' ? importError(message, t) : message))
        })
      }

      function preview(skin, src) {
        return h(SkinPreview, {
          key: skin.id + ':' + src + ':' + refresh[0], kind: skin.kind, src: src,
          unavailable: t('skin.noPreview'),
        })
      }

      function action(label, key, onClick, id) {
        return h('button', {
          type: 'button', style: Object.assign({}, SKIN_ACTION, {
            fontSize: '12px', padding: '5px 10px', cursor: busy ? 'wait' : 'pointer',
          }),
          'data-action': key, 'data-skin': id, disabled: !!busy, onClick: onClick,
        }, label)
      }

      function installedPanel() {
        return h('div', { style: STACK },
          h('div', { style: SKIN_GRID }, installed.map(function (skin) {
            var active = skin.id === props.current
            return h('button', {
              key: skin.id, type: 'button', 'data-skin': skin.id,
              'data-skin-active': active ? 'true' : 'false', 'aria-pressed': active,
              title: skinText(skin.description),
              style: Object.assign({}, SKIN_CARD, active
                ? { borderColor: 'var(--dsw-alias-brand-primary, #4d6bfe)', boxShadow: '0 0 0 1px var(--dsw-alias-brand-primary, #4d6bfe)' }
                : null),
              onClick: function () { writeSettings({ skin: normalizeSkin(skin.id) }) },
            },
              preview(skin, skin.thumbUrl),
              h('span', { style: nameStyle }, skinText(skin.name)),
              h('span', { style: SECONDARY }, active ? t('skin.active') : t(skin.builtin ? 'skin.builtin' : (skin.fromStore ? 'skin.downloadedLabel' : 'skin.local')))
            )
          })),
          installed.filter(function (skin) { return !skin.builtin }).map(function (skin) {
            return h('div', { key: skin.id, style: ROW },
              h('span', { style: SECONDARY }, skinText(skin.name) + (skin.version ? ' · v' + skin.version : '')),
              action(t('skin.remove'), 'remove-skin', function () {
                run(removeSkin(skin.id), 'skin.removed')
              }, skin.id)
            )
          })
        )
      }

      function storePanel() {
        return h('div', { style: STACK },
          snapshot.offline ? h('span', { style: SECONDARY }, t('skin.cached')) : null,
          h('div', { style: SKIN_GRID }, catalog.map(function (item) {
            var exists = installed.some(function (s) { return s.id === item.id })
            var updating = exists && item.update
            return h('div', {
              key: item.id, 'data-catalog-skin': item.id,
              style: Object.assign({}, SKIN_CARD, { cursor: 'default' }),
              title: skinText(item.description),
            },
              preview(item, mountPath(item.preview)),
              h('span', { style: nameStyle }, skinText(item.name)),
              item.version ? h('span', { style: SECONDARY }, 'v' + item.version) : null,
              exists && !updating ? h('span', { style: SECONDARY }, t('skin.installed')) :
                action(snapshot.busy === item.id ? t('skin.downloading') : t(updating ? 'skin.update' : 'skin.download'),
                  'download-skin', function () {
                    run(downloadSkin(item.id, !exists), 'skin.downloaded', !exists)
                  }, item.id)
            )
          }))
        )
      }

      function importPanel() {
        function picker(kind) {
          var input = {
            type: 'file', style: { display: 'none' },
            onChange: function (event) {
              var files = Array.from(event.target.files || [])
              event.target.value = ''
              if (files.length) run(importSkin(files, kind), 'skin.imported', true)
            },
          }
          if (kind === 'folder') input.ref = function (node) { if (node) node.webkitdirectory = true }
          else input.accept = kind === 'image' ? '.png,.webp,.gif' : '.zip,application/zip'
          return h('span', null,
            h('input', input),
            action(t('skin.' + kind), 'import-' + kind,
              function (event) { event.currentTarget.previousElementSibling.click() })
          )
        }
        function guide(keys, labels) {
          var names = labels.split('|')
          return h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: '4px' } },
            keys.map(function (key, i) { return h('span', { key: key }, names[i], ' ', h('code', null, key)) }))
        }
        return h('div', { style: STACK },
          h('div', { style: ROW }, picker('image'), h('span', { style: SECONDARY }, t('skin.single'))),
          h('div', { style: PRIMARY }, t('skin.pack')),
          h('div', { style: SECONDARY }, t('skin.importHint')),
          h('div', { style: Object.assign({}, ROW, { flexWrap: 'wrap' }) }, picker('folder'), picker('zip'),
            h('a', { href: routeBase() + '/skins/template.zip', download: 'my-pet.zip', style: { fontSize: '12px', color: 'inherit' } }, t('skin.template'))),
          h('details', { style: SECONDARY },
            h('summary', { style: { cursor: 'pointer' } }, t('skin.guide')),
            h('div', { style: Object.assign({}, STACK, { padding: '8px 0', lineHeight: 1.6 }) },
              t('skin.steps'), h('strong', null, t('skin.required')), guide(BASE_POSES, t('skin.baseNames')),
              h('strong', null, t('skin.optional')), guide(EXTRA_POSES, t('skin.extraNames')),
              h('code', { style: { overflowWrap: 'anywhere' } }, '"reading": { "body": "reading.png" }'))),
          h('span', { style: SECONDARY }, t('skin.limits')),
          snapshot.busy ? h('span', { style: SECONDARY }, t('skin.importing')) : null
        )
      }

      return h('div', { style: STACK },
        h('div', { style: Object.assign({}, ROW, { flexWrap: 'wrap', gap: '6px' }) },
          h('span', { style: PRIMARY }, t('skin.label')),
          ['installed', 'store', 'import'].map(function (key) {
            var selected = key === tab[0]
            return h('button', {
              key: key, type: 'button', 'aria-pressed': selected, 'data-action': 'tab-' + key,
              style: Object.assign({}, SKIN_ACTION, { padding: '5px 10px', fontSize: '12px' },
                selected ? { color: 'var(--dsw-alias-label-primary)', background: 'var(--dsw-alias-bg-layer-1)', fontWeight: 600, borderColor: 'currentColor' } : null),
              disabled: !!busy, onClick: function () { show(key, false) },
            }, t('skin.' + key))
          }),
          tab[0] !== 'import' ? action(t(snapshot.refreshing ? 'skin.loading' : 'skin.refresh'), 'refresh-skins', function () {
            show(tab[0], true)
          }) : null
        ),
        tab[0] === 'installed' ? installedPanel() : tab[0] === 'store' ? storePanel() : importPanel(),
        snapshot.error ? h('span', { style: SECONDARY }, t('skin.offline')) : null,
        notice[0] ? h('span', { role: 'status', style: SECONDARY }, notice[0]) : null
      )
    }

    function makeSettingsSection(t, subscribeLocale) {
      return function PetSettings() {
        var snapshot = useSnapshot()
        var sizePair = React.useState(snapshot.settings.size)
        var size = sizePair[0]
        var setSize = sizePair[1]
        var stored = snapshot.settings.size
        var localeTick = React.useState(0)
        var bumpLocale = localeTick[1]
        var notifyMsgPair = React.useState('')
        var notifyMsg = notifyMsgPair[0]
        var setNotifyMsg = notifyMsgPair[1]

        React.useEffect(function () {
          setSize(stored)
        }, [stored])

        React.useEffect(function () {
          if (typeof subscribeLocale !== 'function') return undefined
          return subscribeLocale(function () {
            bumpLocale(function (value) { return value + 1 })
          })
        }, [])

        var thresholds = normalizeThresholds(snapshot.settings.thresholds)

        function updateThreshold(field, rawValue) {
          var num = Number(rawValue)
          if (!Number.isFinite(num)) return
          var next = Object.assign({}, thresholds)
          next[field] = Math.round(num)
          if (field === 'full') {
            next.full = Math.min(97, Math.max(1, next.full))
            if (next.anxious <= next.full) next.anxious = Math.min(98, next.full + 1)
            if (next.critical <= next.anxious) next.critical = Math.min(99, next.anxious + 1)
          } else if (field === 'anxious') {
            next.anxious = Math.min(98, Math.max(2, next.anxious))
            if (next.full >= next.anxious) next.full = Math.max(1, next.anxious - 1)
            if (next.critical <= next.anxious) next.critical = Math.min(99, next.anxious + 1)
          } else if (field === 'critical') {
            next.critical = Math.min(99, Math.max(3, next.critical))
            if (next.anxious >= next.critical) next.anxious = Math.max(2, next.critical - 1)
            if (next.full >= next.anxious) next.full = Math.max(1, next.anxious - 1)
          }
          writeSettings({ thresholds: normalizeThresholds(next) })
        }

        return h(
          'div',
          { style: STACK },
          h(SkinPicker, { t: t, current: normalizeSkin(snapshot.settings.skin) }),
          h(
            'label',
            { style: ROW },
            h('span', { style: PRIMARY }, t('size.label')),
            h('input', {
              type: 'range',
              min: SIZE_MIN,
              max: SIZE_MAX,
              step: 4,
              value: size,
              'aria-label': t('size.label'),
              onChange: function (event) {
                var next = clampSize(Number(event.target.value))
                setSize(next)
                writeSettings({ size: next })
              },
            }),
            h('span', { style: SECONDARY }, size + ' px')
          ),
          h(
            'div',
            { style: STACK },
            h('span', { style: PRIMARY }, t('thresholds.label')),
            h(
              'div',
              { style: THRESHOLD_ROW },
              h(
                'label',
                { style: THRESHOLD_ITEM },
                h('span', { style: SECONDARY }, t('thresholds.full')),
                h('input', {
                  type: 'number',
                  min: 1,
                  max: 97,
                  value: thresholds.full,
                  'data-threshold': 'full',
                  'aria-label': t('thresholds.full'),
                  style: NUM_INPUT,
                  onChange: function (event) { updateThreshold('full', event.target.value) },
                }),
                h('span', { style: SECONDARY }, '%')
              ),
              h(
                'label',
                { style: THRESHOLD_ITEM },
                h('span', { style: SECONDARY }, t('thresholds.anxious')),
                h('input', {
                  type: 'number',
                  min: 2,
                  max: 98,
                  value: thresholds.anxious,
                  'data-threshold': 'anxious',
                  'aria-label': t('thresholds.anxious'),
                  style: NUM_INPUT,
                  onChange: function (event) { updateThreshold('anxious', event.target.value) },
                }),
                h('span', { style: SECONDARY }, '%')
              ),
              h(
                'label',
                { style: THRESHOLD_ITEM },
                h('span', { style: SECONDARY }, t('thresholds.critical')),
                h('input', {
                  type: 'number',
                  min: 3,
                  max: 99,
                  value: thresholds.critical,
                  'data-threshold': 'critical',
                  'aria-label': t('thresholds.critical'),
                  style: NUM_INPUT,
                  onChange: function (event) { updateThreshold('critical', event.target.value) },
                }),
                h('span', { style: SECONDARY }, '%')
              ),
              h(
                'button',
                {
                  type: 'button',
                  'data-action': 'reset-thresholds',
                  onClick: function () {
                    writeSettings({ thresholds: DEFAULT_THRESHOLDS })
                  },
                },
                t('thresholds.reset')
              )
            ),
            h(
              'span',
              { style: SECONDARY },
              t('thresholds.summary', {
                calmMax: thresholds.full - 1,
                full: thresholds.full,
                fullMax: thresholds.anxious - 1,
                anxious: thresholds.anxious,
                anxiousMax: thresholds.critical - 1,
                critical: thresholds.critical,
              })
            )
          ),
          h(
            'label',
            { style: ROW },
            h('input', {
              type: 'checkbox',
              checked: snapshot.settings.passThrough,
              onChange: function (event) {
                writeSettings({ passThrough: event.target.checked })
              },
            }),
            h(
              'span',
              null,
              h('span', { style: PRIMARY }, t('passThrough.label')),
              h('span', { style: SECONDARY }, t('passThrough.hint'))
            )
          ),
          h(
            'label',
            { style: ROW },
            h('input', {
              type: 'checkbox',
              checked: snapshot.settings.snapToSurface,
              onChange: function (event) {
                writeSettings({ snapToSurface: event.target.checked })
              },
            }),
            h(
              'span',
              null,
              h('span', { style: PRIMARY }, t('snapToSurface.label')),
              h('span', { style: SECONDARY }, t('snapToSurface.hint'))
            )
          ),
          h(
            'label',
            { style: ROW },
            h('input', {
              type: 'checkbox',
              'data-setting': 'notifyOnComplete',
              checked: snapshot.settings.notifyOnComplete,
              onChange: function (event) {
                var enabled = event.target.checked
                writeSettings({ notifyOnComplete: enabled })
                if (enabled) requestNotificationPermission()
              },
            }),
            h(
              'span',
              null,
              h('span', { style: PRIMARY }, t('notify.label')),
              h('span', { style: SECONDARY }, t('notify.hint'))
            )
          ),
          snapshot.settings.notifyOnComplete
            ? h(
                'div',
                { style: Object.assign({}, ROW, { paddingLeft: '24px', flexWrap: 'wrap' }) },
                h(
                  'label',
                  { style: ROW },
                  h('input', {
                    type: 'checkbox',
                    'data-setting': 'notifyWhenFocused',
                    checked: snapshot.settings.notifyWhenFocused,
                    onChange: function (event) {
                      writeSettings({ notifyWhenFocused: event.target.checked })
                    },
                  }),
                  h('span', { style: SECONDARY }, t('notify.whenFocused'))
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    'data-action': 'test-notify',
                    onClick: function () {
                      sendTestNotification(t, setNotifyMsg)
                    },
                  },
                  t('notify.test')
                ),
                snapshot.notifyOffline ? h('span', { style: SECONDARY }, t('notify.offline')) : null,
                snapshot.notifyError ? h('span', { style: SECONDARY }, snapshot.notifyError) : null,
                notifyMsg ? h('span', { style: SECONDARY }, notifyMsg) : null
              )
            : null,
          h(
            'div',
            { style: ROW },
            h(
              'button',
              {
                type: 'button',
                'data-action': 'reset-position',
                onClick: function () {
                  writeSettings({ x: null, y: null })
                },
              },
              t('position.reset')
            )
          )
        )
      }
    }

    // ---------------------------------------------------------------------
    // Locale
    // ---------------------------------------------------------------------

    var NS = 'dsh-desk-pet'

    var EN = {
      'meta.title': 'Desk Pet',
      'meta.description':
        'A lightweight pixel desktop pet perched on the composer card, reacting to context pressure and session activity.',
      'passThrough.label': 'Mouse-through',
      'passThrough.hint':
        'Hovering hides the pet. Hold Ctrl to show, click and drag it. Turn this off to interact without Ctrl.',
      'skin.label': 'Appearance',
      'skin.whale': 'Pixel Whale Maid',
      'skin.slime': 'Gel Slime (Classic)',
      'skin.refresh': 'Refresh',
      'skin.active': 'In use',
      'skin.builtin': 'Built-in', 'skin.installed': 'Installed', 'skin.noPreview': 'No preview',
      'skin.download': 'Download and use',
      'skin.update': 'Update',
      'skin.store': 'Skin store', 'skin.import': 'Import', 'skin.local': 'Local',
      'skin.downloadedLabel': 'Downloaded', 'skin.loading': 'Refreshing…',
      'skin.folder': 'Choose folder', 'skin.zip': 'Choose ZIP',
      'skin.image': 'Import an image',
      'skin.single': 'One image for every pose. No manifest needed.',
      'skin.pack': 'Import a pose pack',
      'skin.importHint': 'Choose a folder with manifest.json and artwork at its root, or a ZIP with one skin. Select it under Installed to use it.',
      'skin.template': 'Download sample ZIP',
      'skin.guide': 'How to create a skin · files and pose keys',
      'skin.steps': 'Unzip the sample and replace its images. Edit name and id in manifest.json. Use a unique ID of 1–48 lowercase letters or digits, with - or _ allowed after the first character. Use matching square transparent images.',
      'skin.required': '9 required keys · images can be shared',
      'skin.baseNames': 'Calm|Full|Anxious|Critical|Thinking|Working|Stressed|Waiting|Grabbed',
      'skin.optional': '7 optional keys · add entries to poses as shown below',
      'skin.extraNames': 'Nap|Read|Run|Compact|Done|Error|Pat',
      'skin.limits': 'PNG, WebP or GIF. Up to 4 MiB each and 32 MiB total. Copied to the DSH host without overwriting existing IDs.',
      'skin.missing': 'Missing pose or body path',
      'skin.missingImage': 'Missing image, check the filename and path',
      'skin.badId': 'Choose a valid unused id in manifest.json',
      'skin.badManifest': 'Check manifest.json syntax and location. Include exactly one manifest (≤ 64 KiB).',
      'skin.badImage': 'Check image format, path and size (≤ 4 MiB per file)',
      'skin.importing': 'Importing…', 'skin.imported': 'Imported. Select the new skin to use it.',
      'skin.cached': 'Refresh failed. Showing the last available catalog.',
      'skin.downloading': 'Downloading…',
      'skin.downloaded': 'Skin downloaded and ready.',
      'skin.remove': 'Remove',
      'skin.removed': 'Skin removed.',
      'skin.error': 'Action failed',
      'skin.offline': 'Skin catalogue unavailable; built-in skins still work.',
      'size.label': 'Size',
      'thresholds.label': 'Context thresholds',
      'thresholds.full': 'Full',
      'thresholds.anxious': 'Anxious',
      'thresholds.critical': 'Critical',
      'thresholds.reset': 'Default',
      'thresholds.summary':
        'Calm 0–{calmMax}% · Full {full}–{fullMax}% · Anxious {anxious}–{anxiousMax}% · Critical {critical}–100%',
      'snapToSurface.label': 'Rest on the composer',
      'snapToSurface.hint':
        'Stands the pet on the top edge of the input card and follows it as the draft grows or shrinks. Turn off to place it freely.',
      'notify.label': 'Completion notifications',
      'notify.hint':
        'Show a system notification with the session title and reply summary when a turn finishes. Click the notification to jump back to that conversation.',
      'notify.whenFocused': 'Also notify while window is focused',
      'notify.test': 'Test notification',
      'notify.defaultTitle': 'Desk Pet',
      'notify.doneBody': 'Conversation finished.',
      'notify.errorBody': 'Turn ended with an error.',
      'notify.truncatedBody': 'Output reached the length limit.',
      'notify.testTitle': 'Desk Pet Notification',
      'notify.testBody': 'System notifications are working. Click to focus DSH.',
      'notify.pending': 'Waiting for the system…',
      'notify.permission': 'Click Test notification to grant permission.',
      'notify.offline': 'Host notification feed unavailable. Using session activity. Reload the DSH Host to restore the feed.',
      'notify.timeout': 'No display confirmation. Check notification settings and Do Not Disturb.',
      'notify.testSent': 'Notification display confirmed. Banner visibility depends on system settings.',
      'notify.testDenied': 'Blocked: notification permission is denied.',
      'notify.testUnsupported': 'System notifications are unavailable in this environment.',
      'notify.testError': 'Failed to show notification',
      'position.reset': 'Reset position',
      'section.title': 'Desk Pet',
    }

    var ZH = {
      'meta.title': '大肥鱼桌宠',
      'meta.description':
        '贴在输入框顶边的轻量像素桌宠，实时联动当前会话的工作状态与上下文占用率。',
      'passThrough.label': '鼠标穿透',
      'passThrough.hint': '开启后鼠标经过时宠物会隐藏；按住 Ctrl 可显示、点击和拖动。关闭后无需 Ctrl 即可操作。',
      'skin.label': '宠物形象',
      'skin.whale': '像素大肥鱼',
      'skin.slime': '凝胶史莱姆（经典）',
      'skin.refresh': '刷新',
      'skin.active': '使用中',
      'skin.builtin': '内置', 'skin.installed': '已安装', 'skin.noPreview': '暂无预览',
      'skin.download': '下载并启用',
      'skin.update': '更新',
      'skin.store': '皮肤商店', 'skin.import': '本地导入', 'skin.local': '本地',
      'skin.downloadedLabel': '已下载', 'skin.loading': '刷新中…',
      'skin.folder': '选择文件夹', 'skin.zip': '选择 ZIP',
      'skin.image': '导入单张图片',
      'skin.single': '自动生成皮肤，所有动作共用这张图。',
      'skin.pack': '导入多动作皮肤',
      'skin.importHint': '选择直接包含 manifest.json 和图片的文件夹，或包含一套皮肤的 ZIP。导入后在「已安装」里点击启用。',
      'skin.template': '下载示例 ZIP',
      'skin.guide': '如何制作皮肤？查看文件要求和动作名称',
      'skin.steps': '解压示例，按原文件名替换图片。在 manifest.json 中修改显示名 name 和唯一标识 id（1–48 位小写字母或数字，可在首位后使用 - 和 _）。建议用同尺寸的透明方图。',
      'skin.required': '必填 9 项 · 多个动作可共用一张图',
      'skin.baseNames': '悠闲|饱饱|焦虑|过载|思考|轻松输出|高压输出|等确认|拎起',
      'skin.optional': '选填 7 项 · 在 poses 中按下方示例添加',
      'skin.extraNames': '打盹|查阅|执行|整理记忆|完成|出错|摸头',
      'skin.limits': 'PNG、WebP 或 GIF，每张 ≤ 4 MiB，整套 ≤ 32 MiB。文件复制到 DSH 主机，已有 ID 不会被覆盖。',
      'skin.missing': '清单缺少动作或 body 图片路径',
      'skin.missingImage': '找不到图片，请核对文件名和路径',
      'skin.badId': '请修改清单中的 id，使用有效且未占用的标识',
      'skin.badManifest': '请检查 manifest.json 的格式和位置，每套只能有一个清单（≤ 64 KiB）',
      'skin.badImage': '请检查图片格式、路径和大小（每张 ≤ 4 MiB）',
      'skin.importing': '导入中…', 'skin.imported': '导入成功，点击新皮肤即可使用。',
      'skin.cached': '刷新失败，正在显示上次可用的目录。',
      'skin.downloading': '下载中…',
      'skin.downloaded': '皮肤已下载并可用。',
      'skin.remove': '删除',
      'skin.removed': '皮肤已删除。',
      'skin.error': '操作失败',
      'skin.offline': '皮肤商店暂不可用；内置皮肤仍可正常使用。',
      'size.label': '尺寸',
      'thresholds.label': '状态切换阈值',
      'thresholds.full': '饱饱',
      'thresholds.anxious': '焦虑',
      'thresholds.critical': '过载',
      'thresholds.reset': '恢复默认',
      'thresholds.summary':
        '悠闲 0–{calmMax}% · 饱饱 {full}–{fullMax}% · 焦虑 {anxious}–{anxiousMax}% · 过载 {critical}–100%',
      'snapToSurface.label': '贴合输入框',
      'snapToSurface.hint': '让宠物站在输入框卡片顶边，并随输入框变高变矮自动上移或下移。关闭后可自由摆放。',
      'notify.label': '对话完成通知',
      'notify.hint': '会话回合结束时弹出系统通知，展示标题与任务结论；点击通知可唤起 DSH 并跳转到对应对话。',
      'notify.whenFocused': '窗口在前台聚焦时也提醒',
      'notify.test': '测试通知',
      'notify.defaultTitle': '大肥鱼桌宠',
      'notify.doneBody': '对话已完成。',
      'notify.errorBody': '回合因错误结束。',
      'notify.truncatedBody': '输出已达到长度上限。',
      'notify.testTitle': '大肥鱼桌宠 · 通知测试',
      'notify.testBody': '系统通知工作正常，点击即可唤起 DSH 窗口。',
      'notify.pending': '等待系统确认…',
      'notify.permission': '请点击「测试通知」授予通知权限。',
      'notify.offline': '通知接口不可用，已改用会话状态提醒。重载 DSH 主机可恢复通知接口。',
      'notify.timeout': '未收到显示回执，请检查系统通知设置和免打扰。',
      'notify.testSent': '已收到通知显示回执，横幅是否弹出取决于系统设置。',
      'notify.testDenied': '通知权限已被拒绝，请在浏览器/系统设置中允许通知。',
      'notify.testUnsupported': '当前环境不支持系统通知。',
      'notify.testError': '发送失败',
      'position.reset': '重置位置',
      'section.title': '大肥鱼桌宠',
    }

    function interpolate(text, values) {
      if (!values) return text
      return text.replace(/\{(\w+)\}/g, function (match, name) {
        return values[name] === undefined ? match : String(values[name])
      })
    }

    function detectFallbackLang(localeService) {
      try {
        if (localeService && typeof localeService.getLocale === 'function') {
          var snap = localeService.getLocale()
          var tag = typeof snap === 'string' ? snap : snap && (snap.locale || snap.tag || snap.language)
          if (typeof tag === 'string' && tag.length) return tag.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'
        }
      } catch (error) {
        /* Fall through to DOM/navigator language detection. */
      }
      try {
        var docLang = window.document && window.document.documentElement && window.document.documentElement.lang
        if (typeof docLang === 'string' && docLang.length) {
          return docLang.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'
        }
      } catch (error) {
        /* Ignore. */
      }
      try {
        var navLang = window.navigator && window.navigator.language
        if (typeof navLang === 'string' && navLang.length) {
          return navLang.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'
        }
      } catch (error) {
        /* Ignore. */
      }
      return 'en'
    }

    function makeTranslator(ctx) {
      var localeService = null
      var boundTranslate = null
      var localeListeners = []

      function notifyLocale() {
        var list = localeListeners.slice()
        for (var i = 0; i < list.length; i++) list[i]()
      }

      function attachLocale(locale) {
        if (!locale || locale === localeService) return null
        localeService = locale
        var cleanups = []
        try {
          if (typeof locale.register === 'function') {
            var d1 = locale.register(NS, 'en', EN)
            var d2 = locale.register(NS, 'zh', ZH)
            if (typeof d1 === 'function') cleanups.push(d1)
            if (typeof d2 === 'function') cleanups.push(d2)
          }
          if (typeof locale.bind === 'function') {
            boundTranslate = locale.bind(NS)
          }
          if (typeof locale.subscribe === 'function') {
            var unsub = locale.subscribe(notifyLocale)
            if (typeof unsub === 'function') cleanups.push(unsub)
          }
        } catch (error) {
          boundTranslate = null
        }
        notifyLocale()
        return function () {
          for (var i = 0; i < cleanups.length; i++) {
            try {
              cleanups[i]()
            } catch (error) {
              /* Already disposed. */
            }
          }
          if (localeService === locale) {
            localeService = null
            boundTranslate = null
          }
        }
      }

      // Do NOT read `ctx.locale` directly when `locale` is not in the plugin's
      // required `inject` list: Cordis's ReflectService proxy throws
      // `cannot get property "locale" without inject` and aborts `apply(ctx)`.
      if (typeof ctx.inject === 'function') {
        try {
          ctx.inject(['locale'], function (scope) {
            if (!scope || !scope.locale) return
            if (typeof scope.effect === 'function') {
              scope.effect(function () {
                return attachLocale(scope.locale)
              }, 'pet: locale')
              return
            }
            return attachLocale(scope.locale)
          })
        } catch (error) {
          /* Optional locale injection. */
        }
      } else {
        try {
          var immediate = ctx.locale || (typeof ctx.get === 'function' ? ctx.get('locale') : null)
          if (immediate) attachLocale(immediate)
        } catch (error) {
          /* Ignore unavailable locale service. */
        }
      }

      function fallback(key, values) {
        var dict = detectFallbackLang(localeService) === 'zh' ? ZH : EN
        return interpolate(dict[key] || EN[key] || key, values)
      }

      function t(key, values) {
        if (boundTranslate) {
          try {
            var out = boundTranslate(key, values)
            if (typeof out === 'string' && out !== key) return out
          } catch (error) {
            /* Fall back to local dictionary. */
          }
        }
        return fallback(key, values)
      }

      function subscribe(listener) {
        localeListeners.push(listener)
        return function () {
          var idx = localeListeners.indexOf(listener)
          if (idx >= 0) localeListeners.splice(idx, 1)
        }
      }

      return { t: t, subscribe: subscribe }
    }

    // ---------------------------------------------------------------------
    // Completion notifications (Host event polling + Web Notification + reveal)
    // ---------------------------------------------------------------------

    var uiWorkspaceApi = null

    function clipSummary(raw, maxLen) {
      if (typeof raw !== 'string' || !raw.trim()) return ''
      // Strip fenced code blocks, tables, and common Markdown punctuation so the
      // toast shows clean conclusion prose rather than syntax noise.
      var lines = raw.replace(/\r\n/g, '\n').split('\n')
      var kept = []
      var inFence = false
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim()
        if (line.indexOf('```') === 0 || line.indexOf('~~~') === 0) {
          inFence = !inFence
          continue
        }
        if (inFence || !line) continue
        if (/^\|[\s:|-]+\|$/.test(line)) continue
        line = line
          .replace(/^#{1,6}\s+/, '')
          .replace(/^[-*+]\s+/, '')
          .replace(/^\d+\.\s+/, '')
          .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .replace(/[`*_~]/g, '')
          .replace(/\|/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
        if (line) kept.push(line)
      }
      var text = kept.join(' ').trim()
      if (!text) return ''
      var limit = maxLen || 110
      return text.length > limit ? text.slice(0, limit - 1).trim() + '…' : text
    }

    function sessionTitleOf(sessionId) {
      if (!sessionId || !sessionApi || !sessionApi.list || typeof sessionApi.list.getSnapshot !== 'function') {
        return ''
      }
      try {
        var snap = sessionApi.list.getSnapshot()
        var row = snap && snap.byId ? snap.byId[sessionId] : null
        var title = row && typeof row.title === 'string' ? row.title.trim() : ''
        return title
      } catch (error) {
        return ''
      }
    }

    function isPageFocusedAndVisible() {
      try {
        var doc = window.document
        if (!doc) return false
        if (doc.hidden === true || doc.visibilityState === 'hidden') return false
        if (typeof doc.hasFocus === 'function') return doc.hasFocus()
        return true
      } catch (error) {
        return false
      }
    }

    function requestNotificationPermission() {
      try {
        var N = window.Notification
        if (!N || typeof N.requestPermission !== 'function') return
        if (N.permission === 'default') {
          Promise.resolve(N.requestPermission()).catch(function () {})
        }
      } catch (error) {
        /* Ignore permission request failures. */
      }
    }

    function focusAndOpenSession(sessionId) {
      if (sessionId && uiWorkspaceApi && typeof uiWorkspaceApi.openSession === 'function') {
        try {
          uiWorkspaceApi.openSession(sessionId)
        } catch (error) {
          /* Best-effort session switch; still bring the window to front. */
        }
      }
      try {
        if (typeof window.focus === 'function') window.focus()
      } catch (error) {
        /* Ignore. */
      }
      try {
        if (typeof window.fetch === 'function') {
          window.fetch(routeBase() + '/reveal', { method: 'POST' }).catch(function () {})
        }
      } catch (error) {
        /* Ignore. */
      }
    }

    // Keep a reference until the OS closes the notification. Construction alone
    // does not mean Chromium has delivered it.
    var liveToasts = new Set()
    function showSystemNotification(title, body, sessionId, onResult) {
      var report = typeof onResult === 'function' ? onResult : function () {}
      try {
        var N = window.Notification
        if (!N) return report('unsupported')
        if (N.permission === 'denied') return report('denied')
        if (N.permission === 'default') {
          if (!onResult || typeof N.requestPermission !== 'function') return report('denied')
          Promise.resolve(N.requestPermission()).then(function (perm) {
            if (perm === 'granted' && N.permission === 'granted') showSystemNotification(title, body, sessionId, report)
            else report('denied')
          }).catch(function () { report('denied') })
          return
        }
        // Each turn gets its own banner. Reusing a session tag allows the OS
        // to silently replace an older notification from the same session.
        var toast = new N(title, { body: body })
        liveToasts.add(toast)
        var timer = null
        function done(code) {
          if (timer !== null) window.clearTimeout(timer)
          timer = null
          report(code)
        }
        toast.onshow = function () { done('ok') }
        toast.onclick = function () {
          liveToasts.delete(toast)
          done('ok')
          try { toast.close() } catch (error) { /* already closed */ }
          focusAndOpenSession(sessionId)
        }
        toast.onclose = function () {
          liveToasts.delete(toast)
          if (timer !== null) done('timeout')
        }
        toast.onerror = function () {
          liveToasts.delete(toast)
          done('onerror')
        }
        if (typeof window.setTimeout === 'function') {
          timer = window.setTimeout(function () {
            timer = null
            liveToasts.delete(toast)
            report('timeout')
          }, 6000)
        }
      } catch (error) {
        report('error:' + String((error && error.message) || error))
      }
    }

    function sendTestNotification(t, setStatus) {
      store.put({ notifyError: null })
      setStatus(t('notify.pending'))
      showSystemNotification(
        t('notify.testTitle'),
        t('notify.testBody'),
        null,
        function (code) {
          if (typeof setStatus !== 'function') return
          if (code === 'ok') setStatus(t('notify.testSent'))
          else if (code === 'denied') setStatus(t('notify.testDenied'))
          else if (code === 'timeout') setStatus(t('notify.timeout'))
          else if (code === 'unsupported') setStatus(t('notify.testUnsupported'))
          else setStatus(t('notify.testError') + ' (' + code + ')')
        }
      )
    }

    // The renderer can reload independently of an older desktop Host. Only
    // follow live running -> idle transitions when /notify is unavailable.
    var notifyFromSession = null
    function observeCompletions(sessions) {
      var list = sessions && sessions.list
      if (!list || typeof list.subscribe !== 'function' || typeof list.getSnapshot !== 'function') return
      var running = new Set()
      function sync() {
        var snap = list.getSnapshot()
        if (!snap || !snap.byId || snap.phase === 'pending') return
        var next = new Set()
        var ids = snap.ids || Object.keys(snap.byId)
        for (var i = 0; i < ids.length; i++) {
          var id = ids[i]
          var row = snap.byId[id]
          if (!row || row.origin === 'subagent' || row.delegationDepth > 0) continue
          if (row.running) next.add(id)
          else if (row.running === false && running.has(id) && notifyFromSession) {
            running.delete(id)
            notifyFromSession(id)
          }
        }
        running = next
      }
      sync()
      return list.subscribe(sync)
    }

    function completedTurn(id) {
      var source = sessionEvents(id)
      var snap = source && typeof source.getSnapshot === 'function' && source.getSnapshot()
      var entries = snap && snap.entries
      var kind = null
      var turn
      var summary = ''
      for (var i = entries ? entries.length - 1 : -1; i >= 0; i--) {
        var ev = entries[i].event || entries[i]
        if (ev.type === 'turn/start' || ev.type === 'user/message') break
        if (ev.type === 'turn/end') {
          if (kind) break
          turn = ev.data && ev.data.turn
          kind = ev.data && ev.data.reason && ev.data.reason.kind
          if (kind !== 'completed' && kind !== 'error' && kind !== 'max-tokens') return null
        }
        if (ev.type === 'assistant/message') {
          var content = ev.data && ev.data.message && ev.data.message.content
          for (var j = Array.isArray(content) ? content.length - 1 : -1; j >= 0; j--) {
            if (content[j].type === 'text' && content[j].text) {
              summary = content[j].text
              break
            }
          }
          if (summary) break
        }
      }
      return kind ? { sessionId: id, turn: turn, kind: kind, summary: summary } : null
    }

    function startNotifyPoller(t) {
      if (typeof window.fetch !== 'function' || typeof window.setInterval !== 'function') {
        return function () {}
      }
      var stopped = false
      var cursor = null
      var fallback = false
      var handledLocally = new Map()
      function connection(offline) {
        fallback = offline
        store.put({ notifyOffline: offline })
      }
      notifyFromSession = function (id) {
        if (stopped || !enabled || !fallback) return
        var event
        try {
          event = completedTurn(id)
        } catch (error) {
          return
        }
        if (!event) return
        // Preserve queued events for other sessions when the Host reconnects.
        handledLocally.set(id, { turn: event.turn, at: Date.now() })
        if (handledLocally.size > 20) handledLocally.delete(handledLocally.keys().next().value)
        handleEvent(event)
      }
      var generation = 0
      var inFlight = false
      var enabled = store.get().settings.notifyOnComplete
      var unsubscribe = store.subscribe(function () {
        var next = store.get().settings.notifyOnComplete
        if (next === enabled) return
        enabled = next
        generation++
        connection(false)
        cursor = null
        handledLocally.clear()
        inFlight = false
        if (enabled) poll()
      })

      function handleEvent(ev) {
        if (!ev || typeof ev !== 'object') return
        var settings = store.get().settings
        if (!settings || settings.notifyOnComplete === false) return
        // Suppress when user is actively looking at the exact same session,
        // unless "also notify while focused" is enabled.
        var sameActiveSession = ev.sessionId && store.get().sessionId === ev.sessionId
        if (!settings.notifyWhenFocused && isPageFocusedAndVisible() && sameActiveSession) {
          return
        }
        var title = sessionTitleOf(ev.sessionId) || t('notify.defaultTitle')
        var summary = clipSummary(ev.summary, 110)
        var fallbackBody =
          ev.kind === 'error'
            ? t('notify.errorBody')
            : ev.kind === 'max-tokens'
              ? t('notify.truncatedBody')
              : t('notify.doneBody')
        if (window.Notification && window.Notification.permission === 'default') {
          store.put({ notifyError: t('notify.permission') })
          return
        }
        showSystemNotification(title, summary || fallbackBody, ev.sessionId || null, function (code) {
          if (stopped) return
          var key = code === 'denied' ? 'testDenied' : code === 'unsupported' ? 'testUnsupported' :
            code === 'timeout' ? 'timeout' : 'testError'
          store.put({ notifyError: code === 'ok' ? null : t('notify.' + key) })
        })
      }

      function poll() {
        if (stopped || inFlight) return
        var settings = store.get().settings
        if (!settings || settings.notifyOnComplete === false) return
        inFlight = true
        var requestGeneration = generation
        var url = routeBase() + '/notify' + (cursor === null ? '' : '?since=' + encodeURIComponent(String(cursor)))
        var options = { headers: { accept: 'application/json' }, cache: 'no-store' }
        if (window.AbortSignal && window.AbortSignal.timeout) options.signal = window.AbortSignal.timeout(6000)
        window
          .fetch(url, options)
          .then(function (resp) {
            if (!resp.ok) return null
            return resp.json()
          })
          .then(function (data) {
            if (stopped || requestGeneration !== generation) return
            if (!data || data.ready === false || !Number.isFinite(data.seq) || !Array.isArray(data.events)) return connection(true)
            connection(false)
            var firstSync = cursor === null
            cursor = data.seq
            // First poll establishes the cursor without replaying historical turns.
            if (firstSync) return
            for (var i = 0; i < data.events.length; i++) {
              var ev = data.events[i]
              var local = ev && handledLocally.get(ev.sessionId)
              if (local && (local.turn != null && ev.turn != null
                ? local.turn === ev.turn
                : Math.abs((ev.at || Date.now()) - local.at) < 5000)) {
                handledLocally.delete(ev.sessionId)
                continue
              }
              handleEvent(ev)
            }
          })
          .catch(function () {
            if (!stopped && requestGeneration === generation) connection(true)
          })
          .then(function () {
            if (requestGeneration === generation) inFlight = false
          })
      }

      poll()
      var timerId = window.setInterval(poll, 1500)
      return function () {
        stopped = true
        notifyFromSession = null
        liveToasts.clear()
        unsubscribe()
        if (typeof window.clearInterval === 'function') window.clearInterval(timerId)
      }
    }

    // ---------------------------------------------------------------------
    // Plugin
    // ---------------------------------------------------------------------

    return {
      inject: ['slots'],
      apply(ctx) {
        var i18n = makeTranslator(ctx)
        var t = i18n.t

        // Every registration is an effect on this plugin's context, so
        // unloading the plugin removes the pet, its probe and the settings page
        // together. The fallback keeps the module usable where `ctx.effect` is
        // unavailable.
        function own(label, run) {
          if (typeof ctx.effect === 'function') {
            ctx.effect(run, label)
            return
          }
          run()
        }

        // A small read-only handle for diagnosing placement from the page console.
        // It exposes measurements only, never page content, and is removed on
        // unload.
        own('pet: diagnostics', function () {
          var handle = {
            anchorTrace: function () {
              return lastAnchorTrace.slice()
            },
            anchor: function () {
              var snapshot = store.get()
              return snapshot.anchor ? Object.assign({}, snapshot.anchor) : null
            },
            position: function () {
              var node = lastPetNode
              if (!node) return null
              var rect = rectOf(node)
              return rect ? { top: Math.round(rect.top), left: Math.round(rect.left), w: Math.round(rect.width), h: Math.round(rect.height) } : null
            },
            settings: function () {
              return Object.assign({}, store.get().settings)
            },
          }
          try {
            window.__DSH_DESK_PET__ = handle
          } catch (error) {
            /* Diagnostics are optional. */
          }
          return function () {
            try {
              if (window.__DSH_DESK_PET__ === handle) delete window.__DSH_DESK_PET__
            } catch (error) {
              /* Ignore non-configurable globals. */
            }
          }
        })

        own('pet: overlay', function () {
          return ctx.slots.inject('shell.overlay', function () {
            return ctx.slots.register(
              { name: 'shell.overlay', id: 'pet', order: 120 },
              PetLayer
            )
          })
        })

        own('pet: session probe', function () {
          return ctx.slots.inject('conversation.composer.dock', function () {
            return ctx.slots.register(
              { name: 'conversation.composer.dock', id: 'pet.session-probe' },
              SelectedSessionProbe
            )
          })
        })

        var Settings = makeSettingsSection(t, i18n.subscribe)
        own('pet: settings', function () {
          return ctx.slots.inject('settings.section', function () {
            return ctx.slots.register(
              {
                name: 'settings.section',
                id: 'pet',
                order: 60,
                label: function () {
                  return t('section.title')
                },
              },
              Settings
            )
          })
        })

        own('pet: notify', function () {
          return startNotifyPoller(t)
        })

        // Fetch the skin list once, so a downloaded skin is already known before
        // the settings panel is opened.
        try {
          loadSkins()
        } catch (error) {
          /* The built-in skins remain available. */
        }

        if (typeof ctx.inject === 'function') {
          ctx.inject(['sessions'], function (scope) {
            if (scope && scope.sessions) {
              sessionApi = scope.sessions
              sessionsBecameAvailable()
            }
            var stopObserving = observeCompletions(sessionApi)
            return function () {
              if (typeof stopObserving === 'function') stopObserving()
              sessionApi = null
              activeProbe = null
              store.put({ pressure: null, level: 'calm', sessionId: null })
            }
          })
          ctx.inject(['uiWorkspace'], function (scope) {
            if (scope && scope.uiWorkspace) {
              uiWorkspaceApi = scope.uiWorkspace
            }
            return function () {
              uiWorkspaceApi = null
            }
          })
        }
      },
    }
  },
})
