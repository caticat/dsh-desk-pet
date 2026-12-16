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
  // The real page exposes `window.document`; the plugin reads it that way.
  env.window.document = env.document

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
check('pointer far away leaves the pet visible', styleOf(petOf(tree)).opacity === 1, styleOf(petOf(tree)).opacity)

// Pointer onto the pet: it stays click-through and fades out completely.
moveTo(1020, 620)
tree = Pet.render({})
pet = petOf(tree)
check('hover keeps the pet click-through', styleOf(pet).pointerEvents === 'none', styleOf(pet).pointerEvents)
check('hover hides the pet completely', styleOf(pet).opacity === 0, styleOf(pet).opacity)
check('hover does not resize the pet', styleOf(pet).width === 56, styleOf(pet).width)

// Ctrl while hovering reveals it fully and lets it take the pointer.
env.fire('window', 'keydown', { key: 'Control', ctrlKey: true })
tree = Pet.render({})
pet = petOf(tree)
check('Ctrl reveals the pet', styleOf(pet).opacity === 1, styleOf(pet).opacity)
check('Ctrl makes the pet clickable', styleOf(pet).pointerEvents === 'auto', styleOf(pet).pointerEvents)

// Drag it. With no distinct panel in the test document the pet starts at the
// window bottom right, (1120, 720) for 1200x800 and size 56; grabbing at
// (1020, 620) therefore holds an offset of (-100, +100).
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
check('drag follows the pointer offset', movedTransform.indexOf('translate3d(800px,580px') === 0, movedTransform)

pet.props.onPointerUp({ pointerId: 7, currentTarget: element })
env.fire('window', 'keyup', { key: 'Control' })
tree = Pet.render({})
pet = petOf(tree)
check('releasing returns the pet to click-through', styleOf(pet).pointerEvents === 'none', styleOf(pet).pointerEvents)

const saved = JSON.parse(env.storage.get('dsh-slime-pet.settings') || '{}')
check('drag position persisted', saved.x === 800 && saved.y === 580, JSON.stringify(saved))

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
check('saved size applied', styleOf(petOff).width === 72, styleOf(petOff).width)

petOff.props.ref.current = element
envOff.fire('window', 'pointermove', { clientX: 1020, clientY: 620 })
envOff.flushFrames()
treeOff = PetOff.render({})
check('hovering does not hide when mouse-through is off', styleOf(petOf(treeOff)).opacity === 1, styleOf(petOf(treeOff)).opacity)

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

// The percentage caption was removed from the pet on request: the pet shows
// only the artwork, with no text.
const artworkTree = Pet.render({})
const captions = findAll(artworkTree, (n) => n.props && n.props.className === 'dsh-slime-pet__caption')
check('pet shows no text caption', captions.length === 0, String(captions.length))

// ---------------------------------------------------------------------------
// Artwork: one silhouette for every level, vertical transparency, idle motion
// ---------------------------------------------------------------------------

function svgOf(tree) {
  return findAll(tree, (node) => node.type === 'svg')[0]
}

// The stand-in React does not instantiate child components, so a search over a
// rendered tree stops at `<SlimeArt />`. Expand pure function components (the
// artwork owns no hooks) before searching inside them.
function expand(node) {
  if (!node || typeof node !== 'object') return node
  if (Array.isArray(node)) return node.map(expand)
  if (typeof node.type === 'function') {
    return expand(node.type(node.props || {}))
  }
  if (!node.children || !node.children.length) return node
  return Object.assign({}, node, { children: node.children.map(expand) })
}

function levelArt(level) {
  sessions.publish('session-art', 0, 100)
  return findAll(Pet.render({}), (node) => node.type === 'svg')[0]
}

// Collect the outline path of the rendered blob for a level.
function blobPathOf(level) {
  sessions.publish('session-blob-' + level, 0, 100)
  Probe.render({ sessionId: 'session-blob-' + level })
  const tree = expand(Pet.render({}))
  const blob = findAll(tree, (node) => node.props && node.props.className === 'dsh-slime-pet__blob')[0]
  return blob && blob.props.d
}

