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
    // Virtual clock: physics steps are driven by this, not by wall time.
    clock: 0,
    advance(ms) {
      env.clock += ms
    },
    // Runs queued animation frames until the queue drains or a step cap is hit.
    // Physics schedules one frame per step, so a bounded drain simulates time.
    runFrames(maxSteps) {
      const limit = maxSteps || 4000
      let steps = 0
      while (frames.length && steps < limit) {
        const fn = frames.shift()
        // Advance before the callback so the frame observes a full tick of time.
        env.clock += 16
        fn()
        steps += 1
      }
      return steps
    },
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

  // The plugin reads performance.now() for delta time; bind it to the clock.
  env.window.performance = {
    now: () => env.clock,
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
  if (stored) env.storage.set('dsh-desk-pet.settings', JSON.stringify(stored))
  globalThis.window = env.window
  globalThis.document = env.document
  // The plugin timestamps physics with performance.now(). Inside the sandbox that
  // must be the env's virtual clock, otherwise every step measures real elapsed
  // time and the simulation cannot be driven deterministically.
  const sandboxPerformance = { now: () => env.clock }
  env.window.performance = sandboxPerformance
  const sandbox = { window: env.window, document: env.document, performance: sandboxPerformance }
  new Function('window', 'document', 'globalThis', 'performance', source).call(
    sandbox, env.window, env.document, globalThis, sandboxPerformance
  )
  return env.plugin
}

// Applies the plugin to a fake Context and returns what it registered.
function applyPlugin(plugin, env, sessions, uiWorkspace, workspaces) {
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
      return callback({ sessions, uiWorkspace, workspaces })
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
    notifyList() {
      for (const fn of subscribers.slice()) fn()
    },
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
  return findAll(tree, (node) => node.props && node.props['data-pet'])[0]
}

function styleOf(node) {
  return (node && node.props && node.props.style) || {}
}

// ---------------------------------------------------------------------------

console.log('module loading')
const env = makeEnv()
env.React = makeReact()
const plugin = loadPlugin(env, { passThrough: true })

check('registers under its package name', env.moduleId === 'dsh-desk-pet', env.moduleId)
check('declares slots injection', Array.isArray(plugin.inject) && plugin.inject.indexOf('slots') >= 0)

const sessions = makeSessions()
const applied = applyPlugin(plugin, env, sessions)

check('injects four slots including the session photo dock', applied.slots.length === 4 && applied.slots.includes('conversation.input.dock'), applied.slots.join(','))
check('shell.overlay occupant', applied.registrations.some((r) => r.slot === 'shell.overlay' && r.id === 'pet'))
check('session probe occupant', applied.registrations.some((r) => r.slot === 'conversation.composer.dock' && r.id === 'pet.session-probe'))
check('settings occupant', applied.registrations.some((r) => r.slot === 'settings.section' && r.id === 'pet'))
check('registrations, diagnostics and notify poller are owned effects', applied.effects.length === 9 && applied.effects.includes('pet: voice references') && applied.effects.includes('pet: desktop'), applied.effects.join(' | '))
check('sessions and locale are optional injections',
  applied.injections.some((deps) => deps[0] === 'sessions') &&
  applied.injections.some((deps) => deps[0] === 'locale'),
  JSON.stringify(applied.injections))

const Pet = prepare(applied.registrations.find((r) => r.id === 'pet').component)
const Probe = prepare(applied.registrations.find((r) => r.id === 'pet.session-probe').component)
const Settings = prepare(applied.registrations.find((r) => r.id === 'pet' && r.slot === 'settings.section').component)

console.log('')
console.log('overlay and pointer modes')

let tree = Pet.render({})
let pet = petOf(tree)
check('pet renders', !!pet)
check('overlay wrapper is click-through', styleOf(tree).pointerEvents === 'none', styleOf(tree).pointerEvents)
check('stored mouse-through stays enabled', styleOf(pet).pointerEvents === 'none', styleOf(pet).pointerEvents)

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
check('hover does not resize the pet', styleOf(pet).width === 128, styleOf(pet).width)

env.fire('window', 'blur', {})
check('window blur clears stale mouse-through hover', styleOf(petOf(Pet.render({}))).opacity === 1)
moveTo(1020, 620)
env.fire('window', 'pointerout', { relatedTarget: null })
check('leaving the window restores a hidden pet', styleOf(petOf(Pet.render({}))).opacity === 1)
moveTo(1020, 620)
// Ctrl while hovering reveals it fully and lets it take the pointer.
env.fire('window', 'keydown', { key: 'Control', ctrlKey: true })
tree = Pet.render({})
pet = petOf(tree)
check('Ctrl reveals the pet', styleOf(pet).opacity === 1, styleOf(pet).opacity)
check('Ctrl makes the pet clickable', styleOf(pet).pointerEvents === 'auto', styleOf(pet).pointerEvents)

// Drag it. With no distinct panel in the test document the pet starts at the
// window bottom right, (1048, 648) for 1200x800 and default size 128; grabbing
// at (1020, 620) therefore holds an offset of (+28, +28).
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
check('drag follows the pointer offset', movedTransform.indexOf('translate3d(728px,508px') === 0, movedTransform)
check('dragging switches whale pose to grabbed', pet.props['data-pet-pose'] === 'grabbed', pet.props['data-pet-pose'])

pet.props.onPointerUp({ pointerId: 7, currentTarget: element })
env.fire('window', 'keyup', { key: 'Control' })
tree = Pet.render({})
pet = petOf(tree)
check('releasing returns the pet to click-through', styleOf(pet).pointerEvents === 'none', styleOf(pet).pointerEvents)

const saved = JSON.parse(env.storage.get('dsh-desk-pet.settings') || '{}')
// With "Rest on panels" on (the default) a drag is a temporary nudge: the stored
// position must stay empty so the pet keeps following the composer card.
check('a drag does not pin the pet while panel resting is on',
  saved.x === null && saved.y === null, JSON.stringify(saved))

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
const pluginOff = loadPlugin(envOff, { size: 72, x: null, y: null })
const appliedOff = applyPlugin(pluginOff, envOff, makeSessions())
const PetOff = prepare(appliedOff.registrations.find((r) => r.id === 'pet').component)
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
envOff.fire('window','keydown',{key:'Control',ctrlKey:true})
const peek=styleOf(petOf(PetOff.render({})))
check('Ctrl temporarily hides and passes through when off',peek.opacity===0 && peek.pointerEvents==='none')
envOff.fire('window','keyup',{key:'Control'})
check('releasing Ctrl restores normal interaction',styleOf(petOf(PetOff.render({}))).pointerEvents==='auto')
console.log('occupancy mapping')

// Reuse the first environment: its plugin and probe are still mounted.
function levelFor(pressureTokens, contextWindow) {
  sessions.publish('session-under-test', pressureTokens, contextWindow)
  Probe.render({ sessionId: 'session-under-test' })
  return petOf(Pet.render({})).props['data-pet']
}

check('0% is calm', levelFor(0, 100) === 'calm', levelFor(0, 100))
check('14% is calm', levelFor(14, 100) === 'calm', levelFor(14, 100))
check('15% is full', levelFor(15, 100) === 'full', levelFor(15, 100))
check('59% is full', levelFor(59, 100) === 'full', levelFor(59, 100))
check('60% is anxious', levelFor(60, 100) === 'anxious', levelFor(60, 100))
check('84% is anxious', levelFor(84, 100) === 'anxious', levelFor(84, 100))
check('85% is critical', levelFor(85, 100) === 'critical', levelFor(85, 100))
check('100% is critical', levelFor(100, 100) === 'critical', levelFor(100, 100))

// The percentage caption was removed from the pet on request: the pet shows
// only the artwork, with no text.
const artworkTree = Pet.render({})
const captions = findAll(artworkTree, (n) => n.props && n.props.className === 'dsh-desk-pet__caption')
check('pet shows no text caption', captions.length === 0, String(captions.length))

// ---------------------------------------------------------------------------
// Artwork: one silhouette for every level, vertical transparency, idle motion
// ---------------------------------------------------------------------------

function svgOf(tree) {
  return findAll(tree, (node) => node.type === 'svg')[0]
}

// The stand-in React does not instantiate child components, so a search over a
// rendered tree stops at `<PetArt />`. Expand pure function components (the
// artwork owns no hooks) before searching inside them.
// Rendered function components (skin picker, artwork) can own hooks. Give each
// one a runtime so expanding a tree never reads a null runtime; a WeakMap keeps
// repeated expansions stable while isolating components with different React keys.
const componentRuntimes = new WeakMap()
function mountOf(type, key) {
  let instances = componentRuntimes.get(type)
  if (!instances) {
    instances = new Map()
    componentRuntimes.set(type, instances)
  }
  if (!instances.has(key)) instances.set(key, prepare(type))
  return instances.get(key)
}

