// Headless smoke test for client.js.
//
// Loads the Client module with a small React stand-in and a controllable DOM
// shim, then drives the behaviour the plugin promises: mouse-through hover
// collapse, Ctrl reveal, drag, persistence, the occupancy → level mapping and
// the settings surface.
//
// Run: node smoke.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = fs.readFileSync(path.join(here, 'client.js'), 'utf8')

let failures = 0
function check(name, condition, detail) {
  if (condition) {
    console.log('  ok   ' + name)
  } else {
    failures++
    console.log('  FAIL ' + name + (detail === undefined ? '' : ' — ' + detail))
  }
}

// ---------------------------------------------------------------------------
// React stand-in. Hooks read the runtime of the component currently rendering,
// so several components can be driven independently. One cursor indexes every
// hook call, keeping state, effects and refs aligned with the call order.
// ---------------------------------------------------------------------------

var activeRuntime = null

function createRuntime() {
  return {
    slots: [],
    cursor: 0,
    pending: [],
    dirty: false,
  }
}

function makeReact() {
  function createElement(type, props, ...children) {
    return { type: type, props: props || {}, children: children }
  }

  function useState(initial) {
    const runtime = activeRuntime
    const at = runtime.cursor++
    ensureSlot(runtime, at, { kind: 'state', value: typeof initial === 'function' ? initial() : initial })
    const holder = runtime.slots[at]
    if (!holder.set) {
      holder.set = (next) => {
        const value = typeof next === 'function' ? next(holder.value) : next
        if (Object.is(value, holder.value)) return
        holder.value = value
        runtime.dirty = true
      }
    }
    return [holder.value, holder.set]
  }

  function useEffect(effect, deps) {
    const runtime = activeRuntime
    const at = runtime.cursor++
    ensureSlot(runtime, at, { kind: 'effect', deps: undefined, effect: effect, cleanup: undefined })
    const slot = runtime.slots[at]
    const same =
      slot.primed === true &&
      Array.isArray(deps) &&
      Array.isArray(slot.deps) &&
      deps.length === slot.deps.length &&
      deps.every((value, index) => Object.is(value, slot.deps[index]))
    if (same) return
    slot.deps = deps
    slot.effect = effect
    slot.primed = true
    runtime.pending.push(at)
  }

  function useRef(initial) {
    const runtime = activeRuntime
    const at = runtime.cursor++
    ensureSlot(runtime, at, { kind: 'ref', current: initial })
    return runtime.slots[at]
  }

  return { createElement: createElement, useState: useState, useEffect: useEffect, useRef: useRef }
}

function ensureSlot(runtime, at, initial) {
  if (!runtime.slots[at]) runtime.slots[at] = initial
}

// Renders until state stops changing and effects stop scheduling work.
function renderComponent(component, props) {
  const runtime = component.__runtime
  const previous = activeRuntime
  activeRuntime = runtime
  let tree = null
  try {
    for (let pass = 0; pass < 12; pass++) {
      runtime.cursor = 0
      runtime.dirty = false
      tree = component(props || {})
      if (!runtime.pending.length && !runtime.dirty) break
      const pending = runtime.pending.slice()
      runtime.pending.length = 0
      for (const at of pending) {
        const slot = runtime.slots[at]
        if (!slot || slot.kind !== 'effect') continue
        if (typeof slot.cleanup === 'function') slot.cleanup()
        slot.cleanup = slot.effect()
      }
    }
  } finally {
    activeRuntime = previous
  }
  return tree
}

// ---------------------------------------------------------------------------
// Window / document shim with controllable events.
// ---------------------------------------------------------------------------

