import { actions } from '../../actions.js'
import { activityPose, priorityPose } from './policy.js'
import { skinMeta } from './skins.js'
import { React } from './runtime.js'
import { store } from './state.js'

export function nowMs() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now()
  }
  return Date.now()
}

export function prefersReducedMotion() {
  try {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  } catch (error) {
    return false
  }
}

export function accent(ref, name) {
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

export function cueFor(pose, sessionId) {
  const skin = skinMeta(store.get().settings.skin)
  const duration = skin?.motion?.durations?.[pose] ?? actions[pose].duration
  return { sessionId, pose, until: nowMs() + duration }
}

export function usePetPose(snapshot, dragging, ref) {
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
  const delay = skinMeta(snapshot.settings.skin)?.motion?.sleepAfterMs ?? actions.sleeping.delay
  const liveCue = cue && cue.sessionId === session && cue.until > nowMs() && cue.pose
  var desired = priorityPose(activityPose(level, mode, snapshot.running), liveCue)
  var inWork = !!actions[desired]?.hold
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
    var wait = actions[previous.pose].hold - (nowMs() - previous.at)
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
      }, delay)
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
  }, [idle, session, delay])

  const stream = inWork && held[0]?.session === session ? held[0].pose : desired
  return priorityPose(
    dragging && 'grabbed',
    reaction && reaction.sessionId === session && reaction.until > nowMs() && reaction.pose,
    idle && sleeping[0] && 'sleeping',
    stream
  )
}
