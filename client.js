// dsh-slime-pet — Client module
//
// Renders an original, procedurally drawn slime into the frame-wide
// `shell.overlay` slot and mirrors the *currently selected* Session's context
// pressure onto it. Three entry points are registered:
//
//   shell.overlay              the slime itself (fixed, click-through by default)
//   conversation.composer.dock renderless probe reporting which Session the
//                              Conversation currently shows, so switching
//                              Sessions moves the pet's reading with it
//   settings.section           pointer mode, size and position controls
//
// No Session event, tool, prompt or Host service is added.

window.__ModuleLoader__.load({
  id: 'dsh-slime-pet',
  factory(require) {
    var React = require('react')
    var h = React.createElement

    // ---------------------------------------------------------------------
    // Persisted settings
    // ---------------------------------------------------------------------

    var STORAGE_KEY = 'dsh-slime-pet.settings'
    var SIZE_MIN = 32
    var SIZE_MAX = 128

    function clampSize(value) {
      return Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(value)))
    }

    function readSettings() {
      var next = { passThrough: true, snapToSurface: true, size: 56, x: null, y: null }
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return next
        var parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object') return next
        if (typeof parsed.passThrough === 'boolean') next.passThrough = parsed.passThrough
        if (typeof parsed.snapToSurface === 'boolean') next.snapToSurface = parsed.snapToSurface
        if (Number.isFinite(parsed.size)) next.size = clampSize(parsed.size)
        if (Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
          next.x = parsed.x
          next.y = parsed.y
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
        sessionId: null,
        // The composer card the pet stands on, reported by the session probe.
        // Null until the probe has measured one.
        anchor: null,
      }
      var listeners = []
      return {
        get: function () {
          return state
        },
        put: function (patch) {
          var next = null
          for (var key in patch) {
            if (state[key] !== patch[key]) {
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
      var settings = Object.assign({}, store.get().settings, patch)
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      } catch (error) {
        /* Storage is best effort; the in-memory value still applies. */
      }
      store.put({ settings: settings })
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

    function levelOf(percent) {
      if (percent === null || percent === undefined) return 'calm'
      if (percent >= 85) return 'critical'
      if (percent >= 60) return 'anxious'
      if (percent >= 30) return 'full'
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

    function bindingFace(sessionId) {
      var sessions = sessionApi
      if (!sessions || !sessionId) return null
      try {
        var binding = typeof sessions.binding === 'function' ? sessions.binding(sessionId) : null
        var projections = binding && binding.session && binding.session.projections
        if (!projections || typeof projections.faceOf !== 'function') return null
        var face = projections.faceOf('contextPressure')
        return face && typeof face.getSnapshot === 'function' ? face : null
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

    function publishNone() {
      store.put({ pressure: null, level: 'calm', sessionId: null })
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
      // The composer card belongs to the Conversation that is on screen, so the
      // anchor is re-measured whenever the elected probe changes.
      if (best && typeof best.reportAnchor === 'function') best.reportAnchor()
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
        var disposers = []
        var bound = false
        var frame = 0

        function publish() {
          if (disposed) return
          if (activeProbe !== entry) return
          var percent = readOccupancy(sessionId)
          store.put({
            pressure: percent === undefined ? null : percent,
            level: levelOf(percent === undefined ? null : percent),
          })
        }

        function reportAnchor() {
          if (disposed) return
          if (activeProbe !== entry) return
          var anchor = composerAnchor(hostRef.current)
          if (anchor) store.put({ anchor: anchor })
        }

        function scheduleAnchor() {
          if (frame) return
          frame = window.requestAnimationFrame(function () {
            frame = 0
            reportAnchor()
          })
        }

        function bind() {
          if (bound) return
          var face = bindingFace(sessionId)
          if (!face || typeof face.subscribe !== 'function') return
          bound = true
          disposers.push(face.subscribe(publish))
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

        // The composer card moves when the window resizes, when the sidebar
        // toggles and when the draft grows, so the anchor is re-read rather than
        // cached once.
        window.addEventListener('resize', scheduleAnchor)
        window.addEventListener('scroll', scheduleAnchor, true)
        var observer = null
        if (typeof window.ResizeObserver === 'function' && hostRef.current) {
          observer = new window.ResizeObserver(scheduleAnchor)
          try {
            observer.observe(hostRef.current)
          } catch (error) {
            observer = null
          }
        }

        // A Session still opening has no binding yet; the list snapshot is the
        // cheap signal that retries the binding exactly once it exists.
        var sessions = sessionApi
        if (sessions && sessions.list && typeof sessions.list.subscribe === 'function') {
          disposers.push(
            sessions.list.subscribe(function () {
              var rank = originRank(sessionId)
              if (rank !== entry.rank) {
                entry.rank = rank
                electProbe()
              }
              bind()
              if (activeProbe !== entry) return
              publish()
              scheduleAnchor()
            })
          )
        }

        return function () {
          disposed = true
          for (var i = 0; i < disposers.length; i++) {
            try {
              disposers[i]()
            } catch (error) {
              /* Disposal is best effort. */
            }
          }
          disposers.length = 0
          window.removeEventListener('resize', scheduleAnchor)
          window.removeEventListener('scroll', scheduleAnchor, true)
          if (frame) window.cancelAnimationFrame(frame)
          if (observer) observer.disconnect()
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
        'data-slime-pet-anchor': sessionId || '',
        'aria-hidden': 'true',
        style: { width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' },
      })
    }

    // ---------------------------------------------------------------------
    // Anchor: the composer card the probe already lives inside
    // ---------------------------------------------------------------------
    //
    // Scanning the whole page for "a panel with a distinct background" was not
    // reliable: it happily picked a wrapper whose top edge sat over unrelated
    // text, so the pet looked unmoored. The probe is mounted inside the
    // composer's own slot, so its ancestor chain contains the composer card
    // itself — a real, always-visible surface whose geometry the pet can follow
    // without guessing.
    //
    // The card is found by walking up from the probe until an element both has a
    // painted background and is wide enough to stand on. Nothing outside the
    // composer subtree is inspected.

    var ANCHOR_MIN_WIDTH = 200
    var ANCHOR_MAX_DEPTH = 12

    function isPainted(style) {
      if (!style) return false
      var bg = parseColor(style.backgroundColor)
      if (bg) return true
      // A card may paint with a background image or a gradient, which reports a
      // transparent colour but still covers the page.
      if (style.backgroundImage && style.backgroundImage !== 'none') return true
      if (style.boxShadow && style.boxShadow !== 'none') return true
      if (style.backdropFilter && style.backdropFilter !== 'none') return true
      return false
    }

    // Walk up from the probe to the nearest painted box wide enough to stand on.
    //
    // The walk starts at the probe element itself: a card can legitimately be the
    // probe's direct parent, and intermediate nodes are usually zero-size
    // wrappers that `display: contents` or `position: absolute` collapses. Those
    // are skipped by the width check rather than by a fixed number of hops.
    function composerAnchor(fromNode) {
      if (!fromNode || typeof fromNode.getBoundingClientRect !== 'function') return null
      var node = fromNode
      for (var depth = 0; node && depth < ANCHOR_MAX_DEPTH; depth++) {
        if (node.classList && typeof node.classList.contains === 'function' && node.classList.contains('dsh-slime-pet')) break
        var style = null
        try {
          style = window.getComputedStyle(node)
        } catch (error) {
          style = null
        }
        var rect = null
        try {
          rect = node.getBoundingClientRect()
        } catch (error) {
          rect = null
        }
        if (style && rect && rect.width >= ANCHOR_MIN_WIDTH && rect.height > 0) {
          if (isPainted(style)) {
            return {
              left: rect.left,
              top: rect.top,
              right: rect.right,
              bottom: rect.bottom,
              width: rect.width,
              height: rect.height,
              source: 'composer',
            }
          }
        }
        node = node.parentElement
      }
      return null
    }

    // ---------------------------------------------------------------------
    // Surface detection: a last-resort panel, only when no anchor exists
    // ---------------------------------------------------------------------
    //
    // DSH publishes no anchor API, so this reads only the elements already in
    // the document: their rects and their *computed* background colours. A
    // candidate counts when it is a real box (not a transparent wrapper), is
    // wide enough to stand on, and its background differs from the page
    // background by more than a contrast threshold. The pet then rests on the
    // top edge of the best one instead of floating in empty space.
    //
    // This is a heuristic: gradients, background images and backdrop filters
    // report a solid colour or none, and virtualised lists move as they scroll.
    // When nothing qualifies, the caller falls back to the viewport floor.

    var SURFACE_MIN_WIDTH = 120
    var SURFACE_MIN_AREA = 24000
    // Raised panels in DSH differ from the page background by a small amount:
    // #F0F0F0 against white is only ~15 in this metric, so the threshold has to
    // stay well below that while still rejecting a flat page.
    var SURFACE_MIN_DELTA = 10

    function parseColor(value) {
      if (!value) return null
      var text = String(value).trim()
      if (!text || text === 'transparent') return null
      var match = text.match(/^rgba?\(([^)]+)\)$/i)
      if (match) {
        var parts = match[1].split(/[\s,/]+/).filter(Boolean)
        if (parts.length < 3) return null
        var alpha = parts.length > 3 ? Number(parts[3]) : 1
        if (!Number.isFinite(alpha) || alpha <= 0.05) return null
        return {
          r: Number(parts[0]) | 0,
          g: Number(parts[1]) | 0,
          b: Number(parts[2]) | 0,
        }
      }
      var hex = text.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
      if (hex) {
        var digits = hex[1]
        if (digits.length === 3) digits = digits[0] + digits[0] + digits[1] + digits[1] + digits[2] + digits[2]
        return {
          r: parseInt(digits.slice(0, 2), 16),
          g: parseInt(digits.slice(2, 4), 16),
          b: parseInt(digits.slice(4, 6), 16),
        }
      }
      return null
    }

    // Weighted RGB distance: enough to tell "same panel" from "raised card"
    // without pretending to model perception precisely.
    function colorDistance(a, b) {
      if (!a || !b) return 0
      var dr = a.r - b.r
      var dg = a.g - b.g
      var db = a.b - b.b
      return Math.sqrt(dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114)
    }

    function pageBackground() {
      try {
        var body = window.document && window.document.body
        if (!body) return { r: 255, g: 255, b: 255 }
        return parseColor(window.getComputedStyle(body).backgroundColor) || { r: 255, g: 255, b: 255 }
      } catch (error) {
        return { r: 255, g: 255, b: 255 }
      }
    }

    // Returns the best resting rect for a pet of `size`, or null.
    function findSurface(size) {
      var doc = window.document
      if (!doc || typeof doc.querySelectorAll !== 'function') return null
      var base = pageBackground()
      var viewWidth = window.innerWidth || 0
      var viewHeight = window.innerHeight || 0
      if (!viewWidth || !viewHeight) return null

      var nodes
      try {
        nodes = doc.querySelectorAll('body *')
      } catch (error) {
        return null
      }

      var best = null
      var limit = Math.min(nodes.length, 4000)
      for (var i = 0; i < limit; i++) {
        var node = nodes[i]
        // Never consider our own overlay subtree.
        if (node.closest && node.closest('.dsh-slime-pet')) continue

        var tag = node.tagName
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'PATH') continue

        var style
        try {
          style = window.getComputedStyle(node)
        } catch (error) {
          continue
        }
        if (!style || style.visibility === 'hidden' || style.display === 'none') continue
        if (Number(style.opacity) < 0.5) continue
        // A raised surface that the user can actually see.
        var bg = parseColor(style.backgroundColor)
        if (!bg) continue
        var delta = colorDistance(bg, base)
        if (delta < SURFACE_MIN_DELTA) continue

        var rect
        try {
          rect = node.getBoundingClientRect()
        } catch (error) {
          continue
        }
        if (!rect || rect.width < SURFACE_MIN_WIDTH) continue
        if (rect.width * rect.height < SURFACE_MIN_AREA) continue

        // Reject page wrappers: a container that spans nearly the whole window is
        // background, not something to stand on. Standing on its top edge is what
        // made the pet look like it floated in empty space.
        if (rect.width > viewWidth * 0.98) continue
        if (rect.height > viewHeight * 0.62) continue
        // A card carries one of the usual raised-surface tells.
        if (!isCardLike(style)) continue

        // Its top edge must be on screen, and the whole pet has to fit on it.
        if (rect.top < 0 || rect.top > viewHeight - size - 8) continue
        if (rect.right < 0 || rect.left > viewWidth) continue

        // Prefer the most distinct surface and, among equals, the lowest one on
        // screen: a desktop pet naturally rests near the composer rather than
        // pinned under the header.
        var score = delta * 2 + Math.min(rect.top, viewHeight) + Math.min(rect.width, 800) / 100
        if (!best || score > best.score) {
          best = {
            score: score,
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height,
          }
        }
      }
      return best
    }

    // A raised surface almost always rounds a corner, casts a shadow or draws a
    // border; a plain wrapper does none of those. This is what separates a real
    // panel from the boxes that merely contain it.
    function isCardLike(style) {
      var radius = style.borderRadius
      if (radius && radius !== '0px' && radius !== '0' && radius.indexOf('0px') !== 0) return true
      if (style.boxShadow && style.boxShadow !== 'none') return true
      var borderWidth = parseFloat(style.borderTopWidth || '0')
      if (borderWidth > 0 && style.borderTopStyle && style.borderTopStyle !== 'none') return true
      return false
    }

    // Where the pet should sit on a surface: standing on its top edge, so the
    // silhouette touches the panel instead of hovering over unrelated text.
    //
    // `alignment` decides the horizontal placement. The composer card is wide and
    // centred, so the pet sits near its right end, clear of the toolbar controls;
    // a detected panel keeps the same rule.
    function restingPosition(surface, size) {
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
      var desiredX = Math.min(surface.right - size - 12, surface.left + surface.width * 0.78)
      // Contact: the pet's base meets the panel's top edge.
      var desiredY = surface.top - size
      return {
        x: Math.min(maxX, Math.max(8, Math.max(surface.left + 8, desiredX))),
        y: Math.min(maxY, Math.max(8, desiredY)),
      }
    }

    // ---------------------------------------------------------------------
    // The pet overlay
    // ---------------------------------------------------------------------

    // Hysteresis band around the pet while it is hidden, so a pointer resting
    // on the edge does not make it flicker between shown and hidden.
    var REVEAL_PADDING = 26

    function PetLayer() {
      var snapshot = useSnapshot()

      var petRef = React.useRef(null)
      var positionRef = React.useRef(null)
      var hoverRef = React.useRef(false)
      var ctrlRef = React.useRef(false)
      var dragRef = React.useRef(null)
      var frameRef = React.useRef(0)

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
      var passThrough = snapshot.settings.passThrough
      var snapToSurface = snapshot.settings.snapToSurface

      // Where the pet rests. A dragged position wins; otherwise it stands on the
      // composer card reported by the session probe, and only when that anchor is
      // missing does it fall back to a detected panel or the viewport floor.
      var savedX = snapshot.settings.x
      var savedY = snapshot.settings.y
      var anchor = snapshot.anchor

      React.useEffect(function () {
        var frame = 0
        var disposed = false

        function apply(next) {
          if (disposed || !next) return
          positionRef.current = next
          setPosition(next)
        }

        function place() {
          var maxX = Math.max(8, window.innerWidth - size - 8)
          var maxY = Math.max(8, window.innerHeight - size - 8)

          // A position the user chose by dragging always wins.
          if (savedX !== null && savedY !== null) {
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

          // The composer card is the surface the pet stands on: it is always
          // visible, always the same element, and moves with the layout.
          var surface = anchor || findSurface(size)
          apply(restingPosition(surface, size))
        }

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
      }, [size, savedX, savedY, snapToSurface, anchor])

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
        dragRef.current = {
          pointerId: event.pointerId,
          offsetX: event.clientX - point.x,
          offsetY: event.clientY - point.y,
          moved: false,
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
        drag.moved = true
        var next = {
          x: Math.min(Math.max(8, event.clientX - drag.offsetX), Math.max(8, window.innerWidth - size - 8)),
          y: Math.min(Math.max(8, event.clientY - drag.offsetY), Math.max(8, window.innerHeight - size - 8)),
        }
        positionRef.current = next
        setPosition(next)
      }

      function endDrag(event) {
        var drag = dragRef.current
        if (!drag) return
        dragRef.current = null
        try {
          event.currentTarget.releasePointerCapture(drag.pointerId)
        } catch (error) {
          /* The capture may already be released. */
        }
        if (drag.moved && positionRef.current) {
          writeSettings({ x: positionRef.current.x, y: positionRef.current.y })
        }
        // Force one render so the clickable state drops with the drag; a ref
        // alone changes no React output.
        bumpDrag(function (value) { return value + 1 })
      }

      var level = snapshot.level || 'calm'

      return h(
        'div',
        { style: { position: 'fixed', left: 0, top: 0, width: 0, height: 0, overflow: 'visible', pointerEvents: 'none', zIndex: 60 } },
        h('style', { key: 'css' }, CSS),
        h(
          'div',
          {
            key: 'pet',
            ref: petRef,
            className: 'dsh-slime-pet',
            'data-slime-pet': level,
            'data-slime-hidden': hidden ? 'true' : 'false',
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
              cursor: 'grab',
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
            { className: 'dsh-slime-pet__float', style: { width: '100%', height: '100%' } },
            h(SlimeArt, { level: level, size: size })
          )
        )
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

    // An original blob: computed here rather than traced from any character. The
    // fill runs from translucent at the crown to solid at the base, so the pet
    // reads as a gel body sitting on the page instead of a flat sticker.
    function SlimeArt(props) {
      var level = props.level
      var size = props.size
      var tone = PALETTE[level] || PALETTE.calm
      var bubbles = level === 'critical' ? 4 : level === 'anxious' ? 2 : 0
      var dots = []
      for (var i = 0; i < bubbles; i++) {
        dots.push(
          h('circle', {
            key: 'bubble-' + i,
            className: 'dsh-slime-pet__bubble',
            cx: 22 + i * 16,
            cy: 38 - (i % 2) * 10,
            r: 1.8 + (i % 3) * 0.6,
            fill: '#FFFFFF',
            opacity: 0.5,
            style: { animationDelay: i * 240 + 'ms' },
          })
        )
      }

      var happy = level === 'calm' || level === 'full'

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
            { id: 'dsh-slime-body', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: tone.body, stopOpacity: 0.34 }),
            h('stop', { offset: '42%', stopColor: tone.body, stopOpacity: 0.62 }),
            h('stop', { offset: '78%', stopColor: tone.body, stopOpacity: 0.88 }),
            h('stop', { offset: '100%', stopColor: tone.body, stopOpacity: 1 })
          ),
          h(
            'radialGradient',
            { id: 'dsh-slime-sheen', cx: '34%', cy: '24%', r: '72%' },
            h('stop', { offset: '0%', stopColor: '#FFFFFF', stopOpacity: 0.5 }),
            h('stop', { offset: '45%', stopColor: '#FFFFFF', stopOpacity: 0.06 }),
            h('stop', { offset: '100%', stopColor: '#000000', stopOpacity: 0.1 })
          ),
          h(
            'linearGradient',
            { id: 'dsh-slime-base', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: tone.deep, stopOpacity: 0 }),
            h('stop', { offset: '100%', stopColor: tone.deep, stopOpacity: 0.34 })
          )
        ),
        // Contact shadow: grounds the blob on whatever it stands on.
        h('ellipse', { className: 'dsh-slime-pet__shadow', cx: 50, cy: 90, rx: 24, ry: 3.2, fill: '#000000', opacity: 0.14 }),
        h('path', {
          className: 'dsh-slime-pet__blob',
          d: BODY_PATH,
          fill: 'url(#dsh-slime-body)',
        }),
        // A darker base so the bottom reads heavier, matching the opacity ramp.
        h('path', { d: BODY_PATH, fill: 'url(#dsh-slime-base)' }),
        h('path', { d: BODY_PATH, fill: 'url(#dsh-slime-sheen)' }),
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
          className: 'dsh-slime-pet__gloss',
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
        // Eyes and mouth live in a group so the blink can squash them together.
        h(
          'g',
          { key: 'face', className: 'dsh-slime-pet__face' },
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
        level === 'critical'
          ? h('path', { d: 'M70 30 q4 6 0 8 q-4 -2 0 -8 Z', fill: '#BFE8FF', opacity: 0.85 })
          : null
      )
    }

    // Idle motion, layered so the two transforms never fight: the float wrapper
    // bobs the whole pet, the blob squashes inside it, the face blinks on its own
    // schedule, and the contact shadow widens as the pet rises.
    var CSS = [
      '.dsh-slime-pet__float{animation:dsh-slime-float 4.6s ease-in-out infinite}',
      '@keyframes dsh-slime-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}',
      '.dsh-slime-pet__blob{transform-origin:50% 88%;animation:dsh-slime-breathe 3.8s ease-in-out infinite}',
      '@keyframes dsh-slime-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.045,0.955)}}',
      '.dsh-slime-pet__face{transform-origin:50% 50%;transform-box:fill-box;animation:dsh-slime-blink 6.2s ease-in-out infinite}',
      '@keyframes dsh-slime-blink{0%,92%,100%{transform:scaleY(1)}95%,97%{transform:scaleY(0.08)}}',
      '.dsh-slime-pet__shadow{transform-origin:50% 50%;transform-box:fill-box;animation:dsh-slime-shadow 4.6s ease-in-out infinite}',
      '@keyframes dsh-slime-shadow{0%,100%{opacity:.14;transform:scaleX(1)}50%{opacity:.09;transform:scaleX(.88)}}',
      '[data-slime-pet="anxious"] .dsh-slime-pet__blob{animation-duration:1.4s}',
      '[data-slime-pet="critical"] .dsh-slime-pet__blob{animation-duration:0.9s}',
      '.dsh-slime-pet__bubble{animation:dsh-slime-bubble 2.2s ease-in-out infinite;transform-box:fill-box}',
      '@keyframes dsh-slime-bubble{0%,100%{transform:translateY(0);opacity:.3}50%{transform:translateY(-3.5px);opacity:.75}}',
      '@media (prefers-reduced-motion: reduce){.dsh-slime-pet__float,.dsh-slime-pet__blob,.dsh-slime-pet__face,.dsh-slime-pet__bubble,.dsh-slime-pet__shadow{animation:none!important}}',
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

    function makeSettingsSection(t) {
      return function SlimeSettings() {
        var snapshot = useSnapshot()
        var sizePair = React.useState(snapshot.settings.size)
        var size = sizePair[0]
        var setSize = sizePair[1]
        var stored = snapshot.settings.size

        React.useEffect(function () {
          setSize(stored)
        }, [stored])

        return h(
          'div',
          { style: STACK },
          h('p', { style: SECONDARY }, t('section.intro')),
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
            'div',
            { style: ROW },
            h(
              'button',
              {
                type: 'button',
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

    var NS = 'dsh-slime-pet'

    var EN = {
      'meta.title': 'Slime pet',
      'meta.description':
        "An original translucent slime that follows the selected Session's context usage and settles on a visually distinct surface. Mouse-through is on by default: hovering hides it, Ctrl reveals it for dragging and resizing.",
      'passThrough.label': 'Mouse-through',
      'passThrough.hint':
        'Hovering hides the pet. Hold Ctrl to show, click and drag it. Turn this off to interact without Ctrl.',
      'size.label': 'Size',
      'snapToSurface.label': 'Rest on panels',
      'snapToSurface.hint':
        'Places the pet on the top edge of a panel whose background stands out. When none is found it rests at the bottom of the window.',
      'position.reset': 'Reset position',
      'section.title': 'Slime pet',
      'section.intro': 'The pet mirrors the Session you are viewing. Switching Sessions switches its reading.',
    }

    var ZH = {
      'meta.title': '史莱姆宠物',
      'meta.description':
        '跟随当前选中会话上下文占用率的原创半透明史莱姆，会停在背景明显不同的面板上。默认鼠标穿透：鼠标经过时隐藏，按住 Ctrl 可显示、点击和拖动。',
      'passThrough.label': '鼠标穿透',
      'passThrough.hint': '开启后鼠标经过时宠物会隐藏；按住 Ctrl 可显示、点击和拖动。关闭后无需 Ctrl 即可操作。',
      'size.label': '尺寸',
      'snapToSurface.label': '贴合面板',
      'snapToSurface.hint': '把宠物放在背景明显不同的面板顶边；找不到合适面板时停在窗口底部。',
      'position.reset': '重置位置',
      'section.title': '史莱姆宠物',
      'section.intro': '宠物显示的是你当前正在查看的会话；切换会话时读数随之变化。',
    }

    function interpolate(text, values) {
      if (!values) return text
      return text.replace(/\{(\w+)\}/g, function (match, name) {
        return values[name] === undefined ? match : String(values[name])
      })
    }

    function makeTranslator(ctx) {
      var fallback = function (key, values) {
        return interpolate(EN[key] || key, values)
      }
      var locale = ctx.get('locale')
      if (!locale || typeof locale.register !== 'function' || typeof locale.bind !== 'function') {
        return fallback
      }
      try {
        // The per-locale overload accepts arbitrary plugin namespaces; the
        // namespace-map overload is reserved for built-in dictionary keys.
        locale.register(NS, 'en', EN)
        locale.register(NS, 'zh', ZH)
        var translate = locale.bind(NS)
        return function (key, values) {
          try {
            return translate(key, values)
          } catch (error) {
            return fallback(key, values)
          }
        }
      } catch (error) {
        return fallback
      }
    }

    // ---------------------------------------------------------------------
    // Plugin
    // ---------------------------------------------------------------------

    return {
      inject: ['slots'],
      apply(ctx) {
        var t = makeTranslator(ctx)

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

        own('slime-pet: overlay', function () {
          return ctx.slots.inject('shell.overlay', function () {
            return ctx.slots.register(
              { name: 'shell.overlay', id: 'slime-pet', order: 120 },
              PetLayer
            )
          })
        })

        own('slime-pet: session probe', function () {
          return ctx.slots.inject('conversation.composer.dock', function () {
            return ctx.slots.register(
              { name: 'conversation.composer.dock', id: 'slime-pet.session-probe' },
              SelectedSessionProbe
            )
          })
        })

        var Settings = makeSettingsSection(t)
        own('slime-pet: settings', function () {
          return ctx.slots.inject('settings.section', function () {
            return ctx.slots.register(
              {
                name: 'settings.section',
                id: 'slime-pet',
                order: 60,
                label: function () {
                  return t('section.title')
                },
              },
              Settings
            )
          })
        })

        if (typeof ctx.inject === 'function') {
          ctx.inject(['sessions'], function (scope) {
            if (scope && scope.sessions) {
              sessionApi = scope.sessions
              sessionsBecameAvailable()
            }
            return function () {
              sessionApi = null
              activeProbe = null
              store.put({ pressure: null, level: 'calm', sessionId: null })
            }
          })
        }
      },
    }
  },
})