function makeEnv() {
  const listeners = new Map()
  const storage = new Map()
  const frames = []

  function key(target, type) {
    return target + ':' + type
  }

  const env = {
    storage: storage,
    frames: frames,
    width: 1200,
    height: 800,
    addListener(target, type, fn) {
      const id = key(target, type)
      if (!listeners.has(id)) listeners.set(id, [])
      listeners.get(id).push(fn)
    },
    removeListener(target, type, fn) {
      const list = listeners.get(key(target, type))
      if (!list) return
      const at = list.indexOf(fn)
      if (at >= 0) list.splice(at, 1)
    },
    listenerCount(target, type) {
      return (listeners.get(key(target, type)) || []).length
    },
    fire(target, type, event) {
      for (const fn of (listeners.get(key(target, type)) || []).slice()) fn(event || {})
    },
    flushFrames() {
      while (frames.length) frames.shift()()
    },
  }

  env.window = {
    localStorage: {
      getItem: (name) => (storage.has(name) ? storage.get(name) : null),
      setItem: (name, value) => storage.set(name, String(value)),
      removeItem: (name) => storage.delete(name),
    },
    get innerWidth() {
      return env.width
    },
    get innerHeight() {
      return env.height
    },
    addEventListener: (type, fn) => env.addListener('window', type, fn),
    removeEventListener: (type, fn) => env.removeListener('window', type, fn),
    requestAnimationFrame: (fn) => {
      frames.push(fn)
      return frames.length
    },
    cancelAnimationFrame: () => {},
  }

  env.document = {
    addEventListener: (type, fn) => env.addListener('document', type, fn),
    removeEventListener: (type, fn) => env.removeListener('document', type, fn),
    visibilityState: 'visible',
  }

  env.window.__ModuleLoader__ = {
    load(definition) {
      env.moduleId = definition.id
      env.plugin = definition.factory((name) => {
        if (name === 'react') return env.React
        throw new Error('unexpected require: ' + name)
      })
    },
  }

  return env
}

// Loads the module against fresh globals and returns its plugin object.
function loadPlugin(env, stored) {
  if (stored) env.storage.set('dsh-slime-pet.settings', JSON.stringify(stored))
  globalThis.window = env.window
  globalThis.document = env.document
  const sandbox = { window: env.window, document: env.document }
  new Function('window', 'document', 'globalThis', source).call(sandbox, env.window, env.document, globalThis)
  return env.plugin
}

// Applies the plugin to a fake Context and returns what it registered.
function applyPlugin(plugin, env, sessions) {
  const result = { registrations: [], slots: [], effects: [], injections: [] }
  const context = {
    get: () => undefined,
    effect(run, label) {
      result.effects.push(label)
      return run()
    },
    slots: {
      inject(slot, callback) {
        result.slots.push(slot)
        return callback()
      },
      register(options, component) {
        result.registrations.push({
          slot: options.name,
          id: options.id,
          order: options.order,
          label: options.label,
          component: component,
        })
        return () => {}
      },
    },
    inject(deps, callback) {
      result.injections.push(deps)
      return callback({ sessions: sessions })
    },
  }
  plugin.apply(context)
  return result
}

// Instruments a component with its own hook runtime.
function prepare(component) {
  const prepared = (props) => component(props)
  prepared.__runtime = createRuntime()
  prepared.render = (props) => renderComponent(prepared, props)
  return prepared
}

// ---------------------------------------------------------------------------
// Session fixture exposing the projection face the probe binds to.
// ---------------------------------------------------------------------------

function makeSessions() {
  const faces = new Map()
  const summary = { byId: {}, projectionsBySession: {} }
  const subscribers = []

  return {
    summary: summary,
    list: {
      getSnapshot: () => summary,
      subscribe: (fn) => {
        subscribers.push(fn)
        return () => {
          const at = subscribers.indexOf(fn)
          if (at >= 0) subscribers.splice(at, 1)
        }
      },
    },
    binding(id) {
      const face = faces.get(id)
      if (!face) return undefined
      return {
        sessionId: id,
        session: {
          projections: {
            faceOf: (name) =>
              name === 'contextPressure' ? face : { getSnapshot: () => undefined, subscribe: () => () => {} },
          },
        },
      }
    },
    rank(id, origin) {
      if (!summary.byId[id]) summary.byId[id] = { id: id, origin: origin }
    },
    publish(id, pressureTokens, contextWindow) {
      let face = faces.get(id)
      if (!face) {
        const watchers = []
        let value = null
        face = {
          getSnapshot: () => value,
          subscribe: (fn) => {
            watchers.push(fn)
            return () => {
              const at = watchers.indexOf(fn)
              if (at >= 0) watchers.splice(at, 1)
            }
          },
          push(next) {
            value = next
            for (const fn of watchers.slice()) fn()
          },
        }
        faces.set(id, face)
      }
      face.push({ pressureTokens: pressureTokens, contextWindow: contextWindow })
      return face
    },
  }
}

