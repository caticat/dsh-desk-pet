import { completedTurn, clipSummary } from './notifications.js'
import { boundPet, sessionOwner } from './pet-chat.js'
import { outcomes } from '../../actions.js'
import { toolPose, priorityPose } from './policy.js'
import { React, h, services } from './runtime.js'
import { composerAnchor } from './anchor.js'
import { store, levelOf } from './state.js'
import { cueFor } from './motion.js'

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

function bindingFaceNamed(sessionId, name) {
  var sessions = services.sessions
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

function listedOccupancy(sessionId) {
  var sessions = services.sessions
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
    var sessions = services.sessions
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
  var sessions = services.sessions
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

export function sessionEvents(id) {
  try {
    var b = services.sessions && services.sessions.binding(id)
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
  if (tools.size) return priorityPose(...tools.values())
  return phase
}

// Only appended events can trigger a one-shot reaction. History loads,
// scrolling back and switching conversations must never replay them.
function reactToAppend(sessionId, source, membership) {
  var change = source.getSnapshot().change
  if (!change || change.kind !== 'append') return
  for (var item of change.entries) {
    var ev = item.event || item
    if (ev.type === 'turn/start') {
      store.put({ toolCue: null, reaction: null, impulse: { sessionId: sessionId, name: 'wake' } })
    } else if (ev.type === 'tool/call') {
      // Capture even a call and result delivered in a single React batch.
      store.put({ toolCue: cueFor(toolPose(ev.data?.name), sessionId) })
    } else if (ev.type === 'compaction/end') {
      store.put({ impulse: { sessionId: sessionId, name: 'relief' } })
    } else if (ev.type === 'turn/end') {
      var reason = ev.data && ev.data.reason && ev.data.reason.kind
      var pose = Object.hasOwn(outcomes, reason) ? outcomes[reason] : null
      const reaction=pose && cueFor(pose,sessionId)
      if (pose==='celebrating' && store.get().settings.chatter) {
        const owner=boundPet(sessionId) || membership?.owner
        if (owner || membership?.pending) {
          const turn=completedTurn(sessionId,source)
          const skin=store.get().settings.skin
          const excerpt=turn?.kind==='completed' &&
            (ev.data?.turn==null || turn.turn===ev.data.turn) ? clipSummary(turn.summary,42) : ''
          reaction.reply=owner===skin ? excerpt : ''
          if(!owner) membership.pending.then(id=>{
            if(store.get().reaction!==reaction || store.get().settings.skin!==skin || store.get().sessionId!==sessionId)return
            store.put({reaction:{...reaction,reply:id ? (id===skin ? excerpt : '') : undefined}})
          })
        }
      }
      store.put({ toolCue: null, reaction })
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

export function clearAnchorIfMissing() {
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
export function sessionsBecameAvailable() {
  activeProbe = null
  for (const entry of probes) {
    entry.rank = originRank(entry.sessionId)
    entry.bind()
  }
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
export function SelectedSessionProbe(props) {
  var sessionId = props && props.sessionId ? props.sessionId : null
  var hostRef = React.useRef(null)

  React.useEffect(function () {
    if (!sessionId) return undefined

    var disposed = false
    var tracker = {}
    var bindings = new Map()
    var frame = 0

    const membership={}
    function checkOwner() {
      if(store.get().settings.chatter && !boundPet(sessionId) && !membership.checked){
        membership.checked=true
        membership.pending=sessionOwner(sessionId).then(owner=>{
          membership.owner=owner
          membership.pending=null
          return owner
        })
      }
    }
    function publish() {
      if (disposed || activeProbe !== entry) return
      checkOwner()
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
      if (typeof old?.off === 'function') old.off()
      bindings.delete(name)
      if (name === 'events') tracker = {}
      if (source && typeof source.subscribe === 'function') {
        // Some projections call the listener synchronously during subscribe.
        const binding = { source }
        bindings.set(name, binding)
        binding.off = source.subscribe(listener)
      }
    }
    function bind() {
      watch('list', services.sessions?.list, function () {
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
        checkOwner()
        reactToAppend(sessionId, es, membership)
        publish()
      })
    }

    var entry = {
      bind,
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

export function detachSessions() {
  activeProbe = null
  for (const entry of probes) entry.bind()
  publishNone()
}
