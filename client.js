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
        // cached once. The card's own observer is installed by `reportAnchor`.
        window.addEventListener('resize', scheduleAnchor)
        window.addEventListener('scroll', scheduleAnchor, true)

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

    function composerAnchor() {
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
    function restingPosition(surface, size, preferredX) {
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

      // Contact: the pet's base meets the card's top edge.
      var y = surface.top - size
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

    function PetLayer() {
      var snapshot = useSnapshot()

      var petRef = React.useRef(null)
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
      var passThrough = snapshot.settings.passThrough
      var snapToSurface = snapshot.settings.snapToSurface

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
          var next = clearAnchorIfMissing()
          watchCard(next ? next.element : null)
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
              var target = surface.top - size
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
          var next = restingPosition(anchor || null, size, preferredXRef.current)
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
      }, [size, savedX, savedY, snapToSurface, anchor, settleTick])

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
        drag.samples.push({ t: time, x: next.x, y: next.y })
        while (drag.samples.length > 2 && time - drag.samples[0].t > PHYSICS.throwWindowMs) {
          drag.samples.shift()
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
        if (!drag) return
        dragRef.current = null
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
            { className: 'dsh-desk-pet__float', style: { width: '100%', height: '100%' } },
            h(PetArt, { level: level, size: size })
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
    function PetArt(props) {
      var level = props.level
      var size = props.size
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
            { id: 'dsh-desk-pet-body', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: tone.body, stopOpacity: 0.34 }),
            h('stop', { offset: '42%', stopColor: tone.body, stopOpacity: 0.62 }),
            h('stop', { offset: '78%', stopColor: tone.body, stopOpacity: 0.88 }),
            h('stop', { offset: '100%', stopColor: tone.body, stopOpacity: 1 })
          ),
          h(
            'radialGradient',
            { id: 'dsh-desk-pet-sheen', cx: '34%', cy: '24%', r: '72%' },
            h('stop', { offset: '0%', stopColor: '#FFFFFF', stopOpacity: 0.5 }),
            h('stop', { offset: '45%', stopColor: '#FFFFFF', stopOpacity: 0.06 }),
            h('stop', { offset: '100%', stopColor: '#000000', stopOpacity: 0.1 })
          ),
          h(
            'linearGradient',
            { id: 'dsh-desk-pet-base', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0%', stopColor: tone.deep, stopOpacity: 0 }),
            h('stop', { offset: '100%', stopColor: tone.deep, stopOpacity: 0.34 })
          )
        ),
        // Contact shadow: grounds the blob on whatever it stands on.
        h('ellipse', { className: 'dsh-desk-pet__shadow', cx: 50, cy: 90, rx: 24, ry: 3.2, fill: '#000000', opacity: 0.14 }),
        h('path', {
          className: 'dsh-desk-pet__blob',
          d: BODY_PATH,
          fill: 'url(#dsh-desk-pet-body)',
        }),
        // A darker base so the bottom reads heavier, matching the opacity ramp.
        h('path', { d: BODY_PATH, fill: 'url(#dsh-desk-pet-base)' }),
        h('path', { d: BODY_PATH, fill: 'url(#dsh-desk-pet-sheen)' }),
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
        // Eyes and mouth live in a group so the blink can squash them together.
        h(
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
      '@media (prefers-reduced-motion: reduce){.dsh-desk-pet__float,.dsh-desk-pet__blob,.dsh-desk-pet__face,.dsh-desk-pet__bubble,.dsh-desk-pet__shadow{animation:none!important}}',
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
    var MONO = {
      fontFamily: 'var(--dsh-code-font-family, monospace)',
      fontSize: '11px',
      lineHeight: '1.5',
      whiteSpace: 'pre-wrap',
      color: 'var(--dsw-alias-label-secondary)',
      background: 'var(--dsw-alias-bg-layer-2)',
      border: '1px solid var(--dsw-alias-border-l1)',
      borderRadius: '8px',
      padding: '8px',
      maxHeight: '220px',
      overflow: 'auto',
    }

    function makeSettingsSection(t) {
      return function PetSettings() {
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
          ),
          h(
            'div',
            { style: STACK },
            h('span', { style: PRIMARY }, t('diag.label')),
            h('span', { style: SECONDARY }, t('diag.hint')),
            h('pre', { style: MONO }, diagnoseText())
          )
        )
      }
    }

    // A plain-text dump of what the placement logic measured. It is rendered in
    // the settings page so the real DOM shape can be read without a browser
    // console, which the in-app desktop view does not expose.
    function diagnoseText() {
      var lines = []
      var snapshot = store.get()
      var anchor = snapshot.anchor
      lines.push('anchor: ' + (anchor
        ? 'top=' + Math.round(anchor.top) +
          ' h=' + Math.round(anchor.height) +
          ' w=' + Math.round(anchor.width) +
          ' depth=' + anchor.depth
        : 'none (resting on the window floor)'))
      var pet = lastPetNode
      if (pet) {
        var rect = rectOf(pet)
        if (rect) {
          lines.push('pet: x=' + Math.round(rect.left) + ' y=' + Math.round(rect.top) +
            ' w=' + Math.round(rect.width) + ' h=' + Math.round(rect.height))
        }
      } else {
        lines.push('pet: not mounted')
      }
      var settings = snapshot.settings
      lines.push('settings: size=' + settings.size +
        ' passThrough=' + settings.passThrough +
        ' snapToSurface=' + settings.snapToSurface +
        ' saved=' + (settings.x === null ? 'none' : settings.x + ',' + settings.y))
      if (!lastAnchorTrace.length) {
        lines.push('')
        lines.push('No editing surface found. Start or open a Session so the')
        lines.push('composer editor exists, then reopen this page.')
      } else {
        lines.push('')
        lines.push('editor ancestors (depth tag w x h top ok):')
        for (var i = 0; i < lastAnchorTrace.length; i++) {
          var t = lastAnchorTrace[i]
          lines.push('  ' + t.depth + '  ' + (t.tag || '?') + '  ' +
            t.w + 'x' + t.h + '  top=' + t.top + '  ' + (t.ok ? 'OK' : '-'))
        }
      }
      return lines.join('\n')
    }

    // ---------------------------------------------------------------------
    // Locale
    // ---------------------------------------------------------------------

    var NS = 'dsh-desk-pet'

    var EN = {
      'meta.title': 'Desktop pet',
      'meta.description':
        "An original translucent pet that follows the selected Session's context usage and settles on a visually distinct surface. Mouse-through is on by default: hovering hides it, Ctrl reveals it for dragging and resizing.",
      'passThrough.label': 'Mouse-through',
      'passThrough.hint':
        'Hovering hides the pet. Hold Ctrl to show, click and drag it. Turn this off to interact without Ctrl.',
      'size.label': 'Size',
      'snapToSurface.label': 'Rest on the composer',
      'snapToSurface.hint':
        'Stands the pet on the top edge of the input card and follows it as the draft grows or shrinks. Turn off to place it freely.',
      'position.reset': 'Reset position',
      'diag.label': 'Placement diagnostics',
      'diag.hint': 'What the pet measured. Include this if the pet does not sit on the input card.',
      'section.title': 'Desktop pet',
      'section.intro': 'The pet mirrors the Session you are viewing. Switching Sessions switches its reading.',
    }

    var ZH = {
      'meta.title': '桌宠',
      'meta.description':
        '跟随当前选中会话上下文占用率的原创半透明桌宠，会停在背景明显不同的面板上。默认鼠标穿透：鼠标经过时隐藏，按住 Ctrl 可显示、点击和拖动。',
      'passThrough.label': '鼠标穿透',
      'passThrough.hint': '开启后鼠标经过时宠物会隐藏；按住 Ctrl 可显示、点击和拖动。关闭后无需 Ctrl 即可操作。',
      'size.label': '尺寸',
      'snapToSurface.label': '贴合输入框',
      'snapToSurface.hint': '让宠物站在输入框卡片顶边，并随输入框变高变矮自动上移或下移。关闭后可自由摆放。',
      'position.reset': '重置位置',
      'diag.label': '定位诊断',
      'diag.hint': '宠物实际测量到的数据。若宠物没有停在输入框上，请把这段内容发给我。',
      'section.title': '桌宠',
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

        // A small read-only handle for diagnosing placement from the page console.
        // It exposes measurements only, never page content, and is removed on
        // unload.
        try {
          window.__DSH_DESK_PET__ = {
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
        } catch (error) {
          /* Diagnostics are optional. */
        }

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

        var Settings = makeSettingsSection(t)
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
