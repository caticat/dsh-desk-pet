import {voiceProfile} from './voice-profile.js'
import { normalizeModeLabels, poseKeys, petEffects, normalizeMotion, speechEvents } from '../../actions.js'
import { React } from './runtime.js'

var STORAGE_KEY = 'dsh-desk-pet.settings'

export var SIZE_MIN = 32
export var SIZE_MAX = 512
// Skins are data-driven: the built-in whale and slime plus any skin the
// Host route reports from `~/.dsh/desk-pet-skins`. Only the shape of an id
// is constrained here so an unknown id never breaks rendering.
var SKIN_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/
export var DEFAULT_SKIN = 'whale'
export var DEFAULT_THRESHOLDS = { full: 15, anxious: 60, critical: 85 }

export function normalizeSkin(value) {
  return typeof value === 'string' && SKIN_ID_RE.test(value) ? value : DEFAULT_SKIN
}

function profileId(id){
  return id==='deepseek-live2d' || id==='deepseek-3d' ? 'deepseek' : normalizeSkin(id)
}

export function normalizeThresholds(raw) {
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

export function clampSize(value) {
  return Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(value)))
}

export const behaviorDefaults = {
  basicMode: false,
  autonomous: true,
  nap: true,
  pointerReaction: true,
  animations: true,
  chatter: false,
}

export function limitLines(text) {
  return text.replace(/\r\n?/g, '\n').split('\n', 5)
    .map(line => line.replace(/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}]/gu, '').slice(0, 32).replace(/[\uD800-\uDBFF]$/, ''))
    .join('\n')
}

// An explicit selection is a literal drawing, never another event or binding.
export function localPose(settings, skin, event) {
  if (!skin || (settings.defaultActions[skin.id] === true)) return null
  const pose = settings.poseOverrides[skin.id]?.[event]
  return pose && (skin.kind === 'slime' || skin.poses?.[pose]?.body) ? pose : null
}

export function pausedByFocus(settings,key) {
  return (settings.focusMode || !!store.get().pauseUntil) && ['autonomous','chatter','pointerReaction'].includes(key)
}

export function behavior(settings, key) {
  return !settings.basicMode && !pausedByFocus(settings,key) && settings[key]
}

