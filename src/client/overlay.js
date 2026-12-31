import {Stage} from './stage.js'
import {useDesktop} from './desktop.js'
import {sampleOriginal} from './original-clock.js'
import {RigArt} from './rig-art.js'
import { isAICompanion, isChibiCompanion } from '../../actions.js'
import { countGesture, useCompanionTime } from './stats.js'
import { motionStyle } from './state.js'
import { useSequence } from './sequence.js'
import { Quick, useVisibility } from './controls.js'
import { settingsCSS } from './settings-style.js'
import { Speech } from './personality.js'
import { React, h, services } from './runtime.js'
import { composerAnchor } from './anchor.js'
import { behavior, normalizeSkin, clampSize, store, writeSettings, useSnapshot, localPose } from './state.js'
import { appearance, perchOverhang, skinMeta, skinKindOf, useSkins } from './skins.js'
import { clearAnchorIfMissing } from './sessions.js'
import { REVEAL_PADDING, PHYSICS, flightVisual, usePhysics } from './physics.js'
import { nowMs, cueFor, usePetPose, prefersReducedMotion } from './motion.js'
import { WhaleArt, PetArt } from './artwork.js'
import { CSS } from './styles.js'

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

export function PetLayer() {
  const catalog = useSkins()
  var snapshot = useSnapshot()
  const inactive = useVisibility(snapshot)
  const [point,setPoint] = React.useState(null)

  var petRef = React.useRef(null)
  const gaze=React.useRef(null)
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
    services.petNode = petRef.current
    return function () {
      if (services.petNode === petRef.current) services.petNode = null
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

  const requestedSize=clampSize(snapshot.settings.size)
  const [viewport,setViewport]=React.useState(()=>[window.innerWidth,window.innerHeight])
  React.useEffect(()=>{
    const update=()=>setViewport([window.innerWidth,window.innerHeight])
    window.addEventListener('resize',update)
    return ()=>window.removeEventListener('resize',update)
  },[])
  const surface=snapshot.settings.snapToSurface && snapshot.anchor
  const size=Math.max(32,Math.floor(Math.min(requestedSize,viewport[0]-16,viewport[1]-16,
    surface && Number.isFinite(surface.top)?Math.max(32,surface.top-8):Infinity)))
  var skin = normalizeSkin(snapshot.settings.skin)
  var skinKind = skinKindOf(skin)
  const meta = skinMeta(skin)
  const loadingSkin = !meta && !catalog.loaded && typeof window.fetch === "function"
  const art = appearance(meta,snapshot.settings)
  const geometry = loadingSkin ? {overhang:.18} : art
  const landingDepth = perchOverhang(geometry, size, 'landing')
  const animated = behavior(snapshot.settings, 'animations')
  const physics = animated && snapshot.settings.physicsMotion && !prefersReducedMotion()
  const attentive = behavior(snapshot.settings, 'pointerReaction')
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
      observer = new window.MutationObserver(function (records) {
        // Layer changes and speech bubbles cannot move the host's composer.
        if (pending || disposed || superseded()) return
        const pet = petRef.current
        if (pet && records?.length && records.every(record => pet.contains?.(record.target))) return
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

  // Ctrl is a modifier, never a toggle: a lost keyup, a window blur or a
  // hidden page always restores the configured behavior.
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
    if (inactive || snapshot.hide || snapshot.stage || snapshot.desktopId || superseded()) {
      hoverRef.current = false
      setHovered(false)
      return
    }
    var pointer = null
    var pointerLean = null

    function measure() {
      frameRef.current = 0
      if (!pointer || dragRef.current || superseded()) return
      var node = petRef.current
      if (!node) return
      var rect = node.getBoundingClientRect()
      var pad = hoverRef.current ? REVEAL_PADDING : 0
      var inside =
        pointer.x >= rect.left - pad &&
        pointer.x <= rect.right + pad &&
        pointer.y >= rect.top - pad &&
        pointer.y <= rect.bottom + pad
      if (attentive && node.style?.setProperty) {
        const dx = pointer.x - (rect.left + rect.right) / 2
        const dy = pointer.y - (rect.top + rect.bottom) / 2
        gaze.current=Math.abs(dx)<300 && Math.abs(dy)<230 ?
          {x:Math.max(-1,Math.min(1,dx/120)),y:Math.max(-1,Math.min(1,dy/100))}:null
        const lean = Math.abs(dy) < 170 && Math.abs(dx) < 240 ? Math.max(-4, Math.min(4, dx / 32)) : 0
        if (lean !== pointerLean) {
          if (lean || pointerLean) node.style.setProperty('--pet-lean', lean + 'deg')
          pointerLean = lean
        }
      }
      if (inside === hoverRef.current) return
      hoverRef.current = inside
      setHovered(inside)
    }

    function track(event) {
      // Ctrl may already be down when the pointer enters the window.
      if(typeof event.ctrlKey==='boolean' && event.ctrlKey!==ctrlRef.current){
        ctrlRef.current=event.ctrlKey
        setCtrlDown(event.ctrlKey)
      }
      if (dragRef.current || superseded()) return
      pointer = { x: event.clientX, y: event.clientY }
      if (frameRef.current) return
      frameRef.current = window.requestAnimationFrame(measure)
    }

    function leave(event) {
      if (event.type === 'pointerout' && event.relatedTarget) return
      pointer = null
      gaze.current=null
      pointerLean = null
      petRef.current?.style?.removeProperty?.('--pet-lean')
      if (hoverRef.current) {
        hoverRef.current = false
        setHovered(false)
      }
    }
    window.addEventListener('blur', leave)
    window.addEventListener('pointerout', leave)
    window.addEventListener('pointermove', track, { passive: true })
    return function () {
      gaze.current=null
      window.removeEventListener('blur', leave)
      window.removeEventListener('pointerout', leave)
      petRef.current?.style?.removeProperty?.('--pet-lean')
      window.removeEventListener('pointermove', track)
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current)
        frameRef.current = 0
      }
    }
  }, [inactive, attentive, snapshot.hide,snapshot.stage,snapshot.desktopId])

  var dragging = dragRef.current !== null
  // While mouse-through is on and nothing reveals it, the pet fades out
  // completely rather than shrinking: a small shrinking blob read as a
  // glitch. It stays click-through either way.
  var hidden = !!snapshot.stage || !!snapshot.desktopId || !!snapshot.hide || hovered && (!!passThrough !== ctrlDown) && !dragging
  var interactive = !hidden && (passThrough ? ctrlDown || dragging : true)

  function onPointerDown(event) {
    if (!interactive || dragRef.current || event.button !== 0) return
    var point = positionRef.current
    if (!point) return
    event.preventDefault()
    event.stopPropagation()
    // A new interaction cancels any flight in progress.
    const recaptured = !!flightRef.current
    flightRef.current = null
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX, startY: event.clientY,
      offsetX: event.clientX - point.x,
      offsetY: event.clientY - point.y,
      moved: recaptured,
      // Recent samples, used to derive the throw velocity on release.
      samples: [{ t: nowMs(), x: point.x, y: point.y }],
    }
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch (error) {
      /* Capture is a nicety; ordinary moves still track. */
    }
    hoverRef.current = false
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
    if (prevSample && physics) {
      var dx = next.x - prevSample.x
      var targetDeg = Math.max(-18, Math.min(18, dx * 16 / Math.max(8,time-prevSample.t)))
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

    const cancelled = event.type === 'pointercancel' || event.type === 'lostpointercapture'
    var thrown = { vx: 0, vy: 0 }
    if (!cancelled) countGesture(skin,drag.moved)
    if (drag.moved && positionRef.current) {
      if (!cancelled) thrown = throwVelocity(drag)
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

    if (!drag.moved) {
      if (cancelled) return
      const state=store.get()
      const reaction=cueFor('petted',state.sessionId)
      const box=petRef.current?.getBoundingClientRect?.()
      if(box?.width && box.height){
        const x=(drag.startX-box.left)/box.width,y=(drag.startY-box.top)/box.height
        reaction.zone=y<.20?'tuft':x>.76 && y>.59?'tail':y>.71?'hands':y>.45?'cheek':'head'
      }
      reaction.repeat=state.reaction?.pose==='petted' && state.reaction.sessionId===state.sessionId && state.reaction.until>nowMs()
      store.put({reaction})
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
  const flight = physics && flightRef.current ? flightVisual(flightRef.current,skin,landingDepth,size) : null
  const carrying = dragging && dragRef.current.moved
  const state = usePetPose(snapshot, carrying || !!flight, petRef,inactive || hidden)
  const pose = flight ? flight.pose : state.pose
  useDesktop(snapshot,skin,pose,requestedSize,animated && !prefersReducedMotion(),meta?.revision)
  const pastime = state.pastime
  useCompanionTime(skin,!!snapshot.settings.companionStats && !!position && !hidden && !inactive && !superseded())
  const chibi = isChibiCompanion(meta)
  const companion = isAICompanion(meta)
  const {frame,bundle,pending} = useSequence(meta,pose,snapshot,animated && !inactive && !hidden && !prefersReducedMotion(),pastime)
  // User remaps change body mechanics, while the event still selects speech and effects.
  const visualPose = companion && frame ? frame : pose
  // Hold the collision plane steady throughout a throw, including the rebound.
  const overhang = carrying || flight ? landingDepth : perchOverhang(geometry,size,frame || pose)
  usePhysics({
    size, skin, overhang, savedX, savedY, snapToSurface, anchor, settleTick, resetPosition: snapshot.resetPosition,
    positionRef, setPosition, flightRef, dragRef, anchorRef, preferredXRef, launchRef, enabled:physics,
  })
  const perched = companion && snapToSurface && anchor && !carrying && (!flight || pose==='landing')
  const contact = perched && position && Math.abs(position.y + size - overhang - anchor.top) < 1
  // Only the inner target accepts a new press. The artwork can still extend
  // over the editor, and the outer element keeps pointer capture during drags.
  const boundedHit = companion && !dragging && !flight && interactive
  const hitBottom = perched && position ? Math.max(overhang,position.y+size-anchor.top) : size/32
  const lastInput=React.useRef(0)
  React.useEffect(()=>{
    const reset=()=>{lastInput.current=performance.now()}
    reset()
    if(inactive || hidden || !animated || skin!=='deepseek' || snapshot.settings.rigQuality==='high')return
    const events=['pointermove','pointerdown','keydown','wheel','focus']
    for(const type of events)window.addEventListener(type,reset,{passive:true})
    return ()=>{for(const type of events)window.removeEventListener(type,reset)}
  },[inactive,hidden,animated,pose,skin,art?.id,snapshot.settings.rigQuality])
  React.useEffect(()=>{
    if(!animated || inactive || hidden || dragging || flight || art?.rig ||
      art?.id!=='deepseek' || !art.builtin || !['idle-calm','working-calm'].includes(visualPose) ||
      prefersReducedMotion())return
    const box=petRef.current?.querySelector?.('.dsh-desk-pet__sprite-box')
    return sampleOriginal(box,visualPose,snapshot.settings.rigQuality,()=>performance.now()-lastInput.current>=30000)
  },[animated,inactive,hidden,dragging,!!flight,art,visualPose,frame,snapshot.settings.rigQuality,snapshot.settings.motionStyle])
  const previousPose = React.useRef(null)
  React.useEffect(() => {
    const old = previousPose.current
    previousPose.current = visualPose
    const node = petRef.current?.firstElementChild
    if (!animated || inactive || hidden) {
      for (const animation of node?.getAnimations?.() || []) animation.cancel()
      return
    }
    if (art?.rig || flight || old === 'grabbed' || old === 'landing' || !old || old === visualPose || dragging || !node?.animate || prefersReducedMotion()) return
    if (companion) {
      // The seated layers share a clock. A second scale pulse makes tool changes jump.
      if (chibi || visualPose !== 'sleeping') return
      const settle = node.animate([
        { scale:'1', transformOrigin:'50% var(--pet-seat)' },
        { scale:'1.012 .965', transformOrigin:'50% var(--pet-seat)', offset:.45 },
        { scale:'1', transformOrigin:'50% var(--pet-seat)' },
      ], { duration:780, easing:'ease-in-out' })
      return () => settle.cancel()
    }
    const gentle = snapshot.settings.motionStyle==='gentle'
    const animation = node.animate([
      { scale: '1', transformOrigin: '50% 76%' },
      { scale: gentle ? '1.01 .986' : '1.025 .965', transformOrigin: '50% 94%', offset: .32 },
      { scale: gentle ? '.996 1.006' : '.99 1.015', transformOrigin: '50% 94%', offset: .7 },
      { scale: '1', transformOrigin: '50% 94%' },
    ], { duration: 235, easing: 'ease-out' })
    return () => animation?.cancel()
  }, [visualPose, dragging, animated,inactive,hidden,skin])
  // Retain decoded interaction frames only for the active skin. A click
  // doesn't need the flight frames, and a throw doesn't need a new pat.
  const warm = React.useRef(null)
  React.useEffect(() => {
    if (art?.rig || !companion || inactive || hidden || !meta.poses || !window.Image) return
    const cache = new Map()
    warm.current = cache
    return () => {
      cache.clear()
      warm.current = null
    }
  }, [meta, art, inactive, hidden, companion, snapshot.settings.poseOverrides, snapshot.settings.defaultActions])
  React.useEffect(() => {
    const cache = warm.current
    if (!cache || flight || (carrying && !physics)) return
    // On the first task, prepare the other props without loading every skin at startup.
    // Q packs share one base and use small transparent overlays. Decode those
    // while idle so the first blink/prop swap never shows the previous tool.
    const events = chibi ? Object.keys(meta.poses) : carrying ? ['rising','falling','landing'] : dragging ? ['petted','grabbed']
      : snapshot.running ? ['reading','working-calm','idle-calm'] : []
    for (const event of events) {
      const key = localPose(snapshot.settings,meta,event) || event
      const art = meta.poses[key]
      for (const src of (chibi ? Object.values(art || {}) : [art?.body,art?.blink])) {
        if (!src || cache.has(src)) continue
        const img = new window.Image()
        cache.set(src,img)
        img.onerror = () => cache.delete(src)
        img.src = src
        img.decode?.().catch(() => cache.delete(src))
      }
    }
  }, [dragging, carrying, physics, !!flight, snapshot.running, meta, inactive, hidden, snapshot.settings.poseOverrides, snapshot.settings.defaultActions])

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
  // Front-facing Q artwork has asymmetric eyes, lettering and fixed accessories.
  var flipped = !art?.rig && !chibi && skinKind === 'layers' && facingLeftRef.current

  // A reloaded module owns the overlay; the instance being replaced stops
  // painting instead of fighting it over the position.
  if (superseded()) return null

  return h(
    'div',
    { style: { position: 'fixed', left: 0, top: 0, width: 0, height: 0, overflow: 'visible', pointerEvents: 'none', zIndex: 60 } },
    h('style', { key: 'css' }, CSS + (point?settingsCSS:'')),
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
        'data-pet-pose': visualPose,
        'data-pet-event': pose,
        'data-pet-frame': frame || pose,
        'data-pet-contact':contact || undefined,
        'data-pet-flipped': flipped ? 'true' : 'false',
        'data-pet-motion': snapshot.settings.motionStyle,
        'data-pet-fx-enabled': String(snapshot.settings.decorations && animated),
        'data-pet-animated': animated ? 'true' : 'false',
        'data-pet-attentive': attentive && !pastime && !flight && !dragging && visualPose === 'idle-calm' ? 'true' : 'false',
        'data-pet-hidden': hidden ? 'true' : 'false',
        'aria-hidden': 'true',
        style: {
          position: 'absolute',
          left: 0,
          top: 0,
          width: size,
          height: size,
          ...motionStyle(meta),
          ...(perched && {
            '--pet-edge':(size-overhang)+'px',
            ...(snapshot.settings.movement?.[skin]?.seat == null && {'--pet-seat':(size-overhang)+'px'}),
          }),
          // Positioning lives here and nowhere else: the idle float runs on
          // the inner wrapper so the two transforms never overwrite.
          transform: position
            ? 'translate3d(' + position.x + 'px,' + position.y + 'px,0)'
            : 'translate3d(-9999px,-9999px,0)',
          transition: chibi || dragging || flight || !physics ? 'none' : 'transform 140ms ease-out',
          pointerEvents: interactive && !boundedHit ? 'auto' : 'none',
          touchAction: 'none',
          cursor: dragging ? 'grabbing' : 'grab',
          visibility: position && !loadingSkin ? 'visible' : 'hidden',
          opacity: hidden ? 0 : 1,
        },
        'data-pet-physics':physics?'true':'false',
        'data-pet-paused':inactive || hidden?'true':'false',
        onContextMenu:event=>{
          if(!snapshot.settings.quickMenu || !interactive)return
          event.preventDefault()
          event.stopPropagation()
          setPoint({x:event.clientX,y:event.clientY})
        },
        onPointerDown: onPointerDown,
        onPointerMove: onPointerMove,
        onPointerUp: endDrag,
        onPointerCancel: endDrag,
        onLostPointerCapture: endDrag,
      },
      h(
        'div',
        {
          className: dragging || flight ? 'dsh-desk-pet__sway' : 'dsh-desk-pet__float',
          style: {
            width: '100%',
            height: '100%',
            transformOrigin: flight?.origin || (dragging ? '50% 8%' : '50% var(--pet-seat,76%)'),
            transform: flight ? flight.transform : dragging && physics ? 'rotate(' + swayDeg + 'deg)' : undefined,
            transition: dragging && physics ? 'transform 90ms ease-out' : undefined,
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
                  // A continuous scaleX flip collapses the sprite at its midpoint.
                  transition: 'none',
                },
              },
              art?.rig ? h(RigArt,{key:art.id+':'+art.revision+':'+snapshot.settings.recordedOnly+':'+snapshot.rigRetry,recordedOnly:snapshot.settings.recordedOnly,meta:art,pose:frame||pose,event:pose,size,level,
                quality:snapshot.settings.rigQuality,main:true,lastInput,gaze,attentive,autonomous:behavior(snapshot.settings,'autonomous'),
                decorations:snapshot.settings.decorations,effect:snapshot.settings.effectOverrides[skin]?.[pose] ?? bundle?.effect,
                reaction:snapshot.reaction,animated:animated && !snapshot.hide && !snapshot.desktopId && !snapshot.stage,suspended:inactive || hidden}) :
              h(WhaleArt, { reactionEffect:bundle?.effect,event:pose, pose: frame || pose, literal:!!frame, level: level, size: size, skin: art?.id || skin })
            )
          : h(PetArt, { level: level, size: size, pose: frame || pose })
      ),
      boundedHit && h('div', {
        className:'dsh-desk-pet__hit',
        style:{
          position:'absolute', top:'12%', left:'10%', right:'10%',
          bottom:Math.min(size*.4,hitBottom), pointerEvents:'auto',
          touchAction:'none', cursor:'grab',
        },
      }),
      position && !flight && behavior(snapshot.settings, 'chatter') && h(Speech, {
        key: snapshot.speechScope, speechScope:snapshot.speechScope, skin: skinMeta(skin), sample: snapshot.speechTest,
        bundle,pending,event: pastime || (['celebrating', 'error', 'petted', 'waiting'].includes(pose) ? pose : null),
        idle: !!pastime, token: snapshot.reaction, dragging, running: snapshot.running,
        x: position.x, y: position.y, size,
      })
    ),
    snapshot.stage && h(Stage,{key:snapshot.stage.id,stage:snapshot.stage}),
    point && h(Quick,{point,close:()=>setPoint(null)})
  )
}