{
  const calmPath = blobPathOf('calm')
  sessions.publish('session-critical-art', 90, 100)
  Probe.render({ sessionId: 'session-critical-art' })
  const criticalTree = expand(Pet.render({}))
  const criticalBlob = findAll(criticalTree, (node) => node.props && node.props.className === 'dsh-slime-pet__blob')[0]
  check('the silhouette is identical at every level', calmPath === criticalBlob.props.d,
    calmPath + ' vs ' + criticalBlob.props.d)

  // Vertical transparency ramp.
  const bodyFill = criticalBlob.props.fill
  check('the body uses the vertical gradient', bodyFill === 'url(#dsh-slime-body)', bodyFill)
  const gradientStops = findAll(criticalTree, (node) => node.type === 'linearGradient')
    .filter((node) => node.props.id === 'dsh-slime-body')
    .flatMap((node) => node.children)
  const opacities = gradientStops.map((stop) => Number(stop.props.stopOpacity))
  check('the crown is more transparent than the base',
    opacities.length >= 2 && opacities[0] < opacities[opacities.length - 1],
    JSON.stringify(opacities))
  check('the base is opaque', opacities[opacities.length - 1] === 1, String(opacities[opacities.length - 1]))

  // Idle motion: a float wrapper, a blinking face, a breathing blob and a shadow.
  check('a float wrapper carries the idle bob',
    findAll(criticalTree, (node) => node.props && node.props.className === 'dsh-slime-pet__float').length === 1)
  check('the face group carries the blink',
    findAll(criticalTree, (node) => node.props && node.props.className === 'dsh-slime-pet__face').length === 1)
  check('the contact shadow is present',
    findAll(criticalTree, (node) => node.props && node.props.className === 'dsh-slime-pet__shadow').length === 1)

  // Positioning must not share the float transform: the outer node carries only
  // the translate, so the bob cannot move the pet off its resting place.
  const outer = petOf(criticalTree)
  check('positioning stays on the outer node', styleOf(outer).transform.indexOf('translate3d(') === 0,
    styleOf(outer).transform)
  check('the float animation is not on the positioning node',
    String(styleOf(outer).animation || '') === '', String(styleOf(outer).animation))
}

// A Session with no recorded request has no projection value: treat it as 0%.
Probe.render({ sessionId: 'session-without-reading' })
const emptyTree = Pet.render({})
check('missing reading is calm', petOf(emptyTree).props['data-slime-pet'] === 'calm', petOf(emptyTree).props['data-slime-pet'])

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
console.log('surface detection')

// The document shim gains a queryable page so findSurface has something to
// score. Elements are plain objects; getComputedStyle reads their props.
function pageElement(tag, bg, rect, extra) {
  return Object.assign(
    {
      tagName: tag,
      __bg: bg,
      // A real raised panel carries one of these tells; a plain wrapper has none.
      __radius: '12px',
      __shadow: 'none',
      __borderWidth: '0',
      __borderStyle: 'none',
      closest: () => null,
      getBoundingClientRect: () => rect,
    },
    extra || {}
  )
}

// A page with one body colour, the given elements, and a pet rendered against
// it. Each case gets its own module instance so the setting under test applies.
function renderOnPage(elements, bodyColor, stored) {
  const local = makeEnv()
  local.storage.set('dsh-slime-pet.settings', JSON.stringify(stored || {}))
  local.React = makeReact()
  local.window.getComputedStyle = (node) => ({
    backgroundColor: node.__bg || 'rgba(0, 0, 0, 0)',
    visibility: 'visible',
    display: 'block',
    opacity: '1',
    borderRadius: node.__radius || '0px',
    boxShadow: node.__shadow || 'none',
    borderTopWidth: node.__borderWidth || '0',
    borderTopStyle: node.__borderStyle || 'none',
  })
  local.document.body = { nodeType: 1, __bg: bodyColor }
  local.document.querySelectorAll = () => elements
  globalThis.window = local.window
  globalThis.document = local.document
  const reloaded = loadPlugin(local)
  const applied = applyPlugin(reloaded, local, makeSessions())
  const PetX = prepare(applied.registrations.find((r) => r.id === 'slime-pet').component)
  return styleOf(petOf(PetX.render({}))).transform
}

// A distinct card well below the top: the pet must stand on its top edge.
const card = {
  left: 100, top: 400, right: 900, bottom: 700, width: 800, height: 300,
}
{
  // Contact: y = surface.top - size = 400 - 56 = 344.
  const transform = renderOnPage([pageElement('DIV', 'rgb(240, 240, 240)', card)], 'rgb(255, 255, 255)')
  check('pet stands on the top edge of a distinct panel', transform.indexOf('344px') > 0, transform)
}