function expand(node) {
  if (!node || typeof node !== 'object') return node
  if (Array.isArray(node)) return node.map(expand)
  if (typeof node.type === 'function') {
    return expand(mountOf(node.type, node.props?.key).render(node.props || {}))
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
  const blob = findAll(tree, (node) => node.props && node.props.className === 'dsh-desk-pet__blob')[0]
  return blob && blob.props.d
}

{
  // The default Deepseek(*) skin is a layer skin served by the Host route.
  // Its artwork is no longer inlined, so this uses a fresh environment whose skin
  // fetch returns the same shape the Host does.
  await (async () => {
    const local = makeEnv()
    local.React = makeReact()
    local.window.fetch = (url) =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            skins: [
              {
                id: 'whale',
                renderer: 'layers',
                builtin: true,
                overhang: 0.18,
                name: { en: 'Deepseek(*)' },
                preview: '/dsh-desk-pet/skins/whale/files/idle-calm/body.png',
                poses: {
                  'idle-calm': {
                    body: '/dsh-desk-pet/skins/whale/files/idle-calm/body.png',
                    ahoge: '/dsh-desk-pet/skins/whale/files/idle-calm/ahoge.png',
                    blink: '/dsh-desk-pet/skins/whale/files/idle-calm/blink.png',
                  },
                },
              },
              {
                id: 'slime',
                renderer: 'slime',
                builtin: true,
                overhang: 0,
                name: { en: 'Gel Slime (Classic)' },
                poses: null,
              },
            ],
            catalog: [],
          }),
      })
    const localSessions = makeSessions()
    const localPlugin = loadPlugin(local)
    const localApplied = applyPlugin(localPlugin, local, localSessions)
    const LocalPet = prepare(localApplied.registrations.find((r) => r.id === 'pet').component)
    const LocalProbe = prepare(localApplied.registrations.find((r) => r.id === 'pet.session-probe').component)
    const LocalSettings = prepare(
      localApplied.registrations.find((r) => r.slot === 'settings.section' && r.id === 'pet').component
    )

    localSessions.publish('session-whale-layers', 10, 100)
    LocalProbe.render({ sessionId: 'session-whale-layers' })
    // The overlay starts the skin fetch in an effect; let it settle, then render.
    expand(LocalPet.render({}))
    await new Promise((resolve) => setTimeout(resolve, 0))
    const whaleTree = expand(LocalPet.render({}))

    const whaleImg = findAll(whaleTree, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__sprite')[0]
    check('default skin is whale and renders a sprite from the Host route',
      !!whaleImg && String(whaleImg.props.src).indexOf('/dsh-desk-pet/skins/whale/files/') >= 0,
      whaleImg && String(whaleImg.props.src).slice(0, 60))
    const whaleAhoge = findAll(whaleTree, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__ahoge')[0]
    check('whale renders ahoge and blink as the only independently animated layers',
      !!whaleAhoge &&
      findAll(whaleTree, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__blink').length === 1 &&
      findAll(whaleTree, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__tail').length === 0 &&
      findAll(whaleTree, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__ear-l').length === 0 &&
      findAll(whaleTree, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__ear-r').length === 0 &&
      findAll(whaleTree, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__fx-l').length === 0 &&
      findAll(whaleTree, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__fx-r').length === 0)
    check('body stacks in front of the ahoge layer',
      styleOf(whaleImg).zIndex > styleOf(whaleAhoge).zIndex,
      styleOf(whaleImg).zIndex + ' vs ' + styleOf(whaleAhoge).zIndex)

    // A layer skin with no pose yet must reserve an empty box, not a broken image.
    const noArt = expand(LocalPet.render({}))
    check('a layer skin without artwork renders an empty box, not a broken image',
      findAll(noArt, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__sprite').length <= 1,
      String(findAll(noArt, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__sprite').length))

    // The skin picker also comes from the same fetch.
    const sTree = expand(LocalSettings.render({}))
    const skinCards = findAll(sTree, (n) => n.props && n.props['data-skin'] !== undefined && n.props.onClick)
    check('the picker lists skins from the Host route',
      skinCards.some((n) => n.props['data-skin'] === 'whale'),
      JSON.stringify(skinCards.map((n) => n.props['data-skin'])))

    globalThis.window = env.window
    globalThis.document = env.document
  })()
}

{
  // The skin picker replaced the old `<select>`: a downloaded skin is one more
  // entry in the same list, so switching must not depend on a fixed option set.
  const sTree = expand(Settings.render({}))
  const skinCards = findAll(sTree, (n) => n.props && n.props['data-skin'] !== undefined && n.props.onClick)
  check('settings provides a skin picker with cards', skinCards.length >= 2, String(skinCards.length))
  const slimeCard = skinCards.find((n) => n.props['data-skin'] === 'slime')
  check('slime card uses real vector artwork', findAll(slimeCard, n => n.type === 'svg').length === 1)
  check('the built-in slime is selectable', !!slimeCard, JSON.stringify(skinCards.map((n) => n.props['data-skin'])))
  slimeCard.props.onClick()

  const calmPath = blobPathOf('calm')
  sessions.publish('session-critical-art', 90, 100)
  Probe.render({ sessionId: 'session-critical-art' })
  env.runFrames()
  const criticalTree = expand(Pet.render({}))
  const criticalBlob = findAll(criticalTree, (node) => node.props && node.props.className === 'dsh-desk-pet__blob')[0]
  check('the silhouette is identical at every level', calmPath === criticalBlob.props.d,
    calmPath + ' vs ' + criticalBlob.props.d)

  // Vertical transparency ramp.
  const bodyFill = criticalBlob.props.fill
  check('the body uses the vertical gradient', bodyFill === 'url(#dsh-desk-pet-body)', bodyFill)
  const gradientStops = findAll(criticalTree, (node) => node.type === 'linearGradient')
    .filter((node) => node.props.id === 'dsh-desk-pet-body')
    .flatMap((node) => node.children)
  const opacities = gradientStops.map((stop) => Number(stop.props.stopOpacity))
  check('the crown is more transparent than the base',
    opacities.length >= 2 && opacities[0] < opacities[opacities.length - 1],
    JSON.stringify(opacities))
  check('the base is opaque', opacities[opacities.length - 1] === 1, String(opacities[opacities.length - 1]))

  // Idle motion: a float wrapper, a blinking face, a breathing blob and a shadow.
  check('a float wrapper carries the idle bob',
    findAll(criticalTree, (node) => node.props && node.props.className === 'dsh-desk-pet__float').length === 1)
  check('the face group carries the blink',
    findAll(criticalTree, (node) => node.props && node.props.className === 'dsh-desk-pet__face').length === 1)
  check('the contact shadow is present',
    findAll(criticalTree, (node) => node.props && node.props.className === 'dsh-desk-pet__shadow').length === 1)

  // Positioning must not share the float transform: the outer node carries only
  // the translate, so the bob cannot move the pet off its resting place.
  const outer = petOf(criticalTree)
  check('positioning stays on the outer node', styleOf(outer).transform.indexOf('translate3d(') === 0,
    styleOf(outer).transform)
  check('the float animation is not on the positioning node',
    String(styleOf(outer).animation || '') === '', String(styleOf(outer).animation))

  // Restore whale skin for subsequent checks.
  const whaleCard = findAll(expand(Settings.render({})), (n) => n.props && n.props['data-skin'] === 'whale' && n.props.onClick)[0]
  whaleCard.props.onClick()
}

// A Session with no recorded request has no projection value: treat it as 0%.
Probe.render({ sessionId: 'session-without-reading' })
const emptyTree = Pet.render({})
check('missing reading is calm', petOf(emptyTree).props['data-pet'] === 'calm', petOf(emptyTree).props['data-pet'])

// A context window of 0 would divide by zero; it must read as calm, not NaN%.
sessions.publish('session-zero-window', 500, 0)
Probe.render({ sessionId: 'session-zero-window' })
const zeroTree = Pet.render({})
check('zero context window is calm', petOf(zeroTree).props['data-pet'] === 'calm', petOf(zeroTree).props['data-pet'])

// Switching Sessions must not keep the previous reading.
sessions.publish('session-a', 90, 100)
Probe.render({ sessionId: 'session-a' })
check('session A reads critical', petOf(Pet.render({})).props['data-pet'] === 'critical')
sessions.publish('session-b', 10, 100)
Probe.render({ sessionId: 'session-b' })
check('switching to session B drops to calm', petOf(Pet.render({})).props['data-pet'] === 'calm',
  petOf(Pet.render({})).props['data-pet'])
Probe.render({ sessionId: 'session-c' })
check('a session with no reading is calm, not the previous value', petOf(Pet.render({})).props['data-pet'] === 'calm')

console.log('')
console.log('surface detection (composer anchor only)')

// The pet stands on the composer card, located from the editing surface. There is
// no page-wide scan any more: guessing a "panel with a distinct background" is
// what made the pet hover over unrelated text.

// Builds a page whose contenteditable editor sits inside `cardRect`, with the
// given intermediate wrappers. Returns the pet transform.
// Uses explicit slime skin + size 56 by default so existing geometry assertions
// stay exact, while dedicated tests below verify the whale skin's ledge overhang.
function renderWithEditor(cardRect, editorRect, wrappers, stored, inspect) {
  const local = makeEnv()
  local.storage.set('dsh-desk-pet.settings', JSON.stringify(Object.assign({ skin: 'slime', size: 56 }, stored || {})))
  local.React = makeReact()
  local.document.body = { nodeType: 1, activeElement: null }
  globalThis.window = local.window
  globalThis.document = local.document

  // Chain: card <- wrappers... <- editor
  const card = {
    parentElement: null,
    classList: { contains: () => false },
    getBoundingClientRect: () => cardRect,
  }
  let node = card
  for (const wrapperRect of wrappers || []) {
    const wrapper = {
      parentElement: node,
      classList: { contains: () => false },
      getBoundingClientRect: () => wrapperRect,
    }
    node = wrapper
  }
  const editor = {
    parentElement: node,
    classList: { contains: () => false },
    tagName: 'DIV',
    contains: () => false,
    getBoundingClientRect: () => editorRect,
  }

  local.document.querySelectorAll = (selector) => {
    return selector.indexOf('contenteditable') >= 0 ? [editor] : []
  }

  if (stored?.skin === "ai-glm") local.window.fetch = async () => ({ok:true,json:async()=>({skins:[{id:stored.skin,source:"user",fromStore:true,poses:{"idle-calm":{body:"rest.png"}},overhang:1/32}]})})
  const reloaded = loadPlugin(local)
  const applied = applyPlugin(reloaded, local, makeSessions())
  const ProbeX = prepare(applied.registrations.find((r) => r.id === 'pet.session-probe').component)
  const PetX = prepare(applied.registrations.find((r) => r.id === 'pet').component)
  ProbeX.render({ sessionId: 'session-anchor' })
  local.flushFrames()
  const pet = petOf(PetX.render({}))
  if (inspect && stored?.skin === "ai-glm") return new Promise(resolve=>setTimeout(resolve,0)).then(()=>inspect(petOf(PetX.render({})),local,PetX))
  inspect?.(pet, local, PetX)
  return styleOf(pet).transform
}

const CARD = { left: 200, top: 600, right: 1000, bottom: 720, width: 800, height: 120 }
const EDITOR = { left: 232, top: 612, right: 968, bottom: 672, width: 736, height: 60 }

for (const skin of ['ai-deepseek','ai-gemini']) {
  const local = makeEnv()
  local.React = makeReact()
  local.window.fetch = async () => ({ok:true,json:async()=>({skins:[
    {id:'deepseek',source:'bundled'}, {id:'whale',source:'bundled'}
  ]})})
  applyPlugin(loadPlugin(local,{skin,size:128}),local,makeSessions())
  await new Promise(resolve=>setTimeout(resolve,0))
  const saved = local.window.__DSH_DESK_PET__.settings()
  check('missing '+skin+' migrates to original Deepseek',saved.skin==='deepseek' && saved.size===128)
}

for (const size of [64,128,256]) {
  await renderWithEditor(CARD, EDITOR, [], {skin:'ai-glm',size,passThrough:false}, (pet,local,PetX)=>{
    const hit = n=>findAll(n, child=>child.props?.className==='dsh-desk-pet__hit')[0]
    const target=styleOf(hit(pet))
    check('AI sprite leaves the input clickable at '+size,styleOf(pet).pointerEvents==='none' &&
      target.pointerEvents==='auto' && target.bottom===size/8,JSON.stringify(target))
    const pointer={button:0,pointerId:9,clientX:856,clientY:570,currentTarget:{},preventDefault(){},stopPropagation(){}}
    pet.props.onPointerDown(pointer)
    pet.props.onPointerMove({...pointer,clientX:892})
    const carried=petOf(PetX.render({}))
    check('drag keeps capture beyond the smaller target at '+size, !hit(carried) && styleOf(carried).pointerEvents==='auto')
    carried.props.onPointerUp(pointer)
  })
}

{
  const local = makeEnv()
  local.React = makeReact()
  const skin = 'ai-glm'
  const poses = {'idle-calm':{body:'rest.png'},reading:{body:'book.png'},
    petted:{body:'pat.png'},grabbed:{body:'lift.png'},rising:{body:'air.png'},
    falling:{body:'air.png'},landing:{body:'rest.png',blink:'rest-blink.png'}}
  const decoded = []
  local.window.Image = class { async decode(){ decoded.push(this.src) } }
  local.window.fetch = async () => ({ok:true,json:async()=>({skins:[{id:skin,source:'user',fromStore:true,poses,overhang:1/32}]})})
  const app = applyPlugin(loadPlugin(local,{skin,poseOverrides:{[skin]:{'idle-calm':'reading'}}}),local,makeSessions())
  const panel = prepare(app.registrations.find(r=>r.id==='pet').component)
  await new Promise(resolve=>setTimeout(resolve,0))
  const view = () => petOf(panel.render({})).props
  const props = view()
  check('overridden AI pose follows the art while retaining the idle event',
    props['data-pet-pose']==='reading' && props['data-pet-event']==='idle-calm' && props['data-pet-attentive']==='false')
  const listeners = local.listenerCount('window','pointermove')
  local.fire('window','blur',{type:'blur'})
  view()
  check('inactive pet releases pointer tracking',local.listenerCount('window','pointermove')===listeners-1)
  local.fire('window','focus',{type:'focus'})
  view()
  check('focus restores pointer tracking once',local.listenerCount('window','pointermove')===listeners)
  const pointer={button:0,pointerId:3,clientX:1050,clientY:696,currentTarget:{},preventDefault(){},stopPropagation(){}}
  view().onPointerDown(pointer)
  const pressed=view()
  check('press prepares only pat and lift',decoded.join(',')==='pat.png,lift.png',decoded)
  pressed.onPointerMove({...pointer,clientX:920})
  const carried=view()
  check('drag decodes the shared flight frame only once',decoded.join(',')==='pat.png,lift.png,air.png,rest.png,rest-blink.png',decoded)
  carried.onPointerUp(pointer)
}

{
  // Contact: y = card.top - size = 600 - 56 = 544.
  const transform = renderWithEditor(CARD, EDITOR)
  check('the pet stands on the composer card top edge', transform.indexOf('544px') > 0, transform)
}

{
  // The draft grew: the card is taller and starts higher, so the pet rises.
  const taller = { left: 200, top: 520, right: 1000, bottom: 740, width: 800, height: 220 }
  const transform = renderWithEditor(taller, EDITOR)
  check('the pet rises when the composer grows', transform.indexOf('464px') > 0, transform)
}

{
  // The draft shrank: the card is shorter and starts lower, so the pet lowers.
  const shorter = { left: 200, top: 660, right: 1000, bottom: 740, width: 800, height: 80 }
  const transform = renderWithEditor(shorter, EDITOR)
  check('the pet lowers when the composer shrinks', transform.indexOf('604px') > 0, transform)
}

{
  // Zero-size wrappers between the editor and the card are stepped over.
  const zero = (top) => ({ left: 232, top, right: 232, bottom: top, width: 0, height: 0 })
  const transform = renderWithEditor(CARD, EDITOR, [zero(612), zero(612)])
  check('zero-size wrappers are skipped', transform.indexOf('544px') > 0, transform)
}

{
  // A full-window wrapper is never treated as the card.
  const huge = { left: 0, top: 0, right: 1200, bottom: 800, width: 1200, height: 800 }
  const transform = renderWithEditor(CARD, EDITOR, [huge])
  check('a full-window wrapper is rejected', transform.indexOf('544px') > 0, transform)
}

{
  // No editor on the page means no anchor: the pet rests on the window floor
  // rather than guessing at some other element.
  const local = makeEnv()
  local.storage.set('dsh-desk-pet.settings', JSON.stringify({ skin: 'slime', size: 56 }))
  local.React = makeReact()
  local.document.body = { nodeType: 1 }
  local.document.querySelectorAll = () => []
  globalThis.window = local.window
  globalThis.document = local.document
  const reloaded = loadPlugin(local)
  const applied = applyPlugin(reloaded, local, makeSessions())
  const PetX = prepare(applied.registrations.find((r) => r.id === 'pet').component)
  const transform = styleOf(petOf(PetX.render({}))).transform
  // 1200 - 56 - 24 = 1120, 800 - 56 - 24 = 720.
  check('without an editor the pet rests on the window floor',
    transform.indexOf('1120px') > 0 && transform.indexOf('720px') > 0, transform)
}

{
  // A stored drag position must not shadow the card: with "Rest on panels" on the
  // anchor wins. This is the regression that hid every earlier placement fix.
  const transform = renderWithEditor(CARD, EDITOR, [], { x: 700, y: 200 })
  check('a stored drag position does not shadow the card', transform.indexOf('544px') > 0, transform)
}

{
  // The same stored position still applies when "Rest on panels" is off.
  const transform = renderWithEditor(CARD, EDITOR, [], { x: 700, y: 200, snapToSurface: false })
  check('a stored position applies when panel resting is off', transform.indexOf('200px') > 0, transform)
}

{
  // On a blank New Session (before any sessionId exists), the session-scoped
  // probe is not mounted at all, yet the centered hero composer is on screen.
  // The overlay itself must anchor onto that composer card without a probe.
  const local = makeEnv()
  local.storage.set('dsh-desk-pet.settings', JSON.stringify({}))
  local.React = makeReact()
  local.document.body = { nodeType: 1, activeElement: null }
  globalThis.window = local.window
  globalThis.document = local.document

  const heroCard = { left: 120, top: 220, right: 1080, bottom: 340, width: 960, height: 120 }
  const heroEditor = { left: 152, top: 236, right: 1048, bottom: 286, width: 896, height: 50 }
  const card = {
    parentElement: null,
    classList: { contains: () => false },
    getBoundingClientRect: () => heroCard,
  }
  const editor = {
    parentElement: card,
    classList: { contains: () => false },
    tagName: 'DIV',
    contains: () => false,
    getBoundingClientRect: () => heroEditor,
  }
  local.document.querySelectorAll = (selector) =>
    selector.indexOf('contenteditable') >= 0 ? [editor] : []

  const reloaded = loadPlugin(local)
  const applied = applyPlugin(reloaded, local, makeSessions())
  const PetX = prepare(applied.registrations.find((r) => r.id === 'pet').component)
  // Render only Pet (no Probe) to simulate a blank New Session.
  PetX.render({})
  local.flushFrames()
  const transform = styleOf(petOf(PetX.render({}))).transform
  // Default whale skin (size 128, overhang round(128*0.18)=23): y = 220 - 128 + 23 = 115.
  check('blank New Session anchors onto hero composer with ledge overhang',
    transform.indexOf('115px') > 0, transform)
}

{
  // Real DSH DOM has an inner scroll wrapper between the contenteditable editor
  // and the outer `[data-composer-card]`. When an image attachment rail sits
  // above the editor inside the card, the scroll wrapper's `top` is lower than
  // the card's `top`. The pet must anchor onto `[data-composer-card]`, not the
  // inner wrapper.
  const local = makeEnv()
  local.storage.set('dsh-desk-pet.settings', JSON.stringify({}))
  local.React = makeReact()
  local.document.body = { nodeType: 1, activeElement: null }
  globalThis.window = local.window
  globalThis.document = local.document

  const cardRect = { left: 100, top: 500, right: 1100, bottom: 720, width: 1000, height: 220 }
  const scrollRect = { left: 120, top: 600, right: 1080, bottom: 660, width: 960, height: 60 }
  const editorRect = { left: 120, top: 604, right: 1080, bottom: 656, width: 960, height: 52 }

  const card = {
    parentElement: null,
    classList: { contains: () => false },
    hasAttribute: (name) => name === 'data-composer-card',
    getBoundingClientRect: () => cardRect,
  }
  const scrollWrapper = {
    parentElement: card,
    classList: { contains: () => false },
    hasAttribute: () => false,
    getBoundingClientRect: () => scrollRect,
  }
  const editor = {
    parentElement: scrollWrapper,
    classList: { contains: () => false },
    hasAttribute: () => false,
    tagName: 'DIV',
    contains: () => false,
    getBoundingClientRect: () => editorRect,
  }
  local.document.querySelectorAll = (selector) =>
    selector.indexOf('contenteditable') >= 0 ? [editor] : []

  const reloaded = loadPlugin(local)
  const applied = applyPlugin(reloaded, local, makeSessions())
  const PetX = prepare(applied.registrations.find((r) => r.id === 'pet').component)
  PetX.render({})
  local.flushFrames()
  const transform = styleOf(petOf(PetX.render({}))).transform
  // Contact on outer card: default whale (size 128, overhang 23) -> y = 500 - 128 + 23 = 395.
  check('anchors onto [data-composer-card] instead of inner editor scroll wrapper',
    transform.indexOf('395px') > 0, transform)
}

{
  // When `[data-composer-card]` exists but the inner editor is temporarily
  // non-editable (e.g. `contenteditable="false"` during streaming/disabled),
  // direct `[data-composer-card]` lookup must keep the pet anchored on the card
  // instead of dropping it to the window's bottom-right corner.
  const local = makeEnv()
  local.storage.set('dsh-desk-pet.settings', JSON.stringify({}))
  local.React = makeReact()
  local.document.body = { nodeType: 1, activeElement: null }
  globalThis.window = local.window
  globalThis.document = local.document

  const cardRect = { left: 100, top: 500, right: 1100, bottom: 720, width: 1000, height: 220 }
  const card = {
    parentElement: null,
    tagName: 'DIV',
    classList: { contains: () => false },
    hasAttribute: (name) => name === 'data-composer-card',
    contains: () => false,
    getBoundingClientRect: () => cardRect,
  }
  local.document.querySelectorAll = (selector) =>
    selector.indexOf('data-composer-card') >= 0 ? [card] : []

  const reloaded = loadPlugin(local)
  const applied = applyPlugin(reloaded, local, makeSessions())
  const PetX = prepare(applied.registrations.find((r) => r.id === 'pet').component)
  PetX.render({})
  local.flushFrames()
  const transform = styleOf(petOf(PetX.render({}))).transform
  check('stays anchored on [data-composer-card] even when editor is non-editable',
    transform.indexOf('395px') > 0, transform)
}

{
  // Switching Sessions must not move the pet horizontally when the composer card
  // stays in the same place (regression: preferredX stored centre `x + size/2`
  // but restingPosition treated it as left edge, causing a 28px shift, and a
  // transient null anchor on switch caused a slide from the window's right edge).
  const local = makeEnv()
  local.storage.set('dsh-desk-pet.settings', JSON.stringify({}))
  local.React = makeReact()
  local.document.body = { nodeType: 1, activeElement: null }
  globalThis.window = local.window
  globalThis.document = local.document

  const card = {
    parentElement: null,
    classList: { contains: () => false },
    hasAttribute: (name) => name === 'data-composer-card',
    getBoundingClientRect: () => CARD,
  }
  const editor = {
    parentElement: card,
    classList: { contains: () => false },
    hasAttribute: () => false,
    tagName: 'DIV',
    contains: () => false,
    getBoundingClientRect: () => EDITOR,
  }
  local.document.querySelectorAll = (selector) =>
    selector.indexOf('contenteditable') >= 0 ? [editor] : []

  const sess = makeSessions()
  sess.publish('session-one', 10, 100)
  sess.publish('session-two', 70, 100)

  // This block only checks pose and FX wiring, so a minimal skin list is enough to
  // let the layer renderer draw its overlay.
  local.window.fetch = () =>
    Promise.resolve({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({
          skins: [
            {
              id: 'whale',
              renderer: 'layers',
              builtin: true,
              overhang: 0.18,
              name: { en: 'Deepseek(*)' },
              poses: {
                'idle-calm': {
                  body: '/dsh-desk-pet/skins/whale/files/idle-calm/body.png',
                  ahoge: '/dsh-desk-pet/skins/whale/files/idle-calm/ahoge.png',
                },
              },
            },
            { id: 'slime', renderer: 'slime', builtin: true, overhang: 0, name: { en: 'Slime' }, poses: null },
          ],
          catalog: [],
        }),
    })

  const reloaded = loadPlugin(local)
  const applied = applyPlugin(reloaded, local, sess)
  const ProbeX = prepare(applied.registrations.find((r) => r.id === 'pet.session-probe').component)
  const PetX = prepare(applied.registrations.find((r) => r.id === 'pet').component)

  ProbeX.render({ sessionId: 'session-one' })
  local.flushFrames()
  const before = styleOf(petOf(PetX.render({}))).transform

  // Switch to another session with a different pressure level (calm -> anxious).
  ProbeX.render({ sessionId: 'session-two' })
  local.flushFrames()
  const after = styleOf(petOf(PetX.render({}))).transform

  check('switching sessions with different pressure keeps exact pet position',
    before === after, before + ' vs ' + after)

  // Session running state toggles pose between working-calm / working-stressed
  // by context pressure, and returns to idle-<level> when done.
  sess.summary.byId['session-two'] = { id: 'session-two', running: true }
  sess.notifyList()
  // Let the skin fetch settle so the layer renderer has artwork to draw over.
  expand(PetX.render({}))
  await new Promise((resolve) => setTimeout(resolve, 0))
  const workingTree = expand(PetX.render({}))
  const workingPet = petOf(workingTree)
  check('running session at high context switches pet pose to working-stressed',
    workingPet.props['data-pet-pose'] === 'working-stressed', workingPet.props['data-pet-pose'])
  const workingFx = findAll(workingTree, (n) => n.props && n.props['data-pet-fx'])[0]
  check('working pose renders pressure-tiered pixel FX overlay',
    !!workingFx && workingFx.props['data-pet-fx'] === 'anxious',
    workingFx && workingFx.props['data-pet-fx'])

  // Switch to low-pressure running session -> working-calm pose.
  sess.summary.byId['session-one'] = { id: 'session-one', running: true }
  ProbeX.render({ sessionId: 'session-one' })
  const calmWorkPet = petOf(PetX.render({}))
  check('running session at low context switches pet pose to working-calm',
    calmWorkPet.props['data-pet-pose'] === 'working-calm', calmWorkPet.props['data-pet-pose'])

  // Return to session-two and stop running -> idle-anxious.
  sess.summary.byId['session-two'] = { id: 'session-two', running: false }
  ProbeX.render({ sessionId: 'session-two' })
  const idlePet = petOf(PetX.render({}))
  check('idle session switches pet pose back to idle-<level>',
    idlePet.props['data-pet-pose'] === 'idle-anxious', idlePet.props['data-pet-pose'])

  // Auto-mirror on left side: default right-side placement is unflipped,
  // dragging to the left half of the card flips horizontally.
  check('pet on right half of composer is not mirrored',
    idlePet.props['data-pet-flipped'] === 'false', idlePet.props['data-pet-flipped'])
  const el = { getBoundingClientRect: () => CARD, setPointerCapture() {}, releasePointerCapture() {} }
  idlePet.props.ref.current = el
  local.fire('window', 'keydown', { key: 'Control', ctrlKey: true })
  const activePet = petOf(PetX.render({}))
  activePet.props.onPointerDown({
    button: 0, pointerId: 31, clientX: 850, clientY: 560,
    currentTarget: el, preventDefault() {}, stopPropagation() {},
  })
  activePet.props.onPointerMove({ pointerId: 31, clientX: 250, clientY: 560 })
  const leftTree = expand(PetX.render({}))
  const leftPet = petOf(leftTree)
  const mirrorNode = findAll(leftTree, (n) => n.props && n.props.className === 'dsh-desk-pet__mirror')[0]
  check('moving pet to left half of composer mirrors it horizontally',
    leftPet.props['data-pet-flipped'] === 'true' && styleOf(mirrorNode).transform === 'scaleX(-1)',
    leftPet.props['data-pet-flipped'] + ' / ' + styleOf(mirrorNode).transform)
  leftPet.props.onPointerUp({ pointerId: 31, currentTarget: el })
  local.fire('window', 'keyup', { key: 'Control' })
}

// ---------------------------------------------------------------------------
// Dropping the pet: it settles onto the card at the column it was released in
// ---------------------------------------------------------------------------

console.log('')
console.log('drag settling and flight')

// Sets up a page whose editor sits in `cardRect`, renders the probe and pet.
function mountForDrag(cardRect, editorRect, settings = {}) {
  const local = makeEnv()
  local.storage.set('dsh-desk-pet.settings', JSON.stringify({ skin: 'slime', size: 56, ...settings }))
  local.React = makeReact()
  local.document.body = { nodeType: 1, activeElement: null }
  local.window.matchMedia = () => ({ matches: false })
  globalThis.window = local.window
  globalThis.document = local.document

  const card = {
    parentElement: null,
    classList: { contains: () => false },
    getBoundingClientRect: () => cardRect,
  }
  const editor = {
    parentElement: card,
    classList: { contains: () => false },
    tagName: 'DIV',
    contains: () => false,
    getBoundingClientRect: () => editorRect,
  }
  local.document.querySelectorAll = (selector) =>
    selector.indexOf('contenteditable') >= 0 ? [editor] : []

  const reloaded = loadPlugin(local)
  const applied = applyPlugin(reloaded, local, makeSessions())
  const ProbeX = prepare(applied.registrations.find((r) => r.id === 'pet.session-probe').component)
  const PetX = prepare(applied.registrations.find((r) => r.id === 'pet').component)
  ProbeX.render({ sessionId: 'session-drag' })
  local.runFrames()

  const element = {
    getBoundingClientRect: () => cardRect,
    setPointerCapture() {},
    releasePointerCapture() {},
  }

  const panel = prepare(applied.registrations.find(r => r.slot === 'settings.section' && r.id === 'pet').component)
  return { env: local, Pet: PetX, element, fire: local.fire, panel }
}

function petTransform(PetX) {
  return styleOf(petOf(PetX.render({}))).transform
}

function xOf(transform) {
  return Number((transform.match(/translate3d\((-?[\d.]+)px,/) || [])[1])
}

function yOf(transform) {
  return Number((transform.match(/translate3d\(-?[\d.]+px,(-?[\d.]+)px/) || [])[1])
}

// Lifts the pet by its centre, moves it to (toX, toY), and releases. Returns the
// handles plus the pet so the caller can inspect the flight.
function throwTo(setup, toX, toY, opts) {
  const { Pet, element, fire, env } = setup
  const pet = petOf(Pet.render({}))
  pet.props.ref.current = element
  fire('window', 'keydown', { key: 'Control', ctrlKey: true })
  Pet.render({})

  const interactive = petOf(Pet.render({}))
  const startX = xOf(petTransform(Pet))
  const startY = yOf(petTransform(Pet))
  const grabX = startX + 28
  const grabY = startY + 28

  interactive.props.onPointerDown({
    button: 0, pointerId: 9, clientX: grabX, clientY: grabY,
    currentTarget: element, preventDefault() {}, stopPropagation() {},
  })
  // A deliberate move, so the release has a velocity sample.
  env.advance(16)
  interactive.props.onPointerMove({
    pointerId: 9, clientX: toX + 28, clientY: toY + 28,
  })
  if (opts && opts.holdMs) env.advance(opts.holdMs)
  if (opts?.lost) interactive.props.onLostPointerCapture({ type:'lostpointercapture', pointerId:9, currentTarget:element })
  else interactive.props.onPointerUp({ pointerId: 9, currentTarget: element })
  return setup
}

{
  const moving = { ...CARD }
  const setup = mountForDrag(moving, EDITOR)
  throwTo(setup, 500, 120, { holdMs: 400 })
  moving.top -= 40
  moving.bottom -= 40
  setup.fire('window', 'resize', {})
  setup.env.runFrames(3)
  setup.Pet.render({})
  setup.env.runFrames()
  const after = petTransform(setup.Pet)
  check('flight survives a moving composer', yOf(after) === 504, after)
}

{
  // A slow release (held still before letting go) is a drop, not a throw: the pet
  // falls and settles on the card.
  const setup = mountForDrag(CARD, EDITOR)
  throwTo(setup, 500, 120, { holdMs: 400 })
  // Let the flight run to completion.
  setup.env.runFrames()
  const settled = petTransform(setup.Pet)
  check('a slow release drops onto the card', yOf(settled) === 544, settled)
}

{
  const setup = mountForDrag(CARD, EDITOR)
  const view = () => petOf(setup.Pet.render({}))
  const phase = () => view().props['data-pet-pose']
  throwTo(setup, 500, 100)
  const phases = new Set([phase()])
  check('an upward flick rises without CSS lag', phase() === 'rising' && styleOf(view()).transition === 'none')
  for (let i=0; i<250 && setup.env.runFrames(1); i++) phases.add(phase())
  check('a throw descends, cushions the landing and returns to idle',
    [...phases].join(',') === 'rising,falling,landing,idle-calm', [...phases].join(','))
  throwTo(setup, 500, 100, {holdMs:400})
  check('a held release starts falling directly', phase() === 'falling')
  view().props.onPointerDown({button:0,pointerId:10,clientX:528,clientY:128,currentTarget:setup.element,preventDefault(){},stopPropagation(){}})
  setup.env.runFrames(3)
  check('a mid-air catch cancels momentum', phase()==='grabbed' && yOf(petTransform(setup.Pet))===100)
  view().props.onPointerUp({pointerId:10,currentTarget:setup.element})
  setup.env.runFrames()
  check('releasing a catch settles without a pat', phase()==='idle-calm' && yOf(petTransform(setup.Pet))===544)
  throwTo(setup, 620, 140, {lost:true})
  setup.env.runFrames()
  check('lost capture drops without throwing or getting stuck', phase()==='idle-calm' && xOf(petTransform(setup.Pet))===620)
}

{
  const setup = mountForDrag(CARD, EDITOR)
  const {Pet, panel, env} = setup
  const point = () => petTransform(Pet)
  const initial = point()
  chooseTab(panel, 'preferences')
  const setting = key => findAll(panel.render({}), n => n.props?.['data-setting'] === key)[0]
  const toggle = (key,checked) => key==='snapToSurface'?setting('placement').props.onChange({target:{value:checked?'composer':'free'}}):setting(key).props.onChange({target:{checked}})
  const reset = () => findAll(panel.render({}), n => n.props?.['data-action'] === 'reset-position')[0].props.onClick()
  throwTo(setup, 350, 544)
  env.runFrames()
  check('adjusting along the edge does not launch the pet', xOf(point()) === 350)
  reset()
  point()
  check('reset restores the initial column when docked', point() === initial)
  toggle('physicsMotion', false)
  toggle('snapToSurface', false)
  point()
  check('detaching keeps the current location and hides bounce settings', point()===initial && !setting('physicsMotion'))
  toggle('snapToSurface',true)
  point()
  check('reattaching remembers throw preference', !setting('physicsMotion').props.checked)
  toggle('physicsMotion', true)
  toggle('snapToSurface', false)
  point()
  throwTo(setup, 415, 165)
  env.runFrames()
  env.fire('window','resize',{})
  env.runFrames()
  check('free placement stays at release through resize', xOf(point()) === 415 && yOf(point()) === 165)
  toggle('snapToSurface',true)
  point()
  check('reattaching returns to the composer', yOf(point()) === 544)
  throwTo(setup, 450, 150)
  env.runFrames(2)
  reset()
  point()
  env.runFrames()
  check('reset stops a throw and returns to the original column', point() === initial)
}

for (const settings of [{physicsMotion:false},{basicMode:true},{animations:false}]) {
  const setup = mountForDrag(CARD, EDITOR, settings)
  throwTo(setup,500,100)
  check('immediate placement with '+JSON.stringify(settings),
    yOf(petTransform(setup.Pet))===544 && petOf(setup.Pet.render({})).props['data-pet-pose']==='idle-calm')
}

{
  // While flying the pet is not yet on the card: it has to travel down.
  const setup = mountForDrag(CARD, EDITOR)
  throwTo(setup, 500, 100)
  // One step only: the pet must still be above its resting place.
  setup.env.runFrames(1)
  const inFlight = petTransform(setup.Pet)
  check('the pet is still in the air right after release', yOf(inFlight) < 544, inFlight)
}

{
  // Bouncing: the pet must leave the surface again after first contact instead of
  // sticking to it. Track y across the whole flight and look for a downward move
  // that is followed by an upward one while already at contact height.
  const setup = mountForDrag(CARD, EDITOR)
  throwTo(setup, 500, 100)
  const heights = []
  for (let i = 0; i < 400; i++) {
    setup.env.runFrames(1)
    heights.push(yOf(petTransform(setup.Pet)))
    if (heights.length > 20 && heights[heights.length - 1] === heights[heights.length - 2] &&
        heights[heights.length - 1] === heights[heights.length - 3]) {
      break
    }
  }
  const contact = 544
  let touched = false
  let rebounded = false
  for (let i = 0; i < heights.length; i++) {
    if (heights[i] >= contact - 0.5) touched = true
    if (touched && heights[i] < contact - 2) rebounded = true
  }
  check('the pet bounces on landing rather than sticking', rebounded,
    JSON.stringify(heights.slice(-14)))
}

{
  // A fast flick to the left carries horizontal momentum: the pet lands left of
  // where it was released.
  const setup = mountForDrag(CARD, EDITOR)
  const { Pet, element, fire, env } = setup
  const pet = petOf(Pet.render({}))
  pet.props.ref.current = element
  fire('window', 'keydown', { key: 'Control', ctrlKey: true })
  Pet.render({})

  const interactive = petOf(Pet.render({}))
  const startX = xOf(petTransform(Pet))
  interactive.props.onPointerDown({
    button: 0, pointerId: 11, clientX: startX + 28, clientY: 500,
    currentTarget: element, preventDefault() {}, stopPropagation() {},
  })
  // Two quick samples far apart: a genuine flick.
  env.advance(16)
  interactive.props.onPointerMove({ pointerId: 11, clientX: 700, clientY: 400 })
  env.advance(16)
  interactive.props.onPointerMove({ pointerId: 11, clientX: 500, clientY: 300 })
  interactive.props.onPointerUp({ pointerId: 11, currentTarget: element })

  env.runFrames()
  const landedX = xOf(petTransform(Pet))
  check('a flick carries the pet past the release point', landedX < 500, String(landedX))
}

{
  // Dropped near the card's left edge, it keeps that column.
  const setup = mountForDrag(CARD, EDITOR)
  throwTo(setup, 228, 560, { holdMs: 400 })
  setup.env.runFrames()
  const leftX = xOf(petTransform(setup.Pet))
  check('a drop near the left edge stays on the left', leftX <= 260, String(leftX))
}

{
  // Dropped near the card's right edge, it keeps that column instead of always
  // returning to one fixed fraction.
  const setup = mountForDrag(CARD, EDITOR)
  throwTo(setup, 900, 560, { holdMs: 400 })
  setup.env.runFrames()
  const rightX = xOf(petTransform(setup.Pet))
  check('a drop near the right edge stays on the right', rightX >= 850, String(rightX))
}

{
  // Dropped beyond the card's right end, it clamps onto the surface.
  const setup = mountForDrag(CARD, EDITOR)
  throwTo(setup, 1150, 560, { holdMs: 400 })
  setup.env.runFrames()
  const clampedX = xOf(petTransform(setup.Pet))
  check('a drop beyond the card clamps onto it', clampedX <= 940 && clampedX >= 800, String(clampedX))
}

{
  // A runaway animation loop would freeze the page. Prove the flight terminates:
  // the frame queue must drain on its own, well inside the step cap.
  const setup = mountForDrag(CARD, EDITOR)
  throwTo(setup, 900, 120)
  const steps = setup.env.runFrames(2000)
  check('the flight loop terminates instead of spinning forever', steps > 0 && steps < 2000, String(steps))
  check('no animation frames are left pending after landing', setup.env.frames.length === 0,
    String(setup.env.frames.length))
}

{
  // The same must hold for a plain drop and for a throw into the far edge.
  const drop = mountForDrag(CARD, EDITOR)
  throwTo(drop, 400, 560, { holdMs: 400 })
  const dropSteps = drop.env.runFrames(2000)
  check('a drop also terminates', dropSteps > 0 && dropSteps < 2000, String(dropSteps))
}

{
  // With reduced motion the pet is placed directly, with no flight.
  const local = makeEnv()
  local.storage.set('dsh-desk-pet.settings', JSON.stringify({}))
  local.React = makeReact()
  local.document.body = { nodeType: 1, activeElement: null }
  local.window.matchMedia = (query) => ({ matches: query.indexOf('reduce') >= 0 })
  globalThis.window = local.window
  globalThis.document = local.document
  const card = {
    parentElement: null,
    classList: { contains: () => false },
    getBoundingClientRect: () => CARD,
  }
  const editor = {
    parentElement: card,
    classList: { contains: () => false },
    tagName: 'DIV',
    contains: () => false,
    getBoundingClientRect: () => EDITOR,
  }
  local.document.querySelectorAll = (s) => (s.indexOf('contenteditable') >= 0 ? [editor] : [])
  const reloaded = loadPlugin(local)
  const applied = applyPlugin(reloaded, local, makeSessions())
  const ProbeX = prepare(applied.registrations.find((r) => r.id === 'pet.session-probe').component)
  const PetX = prepare(applied.registrations.find((r) => r.id === 'pet').component)
  ProbeX.render({ sessionId: 'reduced' })
  local.runFrames()
  // With reduced motion, no animation frames should be pending after placement.
  check('reduced motion schedules no flight frames', local.frames.length === 0, String(local.frames.length))
}

// Restore the first environment for the remaining checks.
globalThis.window = env.window
globalThis.document = env.document

console.log('')
console.log('settings surface')

function chooseTab(panel, key) {
  let tree = expand(panel.render({}))
  if (key !== 'preferences' && !findAll(tree,n=>n.props?.['data-action']==='tab-'+key).length) {
    findAll(tree,n=>n.props?.['data-action']==='tab-skins')[0].props.onClick()
    tree = expand(panel.render({}))
  }
  findAll(tree, n => n.props?.['data-action'] === 'tab-' + key)[0].props.onClick()
}
chooseTab(Settings, 'preferences')
const settingsTree = Settings.render({})
const slider = findAll(settingsTree, (n) => n.props && n.props.type === 'range')[0]
const thresholdInputs = findAll(settingsTree, (n) => n.props && n.props.type === 'number')
const toggles = findAll(settingsTree, (n) => n.props && n.props.type === 'checkbox')
const resetThresholds = findAll(settingsTree, (n) => n.props && n.props['data-action'] === 'reset-thresholds')[0]
const resetPosition = findAll(settingsTree, (n) => n.props && n.props['data-action'] === 'reset-position')[0]

check('size slider is present and bounded up to 512', !!slider && slider.props.min === 32 && slider.props.max === 512,
  slider && JSON.stringify(slider.props))
check('three custom threshold inputs are present', thresholdInputs.length === 3, String(thresholdInputs.length))
check('all fifteen global switches are labelled', toggles.length === 15 &&
  toggles.every(n => n.props.role === 'switch' && n.props['aria-label'] && !n.props.disabled))
check('six preference groups include animation and diagnostics',
  findAll(settingsTree, n => n.props?.className === 'dp-group').length === 6)
const settingToggle = name => toggles.find(n => n.props['data-setting'] === name)
for (const key of ['passThrough', 'notifyOnComplete', 'notifyWhenFocused', 'autonomous', 'nap', 'pointerReaction', 'decorations', 'basicMode', 'chatter', 'physicsMotion']) {
  check(key + ' default', settingToggle(key)?.props.checked === (!['basicMode', 'chatter','notifyWhenFocused'].includes(key)))
}
const motionSelect = () => findAll(Settings.render({}),n=>n.props?.['data-setting']==='motionStyle')[0]
const changeMotion = value => motionSelect().props.onChange({target:{value}})
const petAttrs = () => petOf(Pet.render({})).props
check('gentle motion is the default',motionSelect().props.value==='gentle' && petAttrs()['data-pet-motion']==='gentle')
changeMotion('lively')
settingToggle('decorations').props.onChange({target:{checked:false}})
check('effects can stop independently of animation',petAttrs()['data-pet-motion']==='lively' &&
  petAttrs()['data-pet-animated']==='true' && petAttrs()['data-pet-fx-enabled']==='false')
changeMotion('still')
check('still mode persists using the legacy animation switch',motionSelect().props.value==='still' &&
  JSON.parse(env.storage.get('dsh-desk-pet.settings')).animations===false && petAttrs()['data-pet-physics']==='false')
changeMotion('gentle')
check('changing style preserves decoration preference',petAttrs()['data-pet-fx-enabled']==='false')
settingToggle('decorations').props.onChange({target:{checked:true}})
const testNotifyBtn = findAll(settingsTree, (n) => n.props && n.props['data-action'] === 'test-notify')[0]
check('test notification button is present when notifications are on', !!testNotifyBtn)
check('reset thresholds and reset position buttons are present', !!resetThresholds && !!resetPosition)

// Raw placement diagnostics block was removed from the settings page.
const diag = findAll(settingsTree, (n) => n.type === 'pre')[0]
check('settings no longer renders a raw diagnostics block', !diag)

// Custom thresholds persist and update the live pet level immediately.
sessions.publish('session-threshold-test', 45, 100)
Probe.render({ sessionId: 'session-threshold-test' })
check('45% is full under default thresholds (15/60/85)', petOf(Pet.render({})).props['data-pet'] === 'full')
const anxiousInput = thresholdInputs.find((n) => n.props['data-threshold'] === 'anxious')
anxiousInput.props.onChange({target:{value:'4'}})
check('partial threshold entry leaves neighbours untouched',env.window.__DSH_DESK_PET__.settings().thresholds.full===15)
anxiousInput.props.onBlur({target:{value:'4'}})
check('invalid threshold restores the previous value',env.window.__DSH_DESK_PET__.settings().thresholds.anxious===60)
anxiousInput.props.onChange({ target: { value: '40' } })
anxiousInput.props.onBlur({target:{value:'40'}})
const storedThresholds = JSON.parse(env.storage.get('dsh-desk-pet.settings') || '{}').thresholds
check('custom threshold persists', !!storedThresholds && storedThresholds.anxious === 40, JSON.stringify(storedThresholds))
check('45% switches live to anxious after lowering anxious threshold to 40',
  petOf(Pet.render({})).props['data-pet'] === 'anxious', petOf(Pet.render({})).props['data-pet'])
resetThresholds.props.onClick()
check('restoring default thresholds returns 45% to full', petOf(Pet.render({})).props['data-pet'] === 'full')

const toggle = settingToggle('passThrough')

// Turning mouse-through off from settings persists and flips the behaviour.
toggle.props.onChange({ target: { checked: false } })
const storedAfter = JSON.parse(env.storage.get('dsh-desk-pet.settings') || '{}')
check('settings write persists mouse-through off', storedAfter.passThrough === false, JSON.stringify(storedAfter))
const petAfterToggle = petOf(Pet.render({}))
check('turning mouse-through off makes the pet clickable', styleOf(petAfterToggle).pointerEvents === 'auto',
  styleOf(petAfterToggle).pointerEvents)

// Size changes apply live and clamp up to 512.
slider.props.onChange({ target: { value: '999' } })
const clamped = JSON.parse(env.storage.get('dsh-desk-pet.settings') || '{}')
check('size clamps to the maximum (512)', clamped.size === 512, JSON.stringify(clamped))

{
  // Regression: Cordis ReflectService throws when `apply(ctx)` reads a service
  // property not declared in `inject` (such as `ctx.locale`). Verify the plugin
  // activates cleanly under a strict Proxy context.
  const local = makeEnv()
  local.React = makeReact()
  globalThis.window = local.window
  globalThis.document = local.document
  const reloaded = loadPlugin(local)
  const dictionaries = {}
  let language = 'en-US'
  let changed
  let settingsComponent
  const declared = new Set(reloaded.inject || [])
  const regs = []
  const baseCtx = {
    slots: {
      inject(slot, fn) {
        return fn()
      },
      register(meta, component) {
        if (meta.name === 'settings.section') settingsComponent = component
        regs.push(meta)
        return () => {}
      },
    },
    effect(fn) {
      fn()
    },
    inject(deps, fn) {
      if (deps.includes('locale')) {
        fn({ locale: {
          getLocale: () => ({ locale: language }),
          register(ns, tag, entries) { dictionaries[tag] = entries },
          subscribe(listener) { changed = listener; return () => {} },
        } })
      }
    },
  }
  const strictCtx = new Proxy(baseCtx, {
    get(target, prop, receiver) {
      if (prop in target || typeof prop === 'symbol') return Reflect.get(target, prop, receiver)
      if (!declared.has(prop)) {
        throw new Error('cannot get property "' + String(prop) + '" without inject')
      }
      return undefined
    },
  })
  let threw = null
  try {
    reloaded.apply(strictCtx)
  } catch (err) {
    threw = err
  }
  const { en, zh } = dictionaries
  const placeholders = text => (text.match(/\{\w+\}/g) || []).sort().join()
  check('Companion branding covers both locales without changing internal identifiers',
    en['section.title']==='Companion' && zh['section.title']==='伙伴' &&
    en['skin.store']==='Companion store' && zh['skin.store']==='伙伴商店' &&
    !Object.values(en).some(value=>/\b(?:pets?|skins?)\b/i.test(value)) &&
    !Object.values(zh).some(value=>/皮肤|桌宠|宠物/.test(value)))
  check('both languages have matching keys and parameters',
    Object.keys(en).length === Object.keys(zh).length &&
    Object.keys(en).every(key => !!zh[key] && placeholders(en[key]) === placeholders(zh[key]) && !/\p{Script=Han}/u.test(en[key])))
  const ui = prepare(settingsComponent)
  const content = () => JSON.stringify(expand(ui.render({})))
  local.document.documentElement = { lang: 'zh' }
  check('English DSH overrides Chinese browser for names and controls',
    content().includes('Deepseek(*)') && content().includes('Settings'))
  language = 'zh-CN'
  local.document.documentElement.lang = 'en'
  changed()
  check('live language change updates labels and skin names together',
    content().includes('Deepseek(*)') && content().includes('伙伴设置'))
  check('activates cleanly under strict Cordis proxy without uninjected service reads',
    threw === null && regs.some((r) => r.name === 'shell.overlay' && r.id === 'pet'),
    threw ? threw.message : JSON.stringify(regs.map((r) => r.name)))
}
slider.props.onChange({ target: { value: '1' } })
check('size clamps to the minimum', JSON.parse(env.storage.get('dsh-desk-pet.settings')).size === 32)

console.log('')
console.log('skin registry')

{
  // The built-in list is available before any Host response arrives, so the pet
  // never renders an empty picker while the skin route is still in flight.
  chooseTab(Settings, 'installed')
  const skinsTree = expand(Settings.render({}))
  const cards = findAll(skinsTree, (n) => n.props && n.props['data-skin'] !== undefined && n.props.onClick)
  const ids = cards.map((n) => n.props['data-skin'])
  check('the picker lists the built-in skins without a Host response',
    ids.indexOf('whale') >= 0 && ids.indexOf('slime') >= 0, JSON.stringify(ids))
  check('exactly one built-in skin is marked active',
    cards.filter((n) => n.props['data-skin-active'] === 'true').length === 1,
    JSON.stringify(cards.filter((n) => n.props['data-skin-active'] === 'true').map((n) => n.props['data-skin'])))

  // A Host failure must degrade to the built-ins rather than blank the panel.
  const failing = makeEnv()
  failing.React = makeReact()
  failing.window.fetch = () => Promise.reject(new Error('offline'))
  globalThis.window = failing.window
  globalThis.document = failing.document
  const offlinePlugin = loadPlugin(failing)
  const offlineApplied = applyPlugin(offlinePlugin, failing, makeSessions())
  const OfflineSettings = prepare(
    offlineApplied.registrations.find((r) => r.slot === 'settings.section' && r.id === 'pet').component
  )
  const offlinePanel = prepare(offlineApplied.registrations.find(r => r.slot === 'shell.overlay').component)
  offlinePanel.render({})
  await new Promise(resolve => setTimeout(resolve, 0))
  check('failed Host still renders a vector pet', !!svgOf(expand(offlinePanel.render({}))))
  const offlineIds = findAll(expand(OfflineSettings.render({})), (n) => n.props && n.props['data-skin'] !== undefined)
    .map((n) => n.props['data-skin'])
  check('a failing skin route still lists the built-ins',
    offlineIds.indexOf('whale') >= 0 && offlineIds.indexOf('slime') >= 0, JSON.stringify(offlineIds))
  globalThis.window = env.window
  globalThis.document = env.document
}

{
  // A downloaded skin arrives from the Host with asset paths rooted at the bare
  // route segment. Under a sub-path deployment those must be re-rooted at the
  // mount prefix, or every sprite 404s.
  await (async () => {
    const local = makeEnv()
    local.React = makeReact()
    local.document.baseURI = 'http://localhost/app/x/'
    const fakeFetch = () =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            skins: [
              {
                id: 'whale',
                renderer: 'layers',
                builtin: true,
                overhang: 0.18,
                name: { en: 'Deepseek(*)' },
                preview: '/dsh-desk-pet/skins/whale/files/idle-calm/body.png',
                poses: null,
              },
              {
                id: 'hoodie',
                renderer: 'layers',
                builtin: false,
                overhang: 0.18,
                name: { en: 'Claude(Deepseek)' },
                preview: '/dsh-desk-pet/skins/hoodie/files/preview.png',
                poses: {
                  'idle-calm': { body: '/dsh-desk-pet/skins/hoodie/files/idle-calm/body.png' },
                },
              },
            ],
            catalog: [],
          }),
      })
    local.window.fetch = fakeFetch
    globalThis.window = local.window
    globalThis.document = local.document
    const prefixed = loadPlugin(local)
    const applied = applyPlugin(prefixed, local, makeSessions())
    const PrefixedSettings = prepare(
      applied.registrations.find((r) => r.slot === 'settings.section' && r.id === 'pet').component
    )
    // The picker loads the catalogue in an effect; let the fetch settle first.
    expand(PrefixedSettings.render({}))
    await new Promise((resolve) => setTimeout(resolve, 0))
    const tree = expand(PrefixedSettings.render({}))
    const hoodieThumb = findAll(tree, (n) => n.type === 'img' && String(n.props.src || '').indexOf('hoodie') >= 0)[0]
    check('skin asset paths are re-rooted at the mount prefix',
      !!hoodieThumb && hoodieThumb.props.src.indexOf('/app/x/dsh-desk-pet/') === 0,
      hoodieThumb ? hoodieThumb.props.src : 'no hoodie thumb')
    globalThis.window = env.window
    globalThis.document = env.document
  })()
}

console.log('')
console.log('bundled whale pat alternatives')
{
  const local=makeEnv()
  local.React=makeReact()
  const whale=JSON.parse(fs.readFileSync(path.join(here,'assets/skins/whale/manifest.json'),'utf8'))
  local.window.fetch=async()=>({ok:true,json:async()=>({skins:[{...whale,source:'bundled'}]})})
  globalThis.window=local.window
  globalThis.document=local.document
  const app=applyPlugin(loadPlugin(local),local,makeSessions())
  const panel=prepare(app.registrations.find(r=>r.slot==='settings.section').component)
  const render=()=>expand(panel.render({}))
  const action=key=>findAll(render(),n=>n.props?.['data-action']===key)[0]
  render()
  await new Promise(resolve=>setTimeout(resolve,0))
  action('preview-toggle').props.onClick()
  action('preview-pose').props.onChange({target:{value:'petted'}})
  check('bundled pat shows alternatives and a repeat sequence',!!action('preview-choices') && !!action('preview-repeat'))
  const frames=[]
  for(let i=0;i<6;i++){
    action('preview-sequence').props.onClick()
    frames.push(findAll(render(),n=>n.props?.['data-pet-pose']==='petted')[0]?.props['data-pet-frame'])
  }
  check('six separate pats alternate hearts and stars while retaining the pat event',
    frames.every((key,i)=>['petted','celebrating'].includes(key) && key!==frames[i-1]),frames)
  action('pose-override').props.onChange({target:{value:'reading'}})
  check('fixed pat hides alternatives and repeat controls',!action('preview-choices')&&!action('preview-repeat'))
  globalThis.window=env.window
  globalThis.document=env.document
}

console.log('optional skin download')
{
  const local = makeEnv()
  local.React = makeReact()
  local.document.baseURI = 'https://host.test/app/x/'
  const item = JSON.parse(fs.readFileSync(path.join(here, 'assets/skins/catalog.json'), 'utf8')).skins.find(s => s.id === 'sakiko')
  let failList = false, installed = false, offline = true, downloads = 0, imported = false, single = null, requests = 0
  const tick = () => new Promise(resolve => setTimeout(resolve, 0))
  local.window.fetch = async (url, options) => {
    if (!url.startsWith('/app/x/dsh-desk-pet/')) throw Error('unexpected request ' + url)
    if (url.endsWith('/skins') && failList) throw Error('offline')
    if (url.endsWith('/skins')) requests++
    if (url.endsWith('/skins/import')) {
      if (options.body.has('pet.png')) {
        single = JSON.parse(await options.body.get('manifest.json').text())
        return { ok: true, json: async () => ({ skin: single }) }
      }
      imported = options.body instanceof FormData && options.body.has('manifest.json') &&
        options.body.has('poses/art.png') && !options.body.has('extra.png')
      return { ok: imported, json: async () => ({ skin: { id: 'local-test' } }) }
    }
    if (url.endsWith('/skins/download')) {
      downloads++
      if (offline) throw Error('offline')
      installed = options.method === 'POST' && JSON.parse(options.body).id === item.id
    }
    if (url.endsWith('/skins/download') && installed) {
      failList=true
      return {ok:true,json:async()=>({skin:{...item,source:'user',fromStore:true,poses:{'idle-calm':{body:'ok.png'}}}})}
    }
    if (options.method === 'DELETE') installed = false
    const skins = [{ id: 'whale', source: 'bundled', builtin: false,
      poses: { petted:{body:'pat.png'}, reading: { body: 'book.png', fxL: 'page.png' } },
      motion: { sequences:{petted:{fps:3,loop:['reading'],repeat:['petted'] }},bindings:{compacting:'reading'}, strips: { reading: { layer: 'fxL', frames: 16, fps: 7 } } } }]
    if (single) skins.push(single)
    if (imported) skins.push({ id: 'local-test', source: 'user', name: { en: 'Local' }, speech:{en:{hello:'From pack'},zh:{hello:'皮肤预设'}} })
    if (installed) skins.push({ id: item.id, source: 'user', name: item.name, poses: { 'idle-calm': { body: '/dsh-desk-pet/skins/sakiko/files/idle-calm.png' } } })
    return { ok: true, json: async () => ({ skins, catalog: [{ ...item, installed, update:installed }] }) }
  }
  globalThis.window = local.window
  globalThis.document = local.document
  const app = applyPlugin(loadPlugin(local), local, makeSessions())
  const panel = prepare(app.registrations.find(r => r.slot === 'settings.section').component)
  const render = () => expand(panel.render({}))
  const action = key => findAll(render(), n => n.props && n.props['data-action'] === key)[0]
  const current = () => local.window.__DSH_DESK_PET__.settings().skin
  render()
  await tick()
  check('opening the skin hub reuses the initial host request',requests===1, String(requests))
  check('skin hub groups all four skin sections',action('tab-skins').props['aria-pressed'] &&
    ['installed','store','import','mine'].every(k=>action('tab-'+k)))
  check('skin selection has no general preferences', !action('reset-position') && !action('settings-file') && !findAll(render(),n=>n.props?.['data-setting']).length)
  action('tab-preferences').props.onClick()
  check('settings tab isolates general controls', !!action('reset-position') && !action('preview-toggle') &&
    !action('tab-store') && !action('tab-import') && !action('refresh-skins') &&
    !findAll(render(),n=>n.props?.['data-setting']==='updateAlerts').length)
  const line = key => findAll(render(), n => n.props?.['data-line'] === key)[0]
  check('mouse-through defaults off', !findAll(render(), n => n.props?.['data-setting'] === 'passThrough')[0].props.checked)
  check('global preferences hide the line editor', !line('hello'))
  async function restore(settings,schema) {
    await action('settings-file').props.onChange({target:{files:[new File([JSON.stringify({plugin:'dsh-desk-pet',schema,settings})],'backup.json')]}})
  }
  async function loadPrivate(id){
    const data={plugin:'dsh-desk-pet',schema:2,settings:{skin:'whale',size:128},
      personal:[{id,role:{name:'Archive',address:'Dear',prompt:'Only after confirmation'}}]}
    await action('settings-file').props.onChange({target:{files:[new File([JSON.stringify(data)],'private.json')]}})
  }
  await loadPrivate('invalid:id')
  check('private backup rejects malformed ids',!action('restore-settings'))
  await loadPrivate('whale')
  check('private profiles require explicit opt-in',!action('include-private').props.checked)
  action('restore-settings').props.onClick()
  check('preference restore does not apply private instructions',!local.storage.get('dsh-desk-pet.role.whale'))
  await restore({skin:'whale',size:140},9)
  check('future backup schemas cannot replace preferences',!action('restore-settings'))
  let finishOldRead
  const slowRead=action('settings-file').props.onChange({target:{files:[{size:100,text:()=>new Promise(resolve=>{finishOldRead=resolve})}]}})
  await restore({skin:'missing',size:999,thresholds:{full:30,anxious:12},extra:'ignored'},1)
  finishOldRead(JSON.stringify({plugin:'dsh-desk-pet',schema:2,settings:{skin:'whale',size:60}}))
  await slowRead
  check('late backup reads cannot replace the last selected file',!!action('missing-backup-companion'))
  check('missing backup companion is disclosed before restoring',!!action('missing-backup-companion'))
  check('restore requires confirmation',!!action('restore-settings') && local.window.__DSH_DESK_PET__.settings().size!==512)
  action('restore-settings').props.onClick()
  const restored=local.window.__DSH_DESK_PET__.settings()
  check('restore migrates, clamps and drops unknown fields',restored.skin==='whale' && restored.size===512 && restored.thresholds.anxious===31 && !restored.extra)
  await restore({skin:'whale',size:128,poseOverrides:{whale:{error:'reading',thinking:'unknown',waiting:'executing'}},lines:{'whale:en:error':'First\nSecond'}},2)
  action('restore-settings').props.onClick()
  const savedPet=JSON.parse(local.storage.get('dsh-desk-pet.settings'))
  check('settings restore validates action choices and preserves alternatives',
    savedPet.poseOverrides.whale.error==='reading' && !savedPet.poseOverrides.whale.thinking &&
    savedPet.lines['whale:en:error']==='First\nSecond')
  local.window.__DSH_DESK_PET__.settings().poseOverrides.whale.error = 'thinking'
  check('nested diagnostics cannot mutate live action choices', local.window.__DSH_DESK_PET__.settings().poseOverrides.whale.error==='reading')
  check('global settings omit skin personality', !action('personality'))
  action('tab-skins').props.onClick()
  const storageWrite = local.window.localStorage.setItem
  local.window.localStorage.setItem = () => { throw Error('storage unavailable') }
  action('personality').props.onChange({ target: { value: 'quiet' } })
  check('storage failure keeps preferences and offers retry',!!action('retry-settings') && action('personality').props.value==='quiet')
  local.window.localStorage.setItem = storageWrite
  action('retry-settings').props.onClick()
  check('retry persists changes and clears the warning',!action('retry-settings') && JSON.parse(local.storage.get('dsh-desk-pet.settings')).personalities.whale==='quiet')
  check('quiet profile changes the active preset', line('hello').props.placeholder === 'I’m here.')
  action('personality').props.onChange({ target: { value: 'auto' } })
  action('tab-installed').props.onClick()
  check('phrases can be viewed when speech is off', !!line('hello')?.props.placeholder)
  action('line-language').props.onChange({ target: { value: 'zh' } })
  line('hello').props.onChange({ target: { value: '你好！' } })
  action('line-language').props.onChange({ target: { value: 'en' } })
  check('English and Chinese overrides are separate', !line('hello').props.value && line('hello').props.placeholder === 'Here I am!')
  action('line-language').props.onChange({ target: { value: 'zh' } })
  check('custom phrase persists locally', line('hello').props.value === '你好！' && JSON.parse(local.storage.get('dsh-desk-pet.settings')).lines['whale:zh:hello'] === '你好！')
  line('hello').props.onChange({target:{value:'一\n二\n三\n四\n五\n六'}})
  check('editor discloses truncated input',findAll(render(),n=>n.props?.['data-limit']==='hello').length===1)
  check('personal phrases keep at most five lines', line('hello').props.value === '一\n二\n三\n四\n五')
  findAll(render(), n=>n.props?.['data-preview-line']==='hello')[0].props.onClick()
  check('local preview shows all alternatives with speech off', findAll(render(), n=>n.props?.className==='dsh-desk-pet__speech').length===5)
  check('diagnostics omit custom pet text', !local.window.__DSH_DESK_PET__.settings().lines)
  action('reset-lines').props.onClick()
  check('reset returns to the preset', !line('hello').props.value)
  action('line-language').props.onChange({target:{value:'en'}})
  check('reset and undo are scoped to one language',!action('undo-lines') && line('error').props.value==='First\nSecond')
  action('line-language').props.onChange({target:{value:'zh'}})
  action('undo-lines').props.onClick()
  check('undo restores the full list',line('hello').props.value.split('\n').length===5)
  line('hello').props.onChange({target:{value:'x'.repeat(31)+'🐟'}})
  check('line limit never splits a surrogate pair',line('hello').props.value==='x'.repeat(31))
  action('reset-lines').props.onClick()
  action('tab-installed').props.onClick()
  await tick()
  action('preview-toggle').props.onClick()
  check('action editor has no second skin selector',!action('preview-skin'))
  const options = findAll(action('preview-pose'), n => n.type === 'option')
  check('preview lists every action', options.length === 19)
  action('preview-pose').props.onChange({target:{value:'petted'}})
  const previewFrame = () => findAll(render(), n=>n.props?.['data-pet-frame'])[0].props['data-pet-frame']
  action('preview-sequence').props.onClick()
  check('single pat previews only the normal loop',previewFrame()==='reading')
  action('preview-repeat').props.onClick()
  check('repeated pat uses the repeat branch without changing the active skin',previewFrame()==='petted' && current()==='whale')
  action('preview-pose').props.onChange({target:{value:'waiting'}})
  check('missing saved pose offers a way to clear it',!!action('forget-pose') && action('pose-override').props.value==='')
  action('forget-pose').props.onClick()
  check('forget only clears the missing pose', !action('forget-pose') && !local.window.__DSH_DESK_PET__.settings().poseOverrides.whale.waiting)
  action('preview-pose').props.onChange({target:{value:'error'}})
  action('pose-effect').props.onChange({target:{value:'stars'}})
  check('local effect stays on the selected event',local.window.__DSH_DESK_PET__.settings().effectOverrides.whale.error==='stars')
  action('reset-effect').props.onClick()
  check('effect reset restores the skin effect',!local.window.__DSH_DESK_PET__.settings().effectOverrides.whale)
  action('motion-seat').props.onChange({target:{value:'81'}})
  action('motion-sway').props.onChange({target:{value:'0'}})
  check('per-skin pivot and zero sway survive rerender',action('motion-seat').props.value===81 && action('motion-sway').props.value===0)
  action('preview-tour').props.onClick()
  check('routine playback leaves live companion and mapping alone',current()==='whale' && action('pose-override').props.value==='reading')
  check('restored pose also appears in the editor',action('pose-override').props.value==='reading' && !!action('preview-frame'))
  action('pose-override').props.onChange({target:{value:''}})
  action('preview-pose').props.onChange({target:{value:'celebrating'}})
  action('pose-override').props.onChange({target:{value:'reading'}})
  check('a local event choice previews the assigned strip', !!action('preview-frame'))
  action('reset-actions').props.onClick()
  check('bulk reset restores defaults without touching pivot', !action('preview-frame') && action('motion-seat').props.value===81)
  action('undo-actions').props.onClick()
  check('undo reset restores the selected event and its preview',action('pose-override').props.value==='reading' && !!action('preview-frame'))
  action('default-actions').props.onChange({target:{checked:true}})
  check('default mode pauses single-event overrides', !action('preview-frame') && !action('pose-override'))
  action('default-actions').props.onChange({target:{checked:false}})
  check('leaving default mode restores the assigned action', action('pose-override').props.value === 'reading')
  action('pose-override').props.onChange({target:{value:''}})
  check('clearing one assignment restores skin behavior', !action('preview-frame'))

  action('preview-pose').props.onChange({target:{value:'compacting'}})
  check('mapping previews the assigned clip', !!action('preview-frame'))
  action('default-actions').props.onChange({target:{checked:true}})
  check('default action switch bypasses overrides', !action('preview-frame'))
  action('default-actions').props.onChange({target:{checked:false}})
  for (const option of options) {
    const pose = option.props.value
    action('preview-pose').props.onChange({ target: { value: pose } })
    check('preview without side effects: ' + pose, current() === 'whale' && downloads === 0 &&
      findAll(render(), n => n.props?.['data-pet-pose'] === pose).length === 1)
  }
  action('preview-pose').props.onChange({ target: { value: 'reading' } })
  const pageStyle = () => findAll(render(), n => n.props?.src === 'page.png')[0].props.style
  action('preview-frame').props.onClick({ currentTarget: { value: '1' } })
  check('selecting the first tick freezes the first frame', pageStyle().animation === 'none' && pageStyle().transform === 'translateX(0%)')
  action('preview-frame').props.onChange({ target: { value: '16' } })
  check('last frame stays inside the strip', pageStyle().transform === 'translateX(-93.75%)')
  action('preview-pause').props.onClick()
  check('playing a strip clears the manual frame', !pageStyle().transform && pageStyle().animation.startsWith('dsh-strip'))
  action('preview-pause').props.onClick()
  action('preview-pose').props.onChange({target:{value:'falling'}})
  check('changing action resumes the preview', !action('preview-pause').props['aria-pressed'])
  action('preview-pose').props.onChange({target:{value:'reading'}})
  action('preview-all').props.onClick()
  const grid = findAll(render(), n => n.props?.['data-compare'])
  check('static comparison shows all poses with trigger explanations', grid.length === 19 &&
    grid.every(n => n.props.title && !n.props.title.startsWith('trigger.')))
  const gradients = findAll(grid, n => n.type === 'linearGradient' || n.type === 'radialGradient').map(n => n.props.id)
  check('side-by-side fallback poses have independent SVG colors',
    // Reading, its mapped event and Pat use the fixture's images.
    gradients.length === (19 - 3) * 3 && new Set(gradients).size === gradients.length)
  grid[10].props.onClick()
  action('preview-pause').props.onClick()
  check('comparing and pausing leaves the live skin untouched', action('preview-pose').props.value === 'reading' &&
    action('preview-pause').props['aria-pressed'] && current() === 'whale' && !downloads)
  action('preview-toggle').props.onClick()
  action('preview-toggle').props.onClick()
  check('reopened preview plays again', !action('preview-pause').props['aria-pressed'])
  action('preview-toggle').props.onClick()
  const copyId=value=>action('copy-id').props.onChange({target:{value}})
  for(const id of ['whale','sakiko','con','bad.id']){
    copyId(id)
    check('copy blocks unavailable ID '+id,action('copy-companion').props.disabled && action('copy-id').props['aria-invalid'])
  }
  copyId('my-companion_2')
  check('copy accepts a unique local ID',!action('copy-companion').props.disabled)
  copyId('')
  check('only installed pets appear initially', !action('download-skin') && !action('remove-skin'))
  action('tab-import').props.onClick()
  check('import hides settings', !action('reset-position'))
  check('maker supports all action bindings',findAll(render(), n=>n.props?.['data-bind']).length === 19)
  check('maker offers quick creation with name, image and install',
    !!action('quick-name') && !!action('quick-image') && !!action('quick-install') && !!action('create-mode'))
  check('maker offers all poses with separate export and install controls',
    findAll(render(), n => n.props?.['data-make']).length === 19 && !!action('maker-export') && !!action('maker-install'))
  check('local import offers folder and ZIP pickers', !!action('import-folder') && !!action('import-zip'))
  check('local import offers single image and offline ZIP sample', !!action('import-image') &&
    findAll(render(), n => n.props?.download === 'my-pet.zip').length === 1)
  action('tab-store').props.onClick()
  await tick()
  const filterStore = (key, value) => action('store-' + key).props.onChange({ target: { value } })
  const alerts = findAll(render(), n=>n.props?.['data-setting']==='updateAlerts')[0]
  check('skin reminders are an opt-in store control',alerts?.props.role==='switch' && !alerts.props.checked)
  alerts.props.onChange({target:{checked:true}})
  action('view-author').props.onClick()
  filterStore('search','not-present')
  action('store-reset').props.onClick()
  check('reset clears author and search together',!findAll(render(),n=>n.props?.href==='https://github.com/caticat').length && !!action('download-skin'))
  filterStore('filter', 'updates')
  check('empty update filter explains the result',findAll(render(),n=>n.props?.['data-empty']==='skin.noUpdates').length===1)
  filterStore('filter','favorites')
  check('empty favorites explains how to add companions',findAll(render(),n=>n.props?.['data-empty']==='skin.noFavorites').length===1)
  filterStore('filter','updates')
  check('updates filter hides uninstalled skins', !action('download-skin') && !!action('store-reset'))
  action('store-reset').props.onClick()
  filterStore('search', '小祥')
  check('search matches the secondary language', !!action('download-skin') && downloads === 0)
  filterStore('search', 'SAKIKO')
  const card = findAll(render(), n => n.props?.['data-catalog-skin'] === 'sakiko')[0]
  const controls = findAll(card, n => n.type === 'label' || n.props?.onClick || n.props?.onChange)
  const button = action('download-skin')
  action('favorite').props.onClick()
  filterStore('filter','favorites')
  check('favorites never download', !!action('download-skin') && !downloads)
  filterStore('filter','all')
  check('store hides settings', !action('reset-position'))
  check('catalog is passive on startup', downloads === 0 && current() === 'whale')
  check('only a dedicated button can download, never the preview or card',
    card?.type === 'div' && controls.length === 4 && button.type === 'button' &&
    button.props.type === 'button' && button.props['data-action'] === 'download-skin')
  check('catalog preview is local and mount-aware', findAll(render(), n => n.props?.src === '/app/x/dsh-desk-pet/skins/catalog-previews/files/sakiko.png').length === 1)
  action('view-sheet').props.onClick()
  check('on-demand store pose sheet leaves installation unchanged', !downloads && current()==='whale' &&
    findAll(render(), n=>n.props?.src?.endsWith('previews/sakiko-16.png')).length===1)
  findAll(render(), n=>n.props?.src?.endsWith('previews/sakiko-16.png'))[0].props.onError()
  check('failed sheet has an explicit retry',!!action('retry-sheet'))
  action('retry-sheet').props.onClick()
  check('retrying sheet never installs', !action('retry-sheet') && !downloads)
  action('tab-preferences').props.onClick()
  action('tab-skins').props.onClick()
  await tick()
  check('returning from preferences retains search but closes remote sheets',action('tab-store').props['aria-pressed'] &&
    action('store-search').props.value==='SAKIKO' && !findAll(render(),n=>n.props?.src?.endsWith('-16.png')).length)
  check('legacy bundled skin never offers removal', !action('remove-skin'))
  button.props.onClick()
  await tick()
  check('failed download keeps active skin', downloads === 1 && current() === 'whale')
  offline = false
  check('dedicated retry remains available after a failed download',!!action('retry-download'))
  action('retry-download').props.onClick()
  await tick()
  check('committed download survives offline refresh without retry',current()==='sakiko' && !!action('remove-skin') && !action('retry-download'))
  failList=false
  action('refresh-skins').props.onClick()
  await tick()
  check('successful download activates and persists Sakiko', installed && current() === 'sakiko' && JSON.parse(local.storage.get('dsh-desk-pet.settings')).skin === 'sakiko')
  const selected = findAll(render(), n => n.props?.['data-skin'] === 'sakiko' && !n.props['data-action'])
  check('installed skin has only one selected card', selected.length === 1 && selected[0].props['aria-pressed'] === true && !action('download-skin'))
  const pick = id => findAll(render(), n => n.props?.['data-skin'] === id && n.props['aria-pressed'] !== undefined)[0].props.onClick()
  action('review-update').props.onClick()
  await tick()
  check('current pet update shortcut only opens its store listing', action('store-search').props.value==='sakiko' &&
    !!action('download-skin') && downloads===2)
  filterStore('search','unrelated')
  action('tab-installed').props.onClick()
  action('show-updates').props.onClick()
  await tick()
  check('update reminders ignore stale filters',action('store-search').props.value==='' &&
    action('store-filter').props.value==='updates' && !!action('download-skin') && downloads===2)
  action('tab-installed').props.onClick()
  check('active user skin owns its remove action', action('remove-skin').props['data-skin'] === 'sakiko')
  action('remove-skin').props.onClick()
  check('remove requires separate confirmation', installed && !!action('confirm-remove'))
  action('cancel-remove').props.onClick()
  check('cancel preserves the selected skin', installed && current() === 'sakiko' && !action('confirm-remove'))
  action('remove-skin').props.onClick()
  pick('whale')
  check('bundled selection hides all remove controls', !action('remove-skin') && !action('confirm-remove') && installed)
  pick('sakiko')
  check('reselecting starts with no pending confirmation', !!action('remove-skin') && !action('confirm-remove'))
  action('remove-skin').props.onClick()
  check('removal keeps the selected card visible and personal settings by default',
    action('clear-personal').props.role==='switch' && !action('clear-personal').props.checked &&
    findAll(render(),n=>n.props?.['data-skin']==='sakiko' && n.props['aria-pressed']).length===1)
  failList = true
  action('confirm-remove').props.onClick()
  await tick()
  check('successful deletion survives a failed list reload',!findAll(render(),n=>n.props?.['data-skin']==='sakiko').length && !action('show-updates'))
  failList = false
  action('refresh-skins').props.onClick()
  check('manual refresh announces progress and prevents duplicate requests',action('refresh-skins').props['aria-busy'] && action('refresh-skins').props.disabled)
  await tick()
  check('removing active optional skin restores whale', !installed && current() === 'whale')
  action('tab-import').props.onClick()
  const picker = findAll(render(), n => n.props?.type === 'file' && !n.props.accept)[0]
  const file = (path, content) => Object.assign(new File([content], path.split('/').pop()), { webkitRelativePath: 'local-test/' + path })
  picker.props.onChange({ target: { files: [
    file('manifest.json', JSON.stringify({ poses: { 'idle-calm': { body: 'poses/art.png' } } })),
    file('poses/art.png', 'asset'), file('extra.png', 'unrelated'),
  ] } })
  await tick()
  check('folder import sends only referenced images and preserves selected pet', imported && current() === 'whale')
  check('import shortcut is scoped to the newly imported skin',action('activate-import')?.props['data-skin']==='local-test')
  action('activate-import').props.onClick()
  check('imported pet activates only on request',current()==='local-test' && !action('activate-import'))
  action('tab-installed').props.onClick()
  pick('local-test')
  action('line-language').props.onChange({target:{value:'zh'}})
  check('skin lines override personality presets',line('hello').props.placeholder==='皮肤预设')
  action('personality').props.onChange({target:{value:'focused'}})
  line('hello').props.onChange({target:{value:'私有问候\n另一句'}})
  check('personal edits stay private by default',!action('include-lines').props.checked && !!action('personal-export'))
  const publicPreview = () => JSON.stringify(findAll(render(),n=>n.props?.className==='dp-submit')[0]?.children)
  check('submission preview contains skin lines only',publicPreview().includes('皮肤预设') && !publicPreview().includes('私有问候'))
  action('include-lines').props.onChange({target:{checked:true}})
  check('explicit opt-in includes all alternatives',publicPreview().includes('私有问候') && publicPreview().includes('另一句'))
  line('hello').props.onChange({target:{value:'新问候'}})
  check('editing private phrases revokes previous submission opt-in', !action('include-lines').props.checked && !publicPreview().includes('新问候'))
  pick('whale')
  check('skin personality stays local',action('personality').props.value==='auto')
  check('local speech does not leak to another skin',!line('hello').props.value && !action('personal-export'))
  pick('local-test')
  check('returning restores this skin personality',action('personality').props.value==='focused')
  action('line-language').props.onChange({target:{value:'zh'}})
  action('reset-lines').props.onClick()
  check('reset restores the author line',!line('hello').props.value && line('hello').props.placeholder==='皮肤预设')
  pick('whale')
  action('tab-mine').props.onClick()
  check('history lookup requires a login', action('lookup-pr').props.disabled)
  await tick()
  action('submission-login').props.onChange({target:{value:item.github}})
  action('local-source').props.onChange({target:{value:'local-test'}})
  action('update-id').props.onChange({target:{value:item.id}})
  check('a selected community update offers review', !!action('review-submission'))
  item.version = '2.3.4'
  action('refresh-submissions').props.onClick()
  await tick()
  check('refreshed catalog blocks outdated update targets',!action('review-submission'))
  action('update-id').props.onChange({target:{value:item.id}})
  check('reselecting a changed release uses its new version',
    findAll(render(), n=>n.props?.['data-submission']==='version')[0]?.props.value==='2.3.5')
  action('tab-import').props.onClick()
  const imagePicker = findAll(render(), n => n.props?.type === 'file' && n.props.accept?.includes('.png'))[0]
  imagePicker.props.onChange({ target: { files: [file('鱼.png', 'asset')] } })
  await tick()
  check('single image gets a unique manifest with nine shared poses', single?.name.zh === '鱼' &&
    single.id.startsWith('pet-') && Object.keys(single.poses).length === 9 &&
    Object.values(single.poses).every(p => p.body === 'pet.png') && current() === 'whale')
  globalThis.window = env.window
  globalThis.document = env.document
}

for (const mode of ['abort', 'timeout', 'empty']) {
  const local = makeEnv()
  local.React = makeReact()
  let expire, complete, writes = 0
  local.window.setTimeout = (fn, ms) => { if (ms === 8000) expire = fn; return 1 }
  local.window.clearTimeout = () => {}
  const db = {
    transaction(_, access) {
      if (access === 'readwrite') writes++
      const tx = { objectStore: () => ({ get:()=>({}), delete:()=>({}), put:()=>({}) }) }
      if (mode === 'timeout') complete = () => tx.oncomplete()
      else queueMicrotask(() => mode === 'abort' ? tx.onabort() : tx.oncomplete())
      return tx
    }
  }
  local.window.indexedDB = { open() {
    const request = {result: db}
    queueMicrotask(() => request.onsuccess())
    return request
  } }
  const app = applyPlugin(loadPlugin(local), local)
  const panel = prepare(app.registrations.find(r=>r.slot==='settings.section').component)
  chooseTab(panel,'import')
  const render = () => expand(panel.render({}))
  const locked = () => findAll(render(), n=>n.props?.['data-action']==='clear-draft')[0].props.disabled
  check('maker waits for storage · '+mode, locked())
  const settle = () => new Promise(resolve => setTimeout(resolve,0))
  await settle()
  if (mode === 'timeout') { expire(); complete(); await settle() }
  check('maker unlocks after storage result · '+mode, !locked())
  await settle()
  check('opening maker preserves existing data · '+mode, writes===0)
  const control = id => findAll(render(), n=>n.props?.['data-action']===id)[0]
  check('reaction creation requires artwork · '+mode, control('reaction-add').props.disabled)
  const clearLabel=control('clear-draft').children[0]
  control('clear-draft').props.onClick()
  check('clear requires confirmation · '+mode,String(control('clear-draft').children[0])!==String(clearLabel))
  findAll(render(), n=>n.props?.type==='text' && n.props.maxLength===48)[0].props.onChange({target:{value:'test'}})
  render()
  await settle()
  check('editing cancels pending clear · '+mode,String(control('clear-draft').children[0])===String(clearLabel))
  check('maker writes only after successful load and edit · '+mode, writes===(mode==='empty' ? 1 : 0))
  globalThis.window = env.window
  globalThis.document = env.document
}

console.log('extended pet actions')
{
  const local = makeEnv()
  local.React = makeReact()
  const timers = new Map()
  let tid = 0
  local.window.setTimeout = (fn, ms) => {
    timers.set(++tid, { due: local.clock + ms, fn })
    return tid
  }
  local.window.clearTimeout = id => timers.delete(id)
  function advance(ms) {
    local.advance(ms)
    for (const [id, task] of Array.from(timers)) {
      if (task.due <= local.clock && timers.delete(id)) task.fn()
    }
  }
  const sessions = makeSessions()
  const oldBinding = sessions.binding.bind(sessions)
  const listeners = new Set()
  const snap = { entries: [], change: { kind: 'replace' } }
  const source = {
    getSnapshot: () => snap,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
  }
  const row = sessions.summary.byId.a = { running: false }
  sessions.publish('a', 5, 100)
  sessions.binding = id => ({ ...oldBinding(id), eventSource: source })
  function send(type, data = {}, kind = 'append') {
    const entry = { event: { type, data } }
    snap.entries.push(entry)
    snap.change = { kind, entries: [entry] }
    for (const listener of listeners) listener()
  }
  local.window.fetch = async url => url.endsWith('/pet-models') ? {ok:true,json:async()=>({owner:'whale'})} : ({ ok: true, json: async () => ({ skins: [
    { id: 'slime', kind:'slime' },
    { id: 'whale', motion: { sequences:{petted:{start:['thinking'],loop:['idle-full'],repeat:['idle-calm'],fps:4}}, pastimes: ['idle-full'], reactions:{'idle-full':[{loop:['idle-full'],effect:'steam',en:'Tea break!',zh:'喝茶！'}]}, strips: { thinking: { layer: 'fxL', frames: 16, fps: 8 } },
      durations: { petted: 2100, reading: -10 } }, poses: { 'idle-full': { body: 'snack.png' }, 'idle-calm': { body: 'calm.png' }, thinking: { body: 'think.png', tail: 'tail.png', earL: 'l.png', earR: 'r.png', fxL: 'spark.png', fxR: 'drop.png' } } },
  ] }) })
  const app = applyPlugin(loadPlugin(local, { passThrough: false }), local, sessions)
  const panel = prepare(app.registrations.find(r => r.slot === 'shell.overlay').component)
  const probe = prepare(app.registrations.find(r => r.id === 'pet.session-probe').component)
  probe.render({ sessionId: 'a' })
  await new Promise(r => setTimeout(r, 0))
  const render = () => petOf(panel.render({}))
  const expect = (pose, name) => {
    const actual = render().props['data-pet-pose']
    check(name, actual === pose, actual)
  }
  send('turn/end', { reason: { kind: 'completed' } }, 'replace')
  expect('idle-calm', 'history never triggers celebration')
  const preferences = prepare(app.registrations.find(r => r.slot === 'settings.section').component)
  chooseTab(preferences, 'preferences')
  const setting = key => findAll(preferences.render({}), n => n.props?.['data-setting'] === key)[0]
  function toggleOption(key, checked) {
    setting(key).props.onChange({ target: { checked } })
    return render().props
  }
  check('pointer reactions can be disabled separately', toggleOption('pointerReaction', false)['data-pet-attentive'] === 'false')
  const speech = () => findAll(expand(render()), n => n.props?.className === 'dsh-desk-pet__speech')[0]?.children[0]
  const testSpeech = () => {
    chooseTab(preferences,'installed')
    const button = findAll(expand(preferences.render({})), n => n.props?.['data-action'] === 'test-speech')[0]
    chooseTab(preferences,'preferences')
    return button
  }
  toggleOption('chatter', true)
  const greeting = speech()
  check('enabling chatter gives immediate feedback without history', !!greeting && !!testSpeech())
  advance(3500)
  check('test greeting expires', !speech())
  testSpeech().props.onClick()
  check('manual speech test bypasses cooldown', speech() === greeting)
  toggleOption('focusMode',true)
  check('focus mode suppresses chatter without losing preference',!speech() && setting('chatter').props.checked)
  check('focus mode marks paused choices and leaves naps available',setting('chatter').props.disabled && setting('autonomous').props.disabled && !setting('nap').props.disabled)
  toggleOption('focusMode',false)
  let opened=false
  render().props.onContextMenu({clientX:100,clientY:50,preventDefault(){opened=true},stopPropagation(){}})
  check('right click opens a quick menu',opened && !!findAll(expand(panel.render({})),n=>n.props?.role==='dialog').length)
  const buttons=findAll(expand(panel.render({})),n=>n.type==='button')
  const pause=()=>findAll(expand(panel.render({})),n=>n.props?.['data-action']==='pause-ten')[0].props.onClick()
  pause()
  render()
  check('temporary focus pauses chatter but keeps saved preferences',setting('chatter').props.disabled && setting('chatter').props.checked && !setting('focusMode').props.checked)
  pause()
  render()
  check('temporary focus can end early',!setting('chatter').props.disabled)
  pause()
  render()
  advance(600010)
  check('temporary focus expires without touching basic mode',!setting('chatter').props.disabled && !setting('basicMode').props.checked)
  buttons.find(n=>n.children?.[0]==='Hide for 10 minutes')?.props.onClick()
  check('temporary hide keeps pet mounted but noninteractive',render().props['data-pet-hidden']==='true' && render().props.style.pointerEvents==='none')
  findAll(preferences.render({}),n=>n.props?.['data-action']==='show-pet')[0]?.props.onClick()
  check('settings can immediately restore hidden pet',render().props['data-pet-hidden']==='false')
  toggleOption('basicMode', true)
  check('basic mode suppresses speech and test button', !speech() && !testSpeech())
  check('basic mode pauses effects and hides optional controls',
    render().props['data-pet-animated'] === 'false' && !setting('chatter') && !setting('nap'))
  check('basic mode leaves notification controls intact', setting('notifyOnComplete').props.checked)
  advance(310000)
  expect('idle-calm', 'basic mode skips naps and pastimes')
  row.running = true
  send('turn/start')
  expect('thinking', 'basic mode still tracks tasks')
  row.running = false
  send('turn/end', { reason: { kind: 'completed' } }, 'replace')
  toggleOption('basicMode', false)
  check('leaving basic mode restores choices', setting('chatter').props.checked &&
    !setting('pointerReaction').props.checked && render().props['data-pet-animated'] === 'true')
  toggleOption('chatter', false)
  toggleOption('autonomous', false)
  toggleOption('nap', false)
  advance(310000)
  expect('idle-calm', 'independent idle toggles suppress both timers')
  toggleOption('nap', true)
  toggleOption('autonomous', true)
  toggleOption('chatter', true)
  speech()
  advance(40000)
  expect('idle-full', 'idle activity follows skin preferences')
  local.fire('window', 'keydown', { key: 'a' })
  expect('idle-calm', 'input cancels an idle activity')
  advance(40000)
  expect('idle-full', 'autonomy resumes after inactivity')
  const idleLine = speech()
  check('idle action pairs its own phrase and effect', ['Tea break!','喝茶！'].includes(idleLine) && findAll(expand(render()),n=>n.props?.['data-explicit']==='steam').length===1,idleLine)
  row.running = true
  send('turn/start')
  expect('thinking', 'new turn starts thinking')
  const art = expand(render())
  check('starting work immediately stops the idle bundle', !findAll(art,n=>n.props?.['data-explicit']==='steam').length && !speech())
  check('sprite strip is isolated on the specified layer',
    findAll(art, n => n.props?.src === 'spark.png')[0]?.props.style.animation === 'dsh-strip 2s steps(16,end) infinite' &&
    !findAll(art, n => n.props?.src === 'think.png')[0]?.props.style.animation)
  for (const file of ['tail.png', 'l.png', 'r.png', 'spark.png', 'drop.png']) {
    check('renderer includes ' + file, findAll(art, n => n.props?.src === file).length === 1)
  }
  send('tool/call', { name: 'bash', callId: 'long' })
  render()
  advance(2200)
  for (let i = 0; i < 180; i++) send('assistant/live-chunk', { chunk: { type: 'text-delta' } })
  expect('executing', 'an outstanding command survives long streams')
  send('turn/start')
  render()
  send('tool/call', { name: 'read_file', callId: 'r' })
  expect('reading', 'a read bypasses the thinking hold immediately')
  advance(375)
  send('tool/result', { message: { source: { callId: 'r' } } })
  expect('reading', 'short query stays visible after its result')
  advance(1124)
  expect('reading', 'query is held for 1500 ms')
  advance(1)
  expect('thinking', 'query releases after 1500 ms')
  send('tool/call', { name: 'web_search', callId: 'r' })
  expect('reading', 'reading is distinct from execution')
  check('legacy skin reads with its thinking artwork', findAll(expand(render()), n => n.props?.src === 'think.png').length === 1)
  send('tool/call', { name: 'bash', callId: 'b' })
  expect('executing', 'parallel command takes precedence over reading')
  advance(375)
  send('approval/asked')
  expect('waiting', 'approval takes immediate priority')
  check('approval bypasses idle chat cooldown', !!speech() && speech() !== idleLine)
  send('approval/decided')
  send('tool/result', { message: { source: { callId: 'b' } } })
  send('tool/result', { message: { source: { callId: 'r' } } })
  send('assistant/live-chunk', { chunk: { type: 'reasoning-delta' } })
  expect('thinking', 'DSH result closes tools and reasoning resumes')
  advance(1100)
  send('assistant/live-chunk', { chunk: { type: 'text-delta' } })
  expect('working-calm', 'streaming answer plays piano')
  send('compaction/start')
  expect('compacting', 'compaction displays folders')
  send('compaction/end')
  expect('working-calm', 'compaction ends')
  send('tool/call', { name: 'web_search', callId: 'q1' })
  send('tool/result', { message: { source: { callId: 'q1' } } })
  expect('reading', 'instant query is visible even without an intervening render')
  advance(900)
  send('tool/call', { name: 'web_search', callId: 'q2' })
  send('tool/result', { message: { source: { callId: 'q2' } } })
  render()
  advance(800)
  expect('reading', 'another query extends the hold')
  send('tool/call', { name: 'bash', callId: 'cmd' })
  send('tool/result', { message: { source: { callId: 'cmd' } } })
  expect('executing', 'short command interrupts a finished query immediately')
  row.running = false
  local.storage.set('dsh-desk-pet.chats.v2',JSON.stringify([['whale',{id:'a',workspaceId:'pets'}]]))
  send('assistant/message',{message:{content:[{type:'reasoning',text:'private'},{type:'text',text:'**Thanks for asking!**'},null,{type:'text',text:'pet_user_01'},{type:'text',text:'  '}]}})
  send('turn/end', { reason: { kind: 'completed' } })
  expect('celebrating', 'only a live completion triggers celebration')
  const doneLine = speech()
  check('pet bubble quotes this turn only, without reasoning or canned replies',doneLine==='Thanks for asking! pet_user_01',doneLine)
  local.storage.delete('dsh-desk-pet.chats.v2')
  advance(3000)
  expect('idle-calm', 'celebration ends after three seconds')
  send('turn/start')
  send('assistant/message',{message:{content:[{type:'text',text:'History restored'}]}})
  send('turn/end',{reason:{kind:'completed'}})
  await new Promise(r=>setTimeout(r,0))
  expect('celebrating','history conversation responds to a new turn')
  check('host ownership supports older unlinked chats',speech()==='History restored',speech())
  advance(3000)
  send('turn/end', { reason: { kind: 'error' } })
  expect('error', 'error has its own expression')
  check('error speaks even immediately after completion', !!speech() && speech() !== doneLine)
  advance(5000)
  expect('idle-calm', 'error ends after five seconds')
  advance(300000)
  expect('sleeping', 'five minutes idle starts a nap')
  local.fire('window', 'keydown', { key: 'a' })
  expect('idle-calm', 'keypress wakes pet')
  const pointer = { button: 0, pointerId: 3, clientX: 10, clientY: 10, currentTarget: element, preventDefault() {}, stopPropagation() {} }
  const pet = render()
  pet.props.onPointerDown(pointer)
  pet.props.onPointerMove({ ...pointer, clientX: 11 })
  pet.props.onPointerUp(pointer)
  expect('petted', 'click with tiny pointer jitter pets instead of throwing')
  check('pat uses intro without changing event',render().props['data-pet-frame']==='thinking')
  advance(250)
  check('pat enters loop',render().props['data-pet-frame']==='idle-full')
  advance(1250)
  expect('petted', 'skin can configure petting duration')
  advance(600)
  expect('idle-calm', 'petting ends at the configured duration')
  for(let i=0;i<2;i++){
    const view=render()
    view.props.onPointerDown(pointer)
    view.props.onPointerUp(pointer)
    render()
    advance(250)
  }
  check('repeat pat uses dedicated pose',render().props['data-pet-frame']==='idle-calm')
  toggleOption('routines',false)
  check('disabling sequences restores ordinary pose',render().props['data-pet-frame']==='petted')
  toggleOption('routines',true)
  chooseTab(preferences,'installed')
  const detail = key => findAll(expand(preferences.render({})), n => n.props?.['data-action']===key)[0]
  detail('preview-toggle').props.onClick()
  detail('preview-pose').props.onChange({target:{value:'petted'}})
  detail('pose-override').props.onChange({target:{value:'idle-full'}})
  check('live drawing changes while the original event remains intact',render().props['data-pet-frame']==='idle-full' && render().props['data-pet-pose']==='petted')
  findAll(expand(preferences.render({})), n => n.props?.['data-line']==='hello')[0].props.onChange({target:{value:'One\nTwo'}})
  detail('test-speech').props.onClick()
  const first = speech()
  const inline = findAll(expand(preferences.render({})), n => n.props?.className==='dsh-desk-pet__speech')[0]?.children[0]
  check('inline test and live pet share the same phrase', first===inline && ['One','Two'].includes(first))
  detail('test-speech').props.onClick()
  check('personal alternatives avoid consecutive repeats', ['One','Two'].includes(speech()) && speech()!==first)
  detail('line-language').props.onChange({target:{value:'zh'}})
  findAll(expand(preferences.render({})), n => n.props?.['data-line']==='hello')[0].props.onChange({target:{value:'早上好'}})
  detail('test-speech').props.onClick()
  check('bubble test uses the language being edited',speech()==='早上好')
  const switchSkin = id => findAll(expand(preferences.render({})),n=>n.props?.['data-skin']===id && n.props?.className==='dp-card')[0].props.onClick()
  switchSkin('slime')
  expect('idle-calm','switching skin drops the previous pet reaction')
  check('switching skin drops both speech previews',!speech() &&
    !findAll(expand(preferences.render({})),n=>n.props?.className==='dsh-desk-pet__speech').length)
  detail('test-speech').props.onClick()
  check('second skin has its own greeting',!!speech() && speech()!=='早上好')
  probe.render({sessionId:'b'})
  check('changing DSH chats cancels a pending test greeting',!speech())
  const whale=JSON.parse(fs.readFileSync(path.join(here,'assets/skins/whale/manifest.json'),'utf8'))
  local.window.fetch=async()=>({ok:true,json:async()=>({skins:[{...whale,source:'bundled'}]})})
  detail('refresh-skins').props.onClick()
  await new Promise(resolve=>setTimeout(resolve,0))
  detail('preview-pose').props.onChange({target:{value:'petted'}})
  detail('pose-override').props.onChange({target:{value:''}})
  function tapWhale(){
    const view=render()
    view.props.onPointerDown(pointer)
    view.props.onPointerUp(pointer)
    render()
    return render().props['data-pet-frame']
  }
  const statsKey='dsh-desk-pet.stats.whale'
  check('statistics are off by default',!local.storage.get(statsKey))
  chooseTab(preferences,'preferences')
  let flushStats
  local.window.setInterval=fn=>{flushStats=fn;return 1}
  local.window.clearInterval=()=>{flushStats=null}
  toggleOption('companionStats',true)
  const one=tapWhale()
  const verifyBundle=key=>{
    const item=whale.motion.reactions.petted.find(item=>item.start[0]===key)
    const fx=findAll(expand(render()),n=>n.props?.['data-explicit']===item?.effect)
    const text=speech()
    const box=findAll(expand(render()),n=>n.props?.className==='dsh-desk-pet__sprite-box')[0]
    const body=findAll(box,n=>n.props?.className==='dsh-desk-pet__sprite')[0]
    check('pat isolates one original accent for '+key, fx.length===1 &&
      fx[0].props.className==='dsh-desk-pet__accent' && !!fx[0].props.style.clipPath &&
      !!body?.props.style.clipPath && !findAll(box,n=>n.props?.className==='dsh-desk-pet__fx'||n.props?.['data-confetti']==='true').length)
    check('matching effect and phrase for '+key,!!item && fx.length>0 && [item.zh,item.en].includes(text),[fx.length,text])
  }
  verifyBundle(one)
  advance(2050)
  render()
  advance(400)
  const two=tapWhale()
  verifyBundle(two)
  check('live bundled pat alternates after settling',[one,two].sort().join()==='celebrating,petted',[one,two])
  tapWhale()
  advance(350)
  check('live rapid pat uses confetti in the middle of the loop',render().props['data-pet-frame']==='celebrating')
  const burst=expand(render())
  check('rapid pat shows confetti without extra corner art',findAll(burst,n=>n.props?.['data-confetti']==='true').length===1 &&
    !findAll(burst,n=>n.props?.className==='dsh-desk-pet__accent').length)
  check('stats count pats per companion',JSON.parse(local.storage.get(statsKey)||'{}').pats===3)
  flushStats?.()
  check('foreground time counts elapsed milliseconds',JSON.parse(local.storage.get(statsKey)||'{}').ms>=2800)
  local.fire('window','blur',{type:'blur'})
  render()
  const pausedTime=JSON.parse(local.storage.get(statsKey)).ms
  advance(5000)
  local.fire('window','focus',{type:'focus'})
  render()
  flushStats?.()
  check('blurred window time is excluded',JSON.parse(local.storage.get(statsKey)).ms===pausedTime)
  const moving=render()
  moving.props.onPointerDown(pointer)
  moving.props.onPointerMove({...pointer,clientX:80})
  moving.props.onPointerUp({...pointer,clientX:80})
  check('a drag counts once without triggering another pat',JSON.parse(local.storage.get(statsKey)).drags===1 && JSON.parse(local.storage.get(statsKey)).pats===3)
  toggleOption('companionStats',false)
  tapWhale()
  check('pausing statistics preserves previous count',JSON.parse(local.storage.get(statsKey)||'{}').pats===3)
  detail('clear-stats').props.onClick()
  detail('clear-stats').props.onClick()
  check('confirmed clear removes only local totals',!local.storage.get(statsKey))

  globalThis.window = env.window
  globalThis.document = env.document
}

console.log('dedicated pet chats')
{
  const local = makeEnv()
  const sessions = makeSessions()
  sessions.summary.phase='ready'
  sessions.summary.byId.work={id:'work',running:false}
  const opens=[], requests=[], names=[], paths=new Set(), roles=[]
  let authorText = '# Author preset\nUse a warm tone.'
  local.storage.set('dsh-desk-pet.settings',JSON.stringify({
    lines:{'whale:en:hello':'Hello','whale:zh:hello':'你好','slime:en:hello':'Other'},
    movement:{whale:{seat:85,sway:0}},effectOverrides:{whale:{error:'none'}},favorites:['whale'],defaultActions:{whale:true,slime:true},poseOverrides:{whale:{reading:'idle-calm'}},size:160
  }))
  local.storage.set('dsh-desk-pet.chats.v1',JSON.stringify([['whale','work']]))
  const workspaces={create:async ({path})=>{paths.add(path);return {workspaceId:'pets',sessionIds:Object.keys(sessions.summary.byId).filter(id=>id!=='work')}}}
  const resets=[]
  let history=[],failReset=true
  local.window.fetch = async (url,opts) => {
    if (url.endsWith('/skins')) return {ok:true,json:async()=>({skins:[
      {id:'whale',name:{en:'Deepseek(*)'}},
      {id:'slime',kind:'slime',name:{en:'Gel Slime (Classic)'}},
      {id:'guest',name:{en:'Guest'},source:'user',persona:authorText}
    ]})}
    if (url.endsWith('/pet-role/reset')) {
      resets.push(JSON.parse(opts.body))
      return {ok:!failReset,json:async()=>({ok:true})}
    }
    if (url.endsWith('/pet-role')) {roles.push(JSON.parse(opts.body));return {ok:true,json:async()=>({ok:true})}}
    if (!url.endsWith('/pet-project') || opts?.headers?.['x-dsh-desk-pet']!=='project') throw Error('no route')
    return {ok:true,json:async()=>({path:'/home/u/DSH Desk Pet/宠物',history})}
  }
  let failTitle=false
  sessions.using=async(id,opts,callback)=>callback({binding:{session:{
    rename:async title=>{if(failTitle)return {ok:false};names.push([id,title]);return {ok:true}}
  }}})

  sessions.create = async options => {
    requests.push(options)
    const id='pet-'+requests.length
    sessions.summary.byId[id]={id,blank:true}
    return id
  }
  const workspace={openSession:id=>opens.push(id)}
  function mount() {
    local.React=makeReact()
    const app=applyPlugin(loadPlugin(local),local,sessions,workspace,workspaces)
    const slot=name=>prepare(app.registrations.find(r=>r.slot===name).component)
    const prefs=slot('settings.section')
    const probe=slot('conversation.composer.dock')
    probe.render({sessionId:'work'})
    const find=fn=>findAll(expand(prefs.render({})),n=>fn(n.props||{}))[0]
    return {
      find, enter:()=>find(p=>p['data-action']==='pet-chat').props.onClick(),
      select:id=>find(p=>p['data-skin']===id && p.className==='dp-card').props.onClick(),
      here:()=>find(p=>p['data-action']==='pet-chat').props['aria-current'],
      switchTab:sessionId=>probe.render({sessionId})
    }
  }
  const view=mount()
  sessions.summary.phase='pending'
  await view.enter()
  check('pet chat waits for the DSH list without adopting the work session',!opens.length && !requests.length)
  sessions.summary.phase='ready'
  await Promise.all([view.enter(),view.enter()])
  check('double click creates one fresh chat without a source session',
    requests.length===1 && Object.keys(requests[0]).length===1 && requests[0].workspaceId==='pets' && opens.join()==='pet-1')
  view.switchTab('pet-1')
  check('pet chat recognizes its own active conversation',view.here())
  check('right-click chat remains actionable in its current session',!view.find(p=>p['data-action']==='pet-chat').props.disabled)
  view.select('slime')
  check('changing appearance alone never creates a chat',!view.here() && requests.length===1)
  await view.enter()
  check('different skins open distinct native DSH sessions',opens.join()==='pet-1,pet-2')
  check('both sessions use one project and are named after the active skin',paths.size===1 &&
    requests[1].workspaceId==='pets' && names[0]?.[1]==='Deepseek(*)' && names[1]?.[1]==='Gel Slime (Classic)', JSON.stringify(names))
  check('model personas follow the bound chat and skin',roles[0]?.role.prompt!==roles[1]?.role.prompt &&
    roles[0].sessionId==='pet-1' && roles[1].sessionId==='pet-2')
  view.find(p=>p['data-role-field']==='address').props.onChange({target:{value:'Sky'}})
  await view.find(p=>p['data-action']==='save-role').props.onClick()
  check('personal address syncs only to this pet outside settings backups',roles.at(-1)?.sessionId==='pet-2' &&
    roles.at(-1).role.address==='Sky' && !local.storage.get('dsh-desk-pet.settings').includes('Sky'))
  view.switchTab('pet-2')
  view.select('whale')
  await view.enter()
  check('switching back resumes only the original skin session',opens.at(-1)==='pet-1' && requests.length===2)
  const restored=mount()
  restored.select('slime')
  await restored.enter()
  check('chat binding survives plugin reload outside exported preferences',opens.at(-1)==='pet-2' && requests.length===2 &&
    !local.storage.get('dsh-desk-pet.settings').includes('pet-2'))
  delete sessions.summary.byId['pet-2']
  const create=sessions.create
  sessions.create=async()=> 'pet-1'
  const before=opens.length
  await restored.enter()
  check('declines a reused session ID from the host',opens.length===before)
  let finish
  sessions.create=()=>new Promise(resolve=>{finish=resolve})
  const slow=restored.enter()
  await new Promise(resolve=>setTimeout(resolve,0))
  restored.select('whale')
  finish('replacement')
  sessions.summary.byId.replacement={id:'replacement'}
  await slow
  check('late session creation cannot navigate for a different skin',opens.length===before)
  restored.select('slime')
  sessions.create=create
  await restored.enter()
  check('a deleted pet chat gets an independent replacement',opens.at(-1)==='replacement')
  check('resuming does not overwrite user titles',names.length===3)
  delete sessions.summary.byId.replacement
  failTitle=true
  await restored.enter()
  failTitle=false
  await restored.enter()
  check('a failed title retries on the original session',requests.length===3 && opens.at(-1)==='pet-3' && names.at(-1)[0]==='pet-3')
  delete sessions.summary.byId['pet-3']
  restored.select('guest')
  const action = key => restored.find(p=>p['data-action']===key).props.onClick()
  const prompt = () => restored.find(p=>p['data-role-field']==='prompt').props
  await restored.enter()
  check('imported prompt is inert before approval',roles.at(-1).role.prompt!==authorText && !prompt().maxLength)
  await action('use-persona')
  check('explicit approval activates exactly the displayed prompt',roles.at(-1).role.prompt===authorText)
  const personal='  # My own prompt\n\n  '.repeat(150)
  prompt().onChange({target:{value:personal}})
  await action('save-role')
  check('private Markdown is not trimmed or truncated',roles.at(-1).role.prompt===personal && !roles.at(-1).role.approved)
  await action('reset-role')
  check('reset uses the reviewed version',roles.at(-1).role.prompt===authorText)
  prompt().onChange({target:{value:personal}})
  await action('save-role')
  authorText='An updated prompt'
  const updated=mount()
  await new Promise(resolve=>setTimeout(resolve,0))
  await updated.enter()
  check('a skin update cannot overwrite a private prompt',roles.at(-1).role.prompt===personal)
  await updated.find(p=>p['data-action']==='reset-role').props.onClick()
  check('reset never approves an updated prompt',roles.at(-1).role.prompt!==authorText && roles.at(-1).role.prompt!==personal)
  updated.select('whale')
  const runChat=key=>updated.find(p=>p['data-action']===key).props.onClick()
  const change=value=>updated.find(p=>p['data-role-field']==='prompt').props.onChange({target:{value}})
  const fetch=local.window.fetch
  let unblock,signal
  const blocked=new Promise(resolve=>{signal=resolve})
  local.window.fetch=async(url,opts)=>{
    if(url.endsWith('/pet-role') && !unblock) {
      signal()
      await new Promise(resolve=>{unblock=resolve})
    }
    return fetch(url,opts)
  }
  const opening=updated.enter()
  await blocked
  change('Latest')
  const saving=runChat('save-role')
  unblock()
  await Promise.all([opening,saving])
  local.window.fetch=fetch
  check('a concurrent open cannot overwrite a later save',roles.at(-1).role.prompt==='Latest')
  updated.switchTab('pet-1')
  const row=sessions.summary.byId['pet-1']
  delete sessions.summary.byId['pet-1']
  change('Retry me')
  const count=roles.length
  await runChat('save-role')
  check('missing session offers retry instead of claiming sync success',roles.length===count &&
    JSON.stringify(updated.find(p=>p['data-action']==='save-role').children).includes('Retry sync'))
  const retryView=mount()
  await new Promise(resolve=>setTimeout(resolve,0))
  check('sync warning survives a settings reload without leaking prompt text',
    JSON.stringify(retryView.find(p=>p['data-action']==='save-role').children).includes('Retry sync') &&
    !local.storage.get('dsh-desk-pet.chats.v2').includes('Retry me'))
  sessions.summary.byId['pet-1']=row
  await runChat('save-role')
  check('retry works inside the active conversation',roles.at(-1).role.prompt==='Retry me')
  await runChat('undo-role')
  check('retry preserves undo',roles.at(-1).role.prompt==='Latest')
  const field=key=>updated.find(p=>p['data-role-field']===key).props
  field('name').onChange({target:{value:'   '}})
  check('empty name explains disabled save',field('name')['aria-invalid'] && updated.find(p=>p['data-action']==='save-role').props.disabled)
  await runChat('undo-role')
  change('Private unsaved draft')
  updated.select('slime')
  check('another skin cannot see unsaved text',field('prompt').value!=='Private unsaved draft')
  updated.select('whale')
  check('draft survives a skin switch without changing the saved prompt',field('prompt').value==='Private unsaved draft' &&
    JSON.parse(local.storage.get('dsh-desk-pet.role.whale')).prompt==='Latest')
  await runChat('undo-role')
  check('discard restores the last save',field('prompt').value==='Latest')
  updated.switchTab('work')
  history=['pet-1']
  local.storage.delete('dsh-desk-pet.chats.v2')
  const previousCount=requests.length
  await updated.enter()
  check('missing browser link recovers a matching host session',requests.length===previousCount && opens.at(-1)==='pet-1')
  await runChat('chat-new')
  check('new chat retains the previous session',requests.length===previousCount+1 && opens.at(-1)!=='pet-1' && sessions.summary.byId['pet-1'])
  await runChat('chat-detach')
  const latest=opens.at(-1)
  history=['pet-1',latest]
  sessions.summary.byId[latest].title=row.title='Same name'
  await runChat('chat-list')
  const options=updated.find(p=>p['aria-label'] && p.value==='pet-1')?.children.flat() || []
  check('duplicate chat names show a single identifying suffix',options.length===2 &&
    options[0].children[0]==='Same name · pet-1' && options[1].children[0]==='Same name · '+latest)
  await runChat('chat-attach')
  check('relinking never creates another session',requests.length===previousCount+1 && opens.at(-1)==='pet-1')
  const preference=key=>updated.find(p=>p['data-action']===key).props
  preference('personality').onChange({target:{value:'quiet'}})
  const savedLinks=local.storage.get('dsh-desk-pet.chats.v2')
  const otherRole=local.storage.get('dsh-desk-pet.role.slime')
  const savedPreferences=()=>JSON.parse(local.storage.get('dsh-desk-pet.settings'))
  change('do not send this draft')
  await runChat('reset-pet')
  await runChat('cancel-reset-pet')
  check('cancel reset keeps preferences and draft',!resets.length && savedPreferences().personalities.whale==='quiet' && field('prompt').value==='do not send this draft')
  await runChat('reset-pet')
  await runChat('confirm-reset-pet')
  check('reset failure preserves local preference and role',savedPreferences().personalities.whale==='quiet' && local.storage.get('dsh-desk-pet.role.whale'))
  failReset=false
  await runChat('reset-pet')
  await runChat('confirm-reset-pet')
  check('reset restores only current skin and clears draft',!savedPreferences().personalities.whale &&
    !local.storage.get('dsh-desk-pet.role.whale') && resets.at(-1).skin==='whale' &&
    resets.at(-1).role.prompt===roles[0].role.prompt && field('prompt').value===roles[0].role.prompt)
  const afterReset=savedPreferences()
  check('reset clears both languages and action choices but retains favorites and global size',
    !afterReset.lines['whale:en:hello'] && !afterReset.lines['whale:zh:hello'] && !afterReset.poseOverrides.whale &&
    !afterReset.movement.whale && !afterReset.effectOverrides.whale && !afterReset.defaultActions.whale && afterReset.defaultActions.slime && afterReset.lines['slime:en:hello']==='Other' &&
    afterReset.favorites.includes('whale') && afterReset.size===160)
  check('reset keeps chat bindings and other pets',local.storage.get('dsh-desk-pet.chats.v2')===savedLinks &&
    otherRole && local.storage.get('dsh-desk-pet.role.slime')===otherRole)
  updated.switchTab('pet-1')
  sessions.summary.byId['pet-1'].title='Pixel Whale Maid'
  await updated.enter()
  check('legacy default chat title changes in place',names.at(-1)?.join('|')==='pet-1|Deepseek(*)')
  const renameCount=names.length
  sessions.summary.byId['pet-1'].title='Personal title'
  await updated.enter()
  check('custom title survives companion rename',names.length===renameCount)
  sessions.summary.byId['pet-1'].unavailable=true
  await updated.enter()
  check('temporary unavailability retries the same session without creating a duplicate',opens.at(-1)==='pet-1' && requests.length===previousCount+1)
  sessions.summary.byId['pet-1'].archived=true
  await updated.enter()
  check('deleted active chat can immediately open a replacement',opens.at(-1)!=='pet-1' && requests.length===previousCount+2)
  updated.select('slime')
  const totalCreated=requests.length
  workspaces.create=async()=>{throw Error('no project')}
  await updated.enter()
  check('project failures cannot create a loose chat',requests.length===totalCreated)
  local.window.setTimeout=(fn,ms)=>setTimeout(fn,ms===15000?5:ms)
  local.window.clearTimeout=clearTimeout
  workspaces.create=()=>new Promise(()=>{})
  await updated.enter()
  let retry=false
  workspaces.create=async()=>{retry=true;throw Error('offline')}
  await updated.enter()
  check('a timed out workspace releases the chat queue for retry',retry && requests.length===totalCreated)
  globalThis.window=env.window
  globalThis.document=env.document
}

console.log('hot reload')

{
  // A reload re-evaluates the module while the previous instance may still be
  // mounted. Only the newest instance may paint, and any pet node left behind by
  // the old one is removed from the DOM, or two pets appear at two positions.
  const local = makeEnv()
  local.React = makeReact()
  globalThis.window = local.window
  globalThis.document = local.document
  const before = loadPlugin(local)
  const beforeApplied = applyPlugin(before, local, makeSessions())
  const Before = prepare(beforeApplied.registrations.find((r) => r.id === 'pet').component)
  check('the first instance renders a pet', !!petOf(Before.render({})))

  const after = loadPlugin(local)
  const afterApplied = applyPlugin(after, local, makeSessions())
  const After = prepare(afterApplied.registrations.find((r) => r.id === 'pet').component)
  check('the reloaded instance renders a pet', !!petOf(After.render({})))

  // The stale instance must stop painting once a newer module has claimed the
  // overlay.
  const stale = Before.render({})
  check('the superseded instance stops painting', stale === null, JSON.stringify(stale && stale.type))

  // Every pet node names the module instance that owns it, so the newcomer can
  // evict the previous one from the DOM even if it never renders again.
  const petNode = petOf(After.render({}))
  check('each pet node records its owning module instance',
    !!petNode && typeof petNode.props['data-pet-owner'] === 'string' && petNode.props['data-pet-owner'].length > 0,
    petNode && petNode.props['data-pet-owner'])

  globalThis.window = env.window
  globalThis.document = env.document
}

{
  // The `?` and `!` glyphs live in the body artwork. Drawing a sprite FX layer on
  // top of them painted the glyph twice, slightly offset.
  const local = makeEnv()
  local.React = makeReact()
  globalThis.window = local.window
  globalThis.document = local.document
  const plugin = loadPlugin(local)
  const applied = applyPlugin(plugin, local, makeSessions())
  const PetX = prepare(applied.registrations.find((r) => r.id === 'pet').component)
  const ProbeX = prepare(applied.registrations.find((r) => r.id === 'pet.session-probe').component)
  for (const pose of ['thinking', 'waiting']) {
    sessions.publish('session-glyph-' + pose, 10, 100)
    ProbeX.render({ sessionId: 'session-glyph-' + pose })
    const tree = expand(PetX.render({}))
    const fxImages = findAll(tree, (n) => n.type === 'img' && n.props.className === 'dsh-desk-pet__fx-r')
    check('the ' + pose + ' glyph is not drawn twice', fxImages.length === 0, String(fxImages.length))
  }
  globalThis.window = env.window
  globalThis.document = env.document
}

console.log('')
console.log('completion notifications')

{
  // End-to-end client notification check: Host `/notify` poll delivers a
  // completion event -> Web Notification fires with title + cleaned summary ->
  // clicking the toast calls `uiWorkspace.openSession(sessionId)` and `/reveal`.
  await (async () => {
    const local = makeEnv()
    local.React = makeReact()
    const createdToasts = []
    const openedSessions = []
    const revealedCalls = []
    let pollStep = 0
    let pollFn = null, pollDelay

    local.window.Notification = function MockNotification(title, opts) {
      this.title = title
      this.opts = opts || {}
      this.closed = false
      this.close = () => { this.closed = true }
      createdToasts.push(this)
    }
    local.window.Notification.permission = 'granted'
    local.window.setInterval = (fn,ms) => {
      pollDelay = ms
      pollFn = fn
      return 42
    }
    local.window.clearInterval = () => {
      pollFn = null
    }
    local.document.hidden = true
    local.document.hasFocus = () => false

    local.window.fetch = (url, init) => {
      if (String(url).indexOf('/reveal') >= 0) {
        revealedCalls.push(url)
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ revealed: true }) })
      }
      if (String(url).indexOf('/notify') >= 0) {
        pollStep += 1
        if (pollStep === 1) {
          return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ seq: 5, events: [] }) })
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              seq: 7,
              events: [
                ...(pollStep===2?[{seq:6,kind:'completed',sessionId:'viewed',summary:'current session'}]:[]),
                {
                  seq: 7,
                  kind: 'completed',
                  sessionId: 'sess-notify-1',
                  summary: '### 完成结论\n\n```js\nconsole.log(1)\n```\n- 已修复通知并验证通过。',
                },
              ],
            }),
        })
      }
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ skins:[{id:'whale',preview:'/dsh-desk-pet/skins/whale/files/idle-calm/body.png'}], catalog: [] }) })
    }

    const localSessions = makeSessions()
    localSessions.summary.byId['sess-notify-1'] = { id: 'sess-notify-1', title: '桌宠开发会话', running: false }

    const reloaded = loadPlugin(local)
    const regs = []
    const ctx = {
      slots: {
        inject(slot, fn) { return fn() },
        register(meta, component) { regs.push({ meta, component }); return () => {} },
      },
      effect(fn) { fn() },
      inject(deps, fn) {
        if (deps.includes('sessions')) fn({ sessions: localSessions })
        if (deps.includes('uiWorkspace')) fn({ uiWorkspace: { openSession: (id) => openedSessions.push(id) } })
      },
    }
    reloaded.apply(ctx)
    await new Promise((r) => setTimeout(r, 0))
    check('initial notify poll establishes cursor without firing stale toasts',
      createdToasts.length === 0 && typeof pollFn === 'function', String(createdToasts.length))

    const activeView=prepare(regs.find(r=>r.meta.id==='pet.session-probe').component)
    localSessions.summary.byId.viewed={id:'viewed',title:'Viewing',running:false}
    activeView.render({sessionId:'viewed'})
    local.document.hidden=false
    local.document.visibilityState='visible'
    local.document.hasFocus=()=>true
    // Second poll receives a foreground and a background turn together.
    pollFn()
    await new Promise((r) => setTimeout(r, 0))
    check('completion event fires a system notification with session title and cleaned summary',
      createdToasts.length === 1 &&
      createdToasts[0].title === 'Deepseek(*) · 桌宠开发会话' &&
      createdToasts[0].opts.body.indexOf('已修复通知并验证通过') >= 0 &&
      createdToasts[0].opts.body.indexOf('console.log') === -1,
      createdToasts[0] ? JSON.stringify({ t: createdToasts[0].title, b: createdToasts[0].opts.body }) : 'none')

    check('notification uses a local companion icon',createdToasts[0]?.opts.icon?.endsWith('/skins/whale/files/idle-calm/body.png'))
    check('foreground chat stays silent while other chats still notify',createdToasts.length===1 && createdToasts[0].title.endsWith('桌宠开发会话'))
    local.document.hidden=true
    local.document.hasFocus=()=>false
    // Clicking the notification jumps to the session and calls /reveal.
    createdToasts[0].onclick()
    await new Promise((r) => setTimeout(r, 0))
    check('clicking notification opens the target session and reveals DSH',
      openedSessions[0] === 'sess-notify-1' && revealedCalls.length === 1,
      JSON.stringify({ openedSessions, revealedCalls }))

    const panel = prepare(regs.find(r => r.meta.name === 'settings.section').component)
    chooseTab(panel, 'preferences')
    const toggle = findAll(panel.render({}), n => n.props && n.props['data-setting'] === 'notifyOnComplete')[0]
    const latePoll=pollFn
    toggle.props.onChange({ target: { checked: false } })
    check('disabling notifications releases the interval', !pollFn)
    latePoll()
    check('disabled notifications stop polling', pollStep === 2)
    toggle.props.onChange({ target: { checked: true } })
    await new Promise(r => setTimeout(r, 0))
    check('re-enabling establishes a fresh cursor without replay', pollStep === 3 && createdToasts.length === 1)

    local.window.Notification.permission='denied'
    check('blocked permission is visible even before a test',JSON.stringify(panel.render({})).includes('Blocked by system'))
    local.window.Notification.permission='default'
    check('permission prompt guides users to test notifications',JSON.stringify(panel.render({})).includes('Click Test notification'))
    local.window.Notification.permission='granted'
    const testButton = findAll(panel.render({}), n => n.props?.['data-action'] === 'test-notify')[0]
    testButton.props.onClick()
    check('test notification waits for display confirmation', /Waiting for the system|等待系统确认/.test(JSON.stringify(panel.render({}))))
    createdToasts.at(-1).onshow()
    check('test success is tied to onshow', /display confirmed|已收到通知显示回执/.test(JSON.stringify(panel.render({}))))
    testButton.props.onClick()
    createdToasts.at(-1).onerror()
    check('OS errors are visible in settings', JSON.stringify(panel.render({})).includes('onerror'))

    const online = local.window.fetch
    local.window.fetch = async () => ({ ok: false, status: 404 })
    pollFn()
    await new Promise(r => setTimeout(r, 0))
    check('offline polling backs off',pollDelay===3000)
    for(let attempt=0;attempt<5;attempt++){
      pollFn()
      await new Promise(r=>setTimeout(r,0))
    }
    check('offline polling interval is bounded',pollDelay===30000)
    const row = localSessions.summary.byId['sess-notify-1']
    let reason = 'completed'
    localSessions.binding = () => ({ session: { eventSource: { getSnapshot: () => ({ entries: [
      { event: { type: 'assistant/message', data: { message: { content: [{ type: 'text', text: 'fallback reply' }] } } } },
      { event: { type: 'turn/end', data: { reason: { kind: reason } } } },
    ] }) } } })
    function turn() {
      row.running = true
      localSessions.notifyList()
      row.running = false
      localSessions.notifyList()
      localSessions.notifyList()
    }
    const before = createdToasts.length
    turn()
    check('missing Host route uses one live session completion', createdToasts.length === before + 1 && createdToasts.at(-1).opts.body === 'fallback reply')
    reason = 'aborted'
    turn()
    row.origin = 'subagent'
    reason = 'completed'
    turn()
    check('fallback skips aborted turns and subagents', createdToasts.length === before + 1)
    local.window.fetch = online
    pollFn()
    await new Promise(r => setTimeout(r, 0))
    check('healthy polling resumes at 1.5 seconds',pollDelay===1500)
    check('recovery does not replay a fallback notification', createdToasts.length === before + 1)
    local.window.fetch = async () => ({ ok: false, status: 404 })
    pollFn()
    await new Promise(r => setTimeout(r, 0))
    row.origin = undefined
    const entries = [{ event: { type: 'turn/start' } }]
    localSessions.binding = () => ({ eventSource: { getSnapshot: () => ({ entries }) } })
    turn()
    entries.push({ event: { type: 'turn/end', data: { reason: { kind: 'aborted' } } } })
    turn()
    check('offline fallback requires a confirmed outcome, including direct sources', createdToasts.length === before + 1)
    entries.at(-1).event.data.reason.kind = 'completed'
    turn()
    check('confirmed direct-source turns still notify offline', createdToasts.length === before + 2)

    globalThis.window = env.window
    globalThis.document = env.document
  })()
}