// ---------------------------------------------------------------------------
// Tree helpers
// ---------------------------------------------------------------------------

function findAll(node, predicate, out) {
  const found = out || []
  if (!node || typeof node !== 'object') return found
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, predicate, found)
    return found
  }
  if (predicate(node)) found.push(node)
  for (const child of node.children || []) findAll(child, predicate, found)
  return found
}

function petOf(tree) {
  return findAll(tree, (node) => node.props && node.props['data-slime-pet'])[0]
}

function styleOf(node) {
  return (node && node.props && node.props.style) || {}
}

function artOf(tree) {
  return findAll(tree, (node) => node.props && node.props.className === 'dsh-slime-pet__art')[0]
}

// ---------------------------------------------------------------------------

console.log('module loading')
const env = makeEnv()
env.React = makeReact()
const plugin = loadPlugin(env)

check('registers under its package name', env.moduleId === 'dsh-slime-pet', env.moduleId)
check('declares slots injection', Array.isArray(plugin.inject) && plugin.inject.indexOf('slots') >= 0)

const sessions = makeSessions()
const applied = applyPlugin(plugin, env, sessions)

check('injects three slots', applied.slots.length === 3, applied.slots.join(','))
check('shell.overlay occupant', applied.registrations.some((r) => r.slot === 'shell.overlay' && r.id === 'slime-pet'))
check('session probe occupant', applied.registrations.some((r) => r.slot === 'conversation.composer.dock' && r.id === 'slime-pet.session-probe'))
check('settings occupant', applied.registrations.some((r) => r.slot === 'settings.section' && r.id === 'slime-pet'))
check('registrations are owned effects', applied.effects.length === 3, applied.effects.join(' | '))
check('sessions is an optional injection', applied.injections.length === 1 && applied.injections[0][0] === 'sessions')

const Pet = prepare(applied.registrations.find((r) => r.id === 'slime-pet').component)
const Probe = prepare(applied.registrations.find((r) => r.id === 'slime-pet.session-probe').component)
const Settings = prepare(applied.registrations.find((r) => r.id === 'slime-pet' && r.slot === 'settings.section').component)

console.log('')
console.log('overlay and pointer modes')

let tree = Pet.render({})
let pet = petOf(tree)
check('pet renders', !!pet)
check('overlay wrapper is click-through', styleOf(tree).pointerEvents === 'none', styleOf(tree).pointerEvents)
check('pet starts click-through', styleOf(pet).pointerEvents === 'none', styleOf(pet).pointerEvents)

// Measure against a fixed rectangle so hover has something to test.
const rect = { left: 1000, top: 600, right: 1056, bottom: 656, width: 56, height: 56 }
const element = {
  getBoundingClientRect: () => rect,
  setPointerCapture() {},
  releasePointerCapture() {},
}
pet.props.ref.current = element

function moveTo(x, y) {
  env.fire('window', 'pointermove', { clientX: x, clientY: y })
  env.flushFrames()
}

// A pointer far from the pet must not affect it.
moveTo(200, 200)
tree = Pet.render({})
check('pointer far away leaves the pet solid', parseFloat(styleOf(artOf(tree)).width) === 56, styleOf(artOf(tree)).width)

// Pointer onto the pet: it stays click-through and collapses.
moveTo(1020, 620)
tree = Pet.render({})
pet = petOf(tree)
check('hover keeps the pet click-through', styleOf(pet).pointerEvents === 'none', styleOf(pet).pointerEvents)
check('hover collapses the art', parseFloat(styleOf(artOf(tree)).width) < 56, styleOf(artOf(tree)).width)