// With no distinct panel, the pet falls back to the bottom-right of the window.
{
  // 1200 - 56 - 24 = 1120, 800 - 56 - 24 = 720.
  const transform = renderOnPage([], 'rgb(255, 255, 255)')
  check('no panel: the pet rests at the window bottom right',
    transform.indexOf('1120px') > 0 && transform.indexOf('720px') > 0, transform)
}

// Turning rest-on-panels off ignores panels entirely.
{
  const transform = renderOnPage([pageElement('DIV', 'rgb(240, 240, 240)', card)], 'rgb(255, 255, 255)',
    { snapToSurface: false })
  check('rest-on-panels off ignores panels', transform.indexOf('344px') < 0 && transform.indexOf('720px') > 0, transform)
}

// A transparent wrapper must never qualify as a surface.
{
  const transform = renderOnPage([
    pageElement('DIV', 'rgba(0, 0, 0, 0)', {
      left: 0, top: 100, right: 1200, bottom: 800, width: 1200, height: 700,
    }),
    pageElement('DIV', 'rgba(240, 240, 240, 0.02)', {
      left: 0, top: 120, right: 1200, bottom: 800, width: 1200, height: 680,
    }),
  ], 'rgb(255, 255, 255)')
  check('transparent wrappers are not surfaces', transform.indexOf('720px') > 0, transform)
}

// A panel that is on screen but smaller than the pet's minimum standing width
// is skipped too.
{
  const transform = renderOnPage([
    pageElement('DIV', 'rgb(230, 230, 230)', {
      left: 1000, top: 300, right: 1040, bottom: 700, width: 40, height: 400,
    }),
  ], 'rgb(255, 255, 255)')
  check('narrow slivers are not surfaces', transform.indexOf('720px') > 0, transform)
}

// A full-window coloured wrapper must not be treated as a surface: standing on
// its top edge is what made the pet look like it hovered in empty space.
{
  const transform = renderOnPage([
    pageElement('DIV', 'rgb(245, 245, 245)', {
      left: 0, top: 0, right: 1200, bottom: 800, width: 1200, height: 800,
    }),
  ], 'rgb(255, 255, 255)')
  check('a full-window wrapper is not a surface', transform.indexOf('720px') > 0, transform)
}

// A flat coloured block with no corner treatment is a layout wrapper, not a card.
{
  const transform = renderOnPage([
    pageElement('DIV', 'rgb(235, 235, 235)', card, { __radius: '0px', __shadow: 'none' }),
  ], 'rgb(255, 255, 255)')
  check('a square wrapper is not a card', transform.indexOf('720px') > 0, transform)
}

// A shadow or a border is enough to read as a card even without rounding.
{
  const withShadow = renderOnPage([
    pageElement('DIV', 'rgb(235, 235, 235)', card, { __radius: '0px', __shadow: '0 1px 4px rgba(0,0,0,.12)' }),
  ], 'rgb(255, 255, 255)')
  check('a shadowed panel is a card', withShadow.indexOf('344px') > 0, withShadow)

  const withBorder = renderOnPage([
    pageElement('DIV', 'rgb(235, 235, 235)', card, {
      __radius: '0px', __borderWidth: '1px', __borderStyle: 'solid',
    }),
  ], 'rgb(255, 255, 255)')
  check('a bordered panel is a card', withBorder.indexOf('344px') > 0, withBorder)
}

// ---------------------------------------------------------------------------
// Anchor: the pet stands on the composer card the probe lives inside
// ---------------------------------------------------------------------------

console.log('')
console.log('composer anchor')