{
  const { apply, handleDeskPetRequest } = await import('./index.js')
  let emit, dispose, busy = true
  apply({
    webServer: { register() {} },
    effect(fn) { dispose = fn() },
    on(name, callback) { emit = callback },
    waterfall: async (name, data, next) => busy ? [{ kind: 'job' }, ...await next()] : next(),
  })
  const end = reason => emit({ id: 'test' }, { type: 'turn/end', data: { reason: { kind: reason } } })
  async function read(query = '') {
    let data
    await handleDeskPetRequest({ url: '/dsh-desk-pet/notify' + query }, {
      writeHead() {}, end(raw) { data = JSON.parse(raw) },
    })
    return data
  }
  emit({ id: 'test' }, { type: 'assistant/message', data: { message: { content: [{ type: 'text', text: 'old' }] } } })
  end('cancelled')
  end('error')
  check('cancelled reply does not leak into a later error', (await read('?since=0')).events[0].summary === '')
  check('initial sync omits old replies', (await read()).events.length === 0)
  end('completed')
  await new Promise(r => setTimeout(r, 1600))
  check('running job delays completion', (await read()).seq === 1)
  busy = false
  await new Promise(r => setTimeout(r, 1600))
  check('job completion releases one notification', (await read('?since=1')).events.length === 1)
  dispose()
  check('unload clears cached replies', (await read('?since=0')).events.length === 0)
}

console.log('')
if (failures) {
  console.log(failures + ' check(s) failed')
  process.exitCode = 1
} else {
  console.log('all checks passed')
}