// Ctrl while hovering reveals it and lets it take the pointer.
env.fire('window', 'keydown', { key: 'Control', ctrlKey: true })
tree = Pet.render({})
pet = petOf(tree)
check('Ctrl reveals the pet', parseFloat(styleOf(artOf(tree)).width) === 56, styleOf(artOf(tree)).width)
check('Ctrl makes the pet clickable', styleOf(pet).pointerEvents === 'auto', styleOf(pet).pointerEvents)

// Drag it. The pet starts at (1120, 576) for a 1200x800 viewport and size 56,
// so grabbing at (1020, 620) holds an offset of (-100, +44).
pet.props.onPointerDown({
  button: 0,
  pointerId: 7,
  clientX: 1020,
  clientY: 620,
  currentTarget: element,
  preventDefault() {},
  stopPropagation() {},
})
pet.props.onPointerMove({ pointerId: 7, clientX: 700, clientY: 480 })
tree = Pet.render({})
pet = petOf(tree)
const movedTransform = styleOf(pet).transform
check('drag follows the pointer offset', movedTransform.indexOf('translate3d(800px,436px') === 0, movedTransform)

pet.props.onPointerUp({ pointerId: 7, currentTarget: element })
env.fire('window', 'keyup', { key: 'Control' })
tree = Pet.render({})
pet = petOf(tree)
check('releasing returns the pet to click-through', styleOf(pet).pointerEvents === 'none', styleOf(pet).pointerEvents)

const saved = JSON.parse(env.storage.get('dsh-slime-pet.settings') || '{}')
check('drag position persisted', saved.x === 800 && saved.y === 436, JSON.stringify(saved))

// A lost key-up must not strand the pet as clickable: the pet is click-through
// anyway here, but focus loss must also clear the Ctrl latch, so pressing Ctrl
// again after a blur has to re-arm rather than stay on.
env.fire('window', 'keydown', { key: 'Control', ctrlKey: true })
tree = Pet.render({})
check('Ctrl re-arms after release', styleOf(petOf(tree)).pointerEvents === 'auto', styleOf(petOf(tree)).pointerEvents)
env.fire('window', 'blur', {})
tree = Pet.render({})
check('window blur drops Ctrl', styleOf(petOf(tree)).pointerEvents === 'none', styleOf(petOf(tree)).pointerEvents)

console.log('')
console.log('mouse-through turned off')

const envOff = makeEnv()
envOff.React = makeReact()
const pluginOff = loadPlugin(envOff, { passThrough: false, size: 72, x: null, y: null })
const appliedOff = applyPlugin(pluginOff, envOff, makeSessions())
const PetOff = prepare(appliedOff.registrations.find((r) => r.id === 'slime-pet').component)
let treeOff = PetOff.render({})
let petOff = petOf(treeOff)
check('interactive without Ctrl', styleOf(petOff).pointerEvents === 'auto', styleOf(petOff).pointerEvents)
check('saved size applied', parseFloat(styleOf(artOf(treeOff)).width) === 72, styleOf(artOf(treeOff)).width)

petOff.props.ref.current = element
envOff.fire('window', 'pointermove', { clientX: 1020, clientY: 620 })
envOff.flushFrames()
treeOff = PetOff.render({})
check('hovering does not collapse when mouse-through is off', parseFloat(styleOf(artOf(treeOff)).width) === 72, styleOf(artOf(treeOff)).width)

console.log('')
console.log('occupancy mapping')

// Reuse the first environment: its plugin and probe are still mounted.
function levelFor(pressureTokens, contextWindow) {
  sessions.publish('session-under-test', pressureTokens, contextWindow)
  Probe.render({ sessionId: 'session-under-test' })
  return petOf(Pet.render({})).props['data-slime-pet']
}

check('0% is calm', levelFor(0, 100) === 'calm', levelFor(0, 100))
check('29% is calm', levelFor(29, 100) === 'calm', levelFor(29, 100))
check('30% is full', levelFor(30, 100) === 'full', levelFor(30, 100))
check('59% is full', levelFor(59, 100) === 'full', levelFor(59, 100))
check('60% is anxious', levelFor(60, 100) === 'anxious', levelFor(60, 100))
check('84% is anxious', levelFor(84, 100) === 'anxious', levelFor(84, 100))
check('85% is critical', levelFor(85, 100) === 'critical', levelFor(85, 100))
check('100% is critical', levelFor(100, 100) === 'critical', levelFor(100, 100))

