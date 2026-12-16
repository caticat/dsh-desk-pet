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
      var next = { passThrough: true, size: 56, x: null, y: null }
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return next
        var parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object') return next
        if (typeof parsed.passThrough === 'boolean') next.passThrough = parsed.passThrough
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
    }

    // The `sessions` service can arrive after a probe has already mounted (the
    // optional injection resolves asynchronously). Re-elect so the active probe
    // binds its projection then, instead of the pet sitting at "no reading".
    function sessionsBecameAvailable() {
      activeProbe = null
      electProbe()
    }

    // A renderless occupant of a Session-scoped slot: it renders exactly while
    // the Conversation shows that Session, which is the "current Session" the
    // pet must follow. Its `sessionId` standard prop is authoritative, so the
    // pet never guesses from "most recently updated".
    function SelectedSessionProbe(props) {
      var sessionId = props && props.sessionId ? props.sessionId : null

      React.useEffect(function () {
        if (!sessionId) return undefined

        var disposed = false
        var disposers = []
        var bound = false

        function publish() {
          if (disposed) return
          if (activeProbe !== entry) return
          var percent = readOccupancy(sessionId)
          store.put({
            pressure: percent === undefined ? null : percent,
            level: levelOf(percent === undefined ? null : percent),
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
        }

        probes.push(entry)
        electProbe()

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
          var index = probes.indexOf(entry)
          if (index >= 0) probes.splice(index, 1)
          if (activeProbe === entry) {
            activeProbe = null
            publishNone()
            electProbe()
          }
        }
      }, [sessionId])

      return null
    }

    // ---------------------------------------------------------------------
    // The pet overlay
    // ---------------------------------------------------------------------

    // Hysteresis band around the pet while it is collapsed, so a pointer resting
    // on the edge does not make it flicker between revealed and hidden.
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

      // Keep the pet inside the viewport, and restore a saved position. The
      // saved coordinates are dependencies so "Reset position" takes effect
      // without a reload.
      var savedX = snapshot.settings.x
      var savedY = snapshot.settings.y
      React.useEffect(function () {
        function place() {
          var maxX = Math.max(8, window.innerWidth - size - 8)
          var maxY = Math.max(8, window.innerHeight - size - 8)
          var next = savedX === null || savedY === null
            ? {
                x: Math.max(8, window.innerWidth - size - 24),
                y: Math.max(8, window.innerHeight - size - 168),
              }
            : { x: savedX, y: savedY }
          next.x = Math.min(Math.max(8, next.x), maxX)
          next.y = Math.min(Math.max(8, next.y), maxY)
          positionRef.current = next
          setPosition(next)
        }
        place()
        window.addEventListener('resize', place)
        return function () {
          window.removeEventListener('resize', place)
        }
      }, [size, savedX, savedY])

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
      // Collapsed only while mouse-through is on, nothing reveals it and no
      // drag is in progress.
      var collapsed = passThrough && hovered && !ctrlDown && !dragging
      var interactive = !collapsed && (passThrough ? ctrlDown || dragging : true)
      var shownSize = collapsed ? Math.max(16, Math.round(size * 0.3)) : size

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
      var percent = snapshot.pressure
      var outerSize = size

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
            'aria-hidden': 'true',
            style: {
              position: 'absolute',
              left: 0,
              top: 0,
              width: outerSize,
              height: outerSize,
              transform: position
                ? 'translate3d(' + position.x + 'px,' + position.y + 'px,0)'
                : 'translate3d(-9999px,-9999px,0)',
              transition: dragging ? 'none' : 'transform 140ms ease-out',
              pointerEvents: interactive ? 'auto' : 'none',
              cursor: 'grab',
              visibility: position ? 'visible' : 'hidden',
            },
            onPointerDown: onPointerDown,
            onPointerMove: onPointerMove,
            onPointerUp: endDrag,
            onPointerCancel: endDrag,
          },
          h(
            'div',
            {
              className: 'dsh-slime-pet__art',
              style: {
                width: shownSize,
                height: shownSize,
                margin: '0 auto',
                opacity: collapsed ? 0.5 : 1,
                transition: 'width 150ms ease-out, height 150ms ease-out, opacity 150ms ease-out',
              },
            },
            h(SlimeArt, { level: level, size: shownSize })
          ),
          percent === null
            ? null
            : h(
                'div',
                {
                  className: 'dsh-slime-pet__caption',
                  style: {
                    fontSize: Math.max(10, Math.round(size * 0.19)),
                    opacity: collapsed ? 0 : 1,
                  },
                },
                percent + '%'
              )
        )
      )
    }

    // ---------------------------------------------------------------------
    // Original artwork
    // ---------------------------------------------------------------------

    var PALETTE = {
      calm: { body: '#4FBF9F', deep: '#2F8F76', eye: '#12332B' },
      full: { body: '#8CC44A', deep: '#5F8F2E', eye: '#233312' },
      anxious: { body: '#E5A63C', deep: '#A97722', eye: '#3A2A0C' },
      critical: { body: '#E0705E', deep: '#A04134', eye: '#3C140F' },
    }

    // A deliberately generic blob: asymmetric outline, low centre of mass, two
    // dot eyes and a short mouth. The silhouette is computed here, not traced
    // from any existing character, and no third-party artwork is embedded.
    function SlimeArt(props) {
      var level = props.level
      var size = props.size
      var tone = PALETTE[level] || PALETTE.calm
      var bulge = level === 'critical' ? 7 : level === 'anxious' ? 4 : level === 'full' ? 2 : 0
      var bubbles = level === 'critical' ? 4 : level === 'anxious' ? 2 : 0
      var dots = []
      for (var i = 0; i < bubbles; i++) {
        dots.push(
          h('circle', {
            key: 'bubble-' + i,
            className: 'dsh-slime-pet__bubble',
            cx: 24 + i * 17,
            cy: 34 - (i % 2) * 9,
            r: 2 + (i % 3),
            fill: tone.deep,
            opacity: 0.45,
            style: { animationDelay: i * 240 + 'ms' },
          })
        )
      }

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
        h('ellipse', { cx: 50, cy: 89, rx: 27, ry: 4, fill: '#000000', opacity: 0.12 }),
        h('path', {
          className: 'dsh-slime-pet__blob',
          d:
            'M50 13 C69 13 85 30 85 ' + (50 + bulge) +
            ' C85 ' + (74 + bulge) + ' 70 87 50 87' +
            ' C30 87 15 ' + (74 + bulge) + ' 15 ' + (50 + bulge) +
            ' C15 30 31 13 50 13 Z',
          fill: tone.body,
        }),
        h('ellipse', { cx: 37, cy: 39, rx: 9, ry: 6, fill: '#FFFFFF', opacity: 0.26 }),
        dots,
        h('circle', { cx: 39, cy: 52, r: 5, fill: tone.eye }),
        h('circle', { cx: 61, cy: 52, r: 5, fill: tone.eye }),
        h('circle', { cx: 41, cy: 50, r: 1.5, fill: '#FFFFFF', opacity: 0.9 }),
        h('circle', { cx: 63, cy: 50, r: 1.5, fill: '#FFFFFF', opacity: 0.9 }),
        level === 'critical'
          ? h('ellipse', { cx: 50, cy: 68, rx: 6, ry: 5, fill: tone.eye })
          : h('path', {
              d: 'M43 67 Q50 73 57 67',
              stroke: tone.eye,
              strokeWidth: 2.6,
              strokeLinecap: 'round',
              fill: 'none',
            })
      )
    }

    var CSS = [
      '.dsh-slime-pet__blob{transform-origin:50% 88%;animation:dsh-slime-breathe 3.6s ease-in-out infinite}',
      '@keyframes dsh-slime-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.04,0.94)}}',
      '[data-slime-pet="anxious"] .dsh-slime-pet__blob{animation-duration:1.1s}',
      '[data-slime-pet="critical"] .dsh-slime-pet__blob{animation-duration:0.7s}',
      '.dsh-slime-pet__bubble{animation:dsh-slime-bubble 1.8s ease-in-out infinite;transform-box:fill-box}',
      '@keyframes dsh-slime-bubble{0%,100%{transform:translateY(0);opacity:.3}50%{transform:translateY(-4px);opacity:.65}}',
      '.dsh-slime-pet__caption{position:absolute;left:50%;bottom:-16px;transform:translateX(-50%);color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:1px 5px;line-height:1.4;white-space:nowrap;transition:opacity 150ms ease-out}',
      '@media (prefers-reduced-motion: reduce){.dsh-slime-pet__blob,.dsh-slime-pet__bubble{animation:none!important}}',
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

        var percent = snapshot.pressure
        var level = snapshot.level || 'calm'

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
            null,
            h('span', { style: PRIMARY }, t('status.label')),
            h(
              'span',
              { style: SECONDARY, 'data-slime-pet-status': level },
              percent === null
                ? t('status.none')
                : t('status.value', { percent: percent, level: t('level.' + level) })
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
        "An original slime that follows the selected Session's context usage. Mouse-through is on by default: hovering hides it, Ctrl reveals it for dragging and resizing.",
      'passThrough.label': 'Mouse-through',
      'passThrough.hint':
        'Hovering hides the pet. Hold Ctrl to show, click and drag it. Turn this off to interact without Ctrl.',
      'size.label': 'Size',
      'position.reset': 'Reset position',
      'status.label': 'Selected Session',
      'status.none': 'No context reading yet.',
      'status.value': 'Context {percent}% ({level}).',
      'level.calm': 'calm',
      'level.full': 'busy',
      'level.anxious': 'crowded',
      'level.critical': 'nearly full',
      'section.title': 'Slime pet',
      'section.intro': 'The pet mirrors the Session you are viewing. Switching Sessions switches its reading.',
    }

    var ZH = {
      'meta.title': '史莱姆宠物',
      'meta.description':
        '跟随当前选中会话上下文占用率的原创史莱姆。默认鼠标穿透：鼠标经过时收起，按住 Ctrl 可显示、点击和拖动。',
      'passThrough.label': '鼠标穿透',
      'passThrough.hint': '开启后鼠标经过时宠物会收起；按住 Ctrl 可显示、点击和拖动。关闭后无需 Ctrl 即可操作。',
      'size.label': '尺寸',
      'position.reset': '重置位置',
      'status.label': '当前会话',
      'status.none': '暂无上下文数据。',
      'status.value': '上下文 {percent}%（{level}）。',
      'level.calm': '平静',
      'level.full': '饱满',
      'level.anxious': '焦躁',
      'level.critical': '将满',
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