export function readSettings(backup) {
  var next = {
    ...behaviorDefaults,
    schema:2, motionStyle:"gentle", decorations:true, physicsMotion:true, focusMode:false, routines:true, dayCycle:false, quickMenu:true, companionStats:false, updateAlerts:false,
    passThrough: false,
    modeLabels: {}, voices: {},
    lines: {},
    personalities: {},
    defaultActions: {},
    poseOverrides: {}, effectOverrides:{}, movement:{},
    favorites: [],
    contributor: '',
    snapToSurface: true,
    notifyOnComplete: true,
    notifyWhenFocused: false,
    focusNotifyConfigured: true,
    skin: 'deepseek',
    appearances: {deepseek:'deepseek-live2d'},
    rigQuality: 'balanced',
    recordedOnly:false,
    size: 128,
    thresholds: normalizeThresholds(null),
    x: null,
    y: null,
  }
  try {
    var raw = backup || window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return next
    var parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return next
    for(const [id,profile] of Object.entries(parsed.voices||{})){
      if(/^[a-z0-9][a-z0-9_-]{0,47}$/.test(id))next.voices[id]=voiceProfile(profile)
    }
    for(const [id,raw] of Object.entries(parsed.modeLabels||{})){
      const labels=normalizeModeLabels(raw)
      if(SKIN_ID_RE.test(id)&&Object.keys(labels).length)next.modeLabels[id]=labels
    }
    const look=parsed.appearances?.deepseek
    if(['deepseek','deepseek-live2d','deepseek-3d'].includes(look))next.appearances.deepseek=look
    next.recordedOnly=parsed.recordedOnly===true
    if (['eco','balanced','high'].includes(parsed.rigQuality)) next.rigQuality=parsed.rigQuality
    if (!backup && parsed.companionStats===true) next.companionStats=true
    if (parsed.motionStyle === 'lively') next.motionStyle = 'lively'
    for (const key of ['decorations','physicsMotion','focusMode','routines','dayCycle','quickMenu','updateAlerts']) if(typeof parsed[key]==='boolean')next[key]=parsed[key]
    if (Array.isArray(parsed.favorites)) next.favorites = parsed.favorites.filter(id => typeof id === 'string' && SKIN_ID_RE.test(id))
    if (typeof parsed.contributor === 'string' && /^[a-z0-9-]{1,39}$/i.test(parsed.contributor)) next.contributor = parsed.contributor
    for (const [id,value] of Object.entries(parsed.defaultActions || {})) {
      if (SKIN_ID_RE.test(id) && value === true) next.defaultActions[id] = true
    }
    for (const [id, map] of Object.entries(parsed.effectOverrides || {})) {
      if (!SKIN_ID_RE.test(id)) continue
      const keys=poseKeys.filter(key=>petEffects.includes(map?.[key]))
      if(keys.length)next.effectOverrides[id]=Object.fromEntries(keys.map(key=>[key,map[key]]))
    }
    for (const [id,value] of Object.entries(parsed.movement || {})) {
      if(!SKIN_ID_RE.test(id)) continue
      const {seat,sway}=normalizeMotion({seat:value?.seat,sway:value?.sway})
      if(seat!=null || sway!=null)next.movement[id]={seat,sway}
    }
    for (const [id, map] of Object.entries(parsed.poseOverrides || {})) {
      if (!SKIN_ID_RE.test(id)) continue
      const valid = poseKeys.filter(key => poseKeys.includes(map?.[key]))
      if (valid.length) next.poseOverrides[id] = Object.fromEntries(valid.map(key => [key, map[key]]))
    }
    for (const [id, value] of Object.entries(parsed.personalities || {})) {
      if (SKIN_ID_RE.test(id) && ['playful', 'focused', 'quiet'].includes(value)) next.personalities[id] = value
    }
    if (parsed.lines && typeof parsed.lines === 'object') {
      for (const [key, text] of Object.entries(parsed.lines)) {
        if (/^[a-z0-9][a-z0-9_-]{0,47}:(en|zh):[a-z-]+$/.test(key) && speechEvents.includes(key.split(':')[2]) && typeof text === 'string' && text.trim()) {
          next.lines[key] = limitLines(text)
        }
      }
    }
    // Older versions grouped pointer reactions with idle activities.
    if (parsed.autonomous === false) next.pointerReaction = false
    for (const key of Object.keys(behaviorDefaults)) {
      if (typeof parsed[key] === 'boolean') next[key] = parsed[key]
    }
    if (typeof parsed.passThrough === 'boolean') next.passThrough = parsed.passThrough
    if (typeof parsed.snapToSurface === 'boolean') next.snapToSurface = parsed.snapToSurface
    if (typeof parsed.notifyOnComplete === 'boolean') next.notifyOnComplete = parsed.notifyOnComplete
    if (parsed.focusNotifyConfigured===true && typeof parsed.notifyWhenFocused === 'boolean') next.notifyWhenFocused = parsed.notifyWhenFocused
    if (typeof parsed.skin === 'string') next.skin = profileId(parsed.skin)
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
    if (!backup && next.snapToSurface && !parsed.surfaceMigration) {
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

// DSH owns the work session. The pet's temporary conversation is scoped
// to both the selected skin and the active work session (including a blank tab).
function speechScope(state) {
  return JSON.stringify([state.settings.skin, state.sessionId])
}

export var store = (function () {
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
  state.speechScope = speechScope(state)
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
      if(state.stage && (patch.sessionId!==undefined && patch.sessionId!==state.stage.id ||
          patch.settings && patch.settings.skin!==state.stage.skin || patch.desktopId || patch.hide))patch={...patch,stage:null}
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
      if (next.settings.skin !== state.settings.skin || next.sessionId !== state.sessionId) {
        next.speechScope = speechScope(next)
        next.speechTest = next.reaction = next.impulse = next.toolCue = null
      }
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

// A stale window saving unrelated preferences must not roll back voice bindings.
export function savedVoices(){
  const saved=JSON.parse(window.localStorage.getItem(STORAGE_KEY)||'{}')
  const voices=saved.voices??{}
  if(!voices||Array.isArray(voices)||typeof voices!=='object')throw Error('voices')
  for(const [id,profile] of Object.entries(voices)){
    if(!/^[a-z0-9][a-z0-9_-]{0,47}$/.test(id)||!profile||typeof profile!=='object')throw Error('voices')
  }
  return voices
}

export function writeSettings(patch) {
  var current = store.get()
  var settings = Object.assign({}, current.settings, patch)
  if(patch.skin)settings.skin=profileId(patch.skin)
  let persisted=true
  if (patch && patch.thresholds !== undefined) {
    settings.thresholds = normalizeThresholds(patch.thresholds)
  }
  try {
    if(!patch.voices && !current.unsaved){
      const saved=savedVoices()
      if(JSON.stringify(saved)!==JSON.stringify(settings.voices))settings.voices=saved
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.assign({}, settings, { surfaceMigration: true })))
  } catch (error) {
    persisted=false
    /* Storage is best effort; the in-memory value still applies. */
  }
  var nextPatch = { settings, unsaved: !persisted }
  if (!behavior(settings, 'chatter')) nextPatch.speechTest = null
  if (patch && patch.thresholds !== undefined) {
    nextPatch.level = levelOf(current.pressure, settings.thresholds)
  }
  store.put(nextPatch)
  return persisted
}

// Panels opt in to the fields they display. Streaming pressure and anchor
// changes should not rebuild the store, chat settings and pose editor.
export function useSnapshot(keys) {
  var pair = React.useState(store.get())
  var setSnapshot = pair[1]
  React.useEffect(function () {
    let previous=pair[0]
    const update = () => {
      const next=store.get()
      if(keys && !keys.some(key=>previous[key]!==next[key]))return
      previous=next
      setSnapshot(next)
    }
    const unsubscribe = store.subscribe(update)
    // The overlay can change the active skin before this effect subscribes.
    if (pair[0] !== store.get()) update()
    return unsubscribe
  }, [])
  return pair[0]
}

// ---------------------------------------------------------------------
// Context pressure of the selected Session
// ---------------------------------------------------------------------

export function levelOf(percent, thresholds) {
  if (percent === null || percent === undefined) return 'calm'
  var t = thresholds || (store.get().settings && store.get().settings.thresholds) || DEFAULT_THRESHOLDS
  if (percent >= t.critical) return 'critical'
  if (percent >= t.anxious) return 'anxious'
  if (percent >= t.full) return 'full'
  return 'calm'
}

export function movement(skin) {
  const local=store.get().settings.movement[skin?.id]
  return {seat:local?.seat ?? skin?.motion?.seat ?? 76,sway:local?.sway ?? skin?.motion?.sway ?? 1}
}
export function motionStyle(skin) {
  const {seat,sway}=movement(skin)
  return {'--pet-seat':seat+'%','--pet-sway':String(sway),'--pet-tempo':skin?.motion?.tempo||1}
}