const captionTree = Pet.render({})
const caption = findAll(captionTree, (n) => n.props && n.props.className === 'dsh-slime-pet__caption')[0]
check('caption shows the percentage', !!caption && caption.children.join('') === '100%', caption && caption.children.join(''))

// A Session with no recorded request has no projection value: treat it as 0%.
Probe.render({ sessionId: 'session-without-reading' })
const emptyTree = Pet.render({})
check('missing reading is calm', petOf(emptyTree).props['data-slime-pet'] === 'calm', petOf(emptyTree).props['data-slime-pet'])
const emptyCaption = findAll(emptyTree, (n) => n.props && n.props.className === 'dsh-slime-pet__caption')
check('missing reading shows no percentage', emptyCaption.length === 0, String(emptyCaption.length))

// A context window of 0 would divide by zero; it must read as calm, not NaN%.
sessions.publish('session-zero-window', 500, 0)
Probe.render({ sessionId: 'session-zero-window' })
const zeroTree = Pet.render({})
check('zero context window is calm', petOf(zeroTree).props['data-slime-pet'] === 'calm', petOf(zeroTree).props['data-slime-pet'])

// Switching Sessions must not keep the previous reading.
sessions.publish('session-a', 90, 100)
Probe.render({ sessionId: 'session-a' })
check('session A reads critical', petOf(Pet.render({})).props['data-slime-pet'] === 'critical')
sessions.publish('session-b', 10, 100)
Probe.render({ sessionId: 'session-b' })
check('switching to session B drops to calm', petOf(Pet.render({})).props['data-slime-pet'] === 'calm',
  petOf(Pet.render({})).props['data-slime-pet'])
Probe.render({ sessionId: 'session-c' })
check('a session with no reading is calm, not the previous value', petOf(Pet.render({})).props['data-slime-pet'] === 'calm')

console.log('')
console.log('settings surface')

const settingsTree = Settings.render({})
const slider = findAll(settingsTree, (n) => n.props && n.props.type === 'range')[0]
const toggle = findAll(settingsTree, (n) => n.props && n.props.type === 'checkbox')[0]
const reset = findAll(settingsTree, (n) => n.props && typeof n.props.onClick === 'function')[0]
const status = findAll(settingsTree, (n) => n.props && n.props['data-slime-pet-status'])[0]

check('size slider is present and bounded', !!slider && slider.props.min === 32 && slider.props.max === 128,
  slider && JSON.stringify(slider.props))
check('mouse-through toggle is present and on', !!toggle && toggle.props.checked === true, toggle && toggle.props.checked)
check('reset position button is present', !!reset)
check('status row reports a level', !!status, status && JSON.stringify(status.props))

// Turning mouse-through off from settings persists and flips the behaviour.
toggle.props.onChange({ target: { checked: false } })
const storedAfter = JSON.parse(env.storage.get('dsh-slime-pet.settings') || '{}')
check('settings write persists mouse-through off', storedAfter.passThrough === false, JSON.stringify(storedAfter))
const petAfterToggle = petOf(Pet.render({}))
check('turning mouse-through off makes the pet clickable', styleOf(petAfterToggle).pointerEvents === 'auto',
  styleOf(petAfterToggle).pointerEvents)

// Size changes apply live and clamp.
slider.props.onChange({ target: { value: '999' } })
const clamped = JSON.parse(env.storage.get('dsh-slime-pet.settings') || '{}')
check('size clamps to the maximum', clamped.size === 128, JSON.stringify(clamped))
slider.props.onChange({ target: { value: '1' } })
check('size clamps to the minimum', JSON.parse(env.storage.get('dsh-slime-pet.settings')).size === 32)

console.log('')
if (failures) {
  console.log(failures + ' check(s) failed')
  process.exitCode = 1
} else {
  console.log('all checks passed')
}