// A probe mounted inside a painted card: the ancestor walk must find that card
// and the pet must stand on its top edge, regardless of what else is on the page.
{
  const local = makeEnv()
  local.storage.set('dsh-slime-pet.settings', JSON.stringify({}))
  local.React = makeReact()
  local.window.getComputedStyle = (node) => ({
    backgroundColor: node.__bg || 'rgba(0, 0, 0, 0)',
    backgroundImage: node.__image || 'none',
    visibility: 'visible',
    display: 'block',
    opacity: '1',
    borderRadius: node.__radius || '0px',
    boxShadow: node.__shadow || 'none',
    borderTopWidth: node.__borderWidth || '0',
    borderTopStyle: node.__borderStyle || 'none',
    backdropFilter: 'none',
  })

  // The composer card sits low in the window, exactly where the pet should rest.
  const cardRect = { left: 200, top: 600, right: 1000, bottom: 720, width: 800, height: 120 }
  const cardNode = {
    parentElement: null,
    classList: { contains: () => false },
    __bg: 'rgb(250, 250, 250)',
    __radius: '16px',
    getBoundingClientRect: () => cardRect,
  }
  const midRect = { left: 200, top: 600, right: 1000, bottom: 720, width: 800, height: 120 }
  const midNode = {
    parentElement: cardNode,
    classList: { contains: () => false },
    __bg: 'rgba(0, 0, 0, 0)',
    getBoundingClientRect: () => midRect,
  }
  const probeNode = {
    parentElement: midNode,
    classList: { contains: () => false },
    __bg: 'rgba(0, 0, 0, 0)',
    getBoundingClientRect: () => ({ left: 500, top: 690, right: 500, bottom: 690, width: 0, height: 0 }),
  }

  // An unrelated, far more tempting panel higher up must not win: the anchor is
  // deterministic, not a best-scoring guess.
  const decoy = pageElement('DIV', 'rgb(210, 210, 210)', {
    left: 100, top: 120, right: 1100, bottom: 400, width: 1000, height: 280,
  })
  local.document.body = { nodeType: 1, __bg: 'rgb(255, 255, 255)' }
  local.document.querySelectorAll = () => [decoy]

  globalThis.window = local.window
  globalThis.document = local.document
  const reloaded = loadPlugin(local)
  const applied = applyPlugin(reloaded, local, makeSessions())
  const ProbeX = prepare(applied.registrations.find((r) => r.id === 'slime-pet.session-probe').component)
  const PetX = prepare(applied.registrations.find((r) => r.id === 'slime-pet').component)

  // The probe must render a real node so the ancestor walk has a starting point.
  const probeProps = { sessionId: 'session-anchor' }
  const probeTree = ProbeX.render(probeProps)
  check('the probe renders an anchor node', !!probeTree && probeTree.props['data-slime-pet-anchor'] === 'session-anchor',
    probeTree && JSON.stringify(probeTree.props))
  check('the anchor node is out of the way',
    styleOf(probeTree).width === 0 && styleOf(probeTree).height === 0 && styleOf(probeTree).pointerEvents === 'none',
    JSON.stringify(styleOf(probeTree)))
  if (probeTree && probeTree.props.ref) probeTree.props.ref.current = probeNode

  // The anchor is reported on the next frame, after the card has been laid out.
  local.flushFrames()

  const petTree = PetX.render({})
  const transform = styleOf(petOf(petTree)).transform
  // Standing on the card: y = 600 - 56 = 544.
  check('the pet stands on the composer card, not a decoy panel', transform.indexOf('544px') > 0, transform)

  // Horizontally it stays on the card and clear of the left controls.
  const x = Number((transform.match(/translate3d\((-?[\d.]+)px/) || [])[1])
  check('the pet stays within the composer card', x >= cardRect.left + 8 - 0.5 && x + 56 <= cardRect.right - 0.5 + 0.5,
    String(x))
}

// With no anchor at all, the detected-panel path still applies.
{
  const transform = renderOnPage([pageElement('DIV', 'rgb(240, 240, 240)', {
    left: 100, top: 400, right: 900, bottom: 700, width: 800, height: 300,
  })], 'rgb(255, 255, 255)')
  check('without an anchor the detected panel still works', transform.indexOf('344px') > 0, transform)
}

// Restore the first environment for the remaining checks.
globalThis.window = env.window
globalThis.document = env.document

console.log('')
console.log('settings surface')

const settingsTree = Settings.render({})
const slider = findAll(settingsTree, (n) => n.props && n.props.type === 'range')[0]
const toggles = findAll(settingsTree, (n) => n.props && n.props.type === 'checkbox')
const reset = findAll(settingsTree, (n) => n.props && typeof n.props.onClick === 'function')[0]

check('size slider is present and bounded', !!slider && slider.props.min === 32 && slider.props.max === 128,
  slider && JSON.stringify(slider.props))
check('two toggles: mouse-through and rest-on-panels', toggles.length === 2, String(toggles.length))
check('mouse-through toggle defaults on', toggles[0] && toggles[0].props.checked === true, toggles[0] && toggles[0].props.checked)
check('rest-on-panels toggle defaults on', toggles[1] && toggles[1].props.checked === true, toggles[1] && toggles[1].props.checked)
check('reset position button is present', !!reset)
check('settings no longer shows a percentage status row',
  findAll(settingsTree, (n) => n.props && n.props['data-slime-pet-status']).length === 0)

const toggle = toggles[0]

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

