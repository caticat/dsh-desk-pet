import { writeSettings } from './state.js'
import { React } from './runtime.js'
import { nowMs, prefersReducedMotion } from './motion.js'

// Where the pet stands on the composer card.
//
// Vertically it always rests with its base on the card's top edge, so it rises
// and falls as the draft grows and shrinks.
//
// Horizontally it keeps where it was dropped. `preferredX` is the pet's current
// horizontal centre, so releasing a drag beside the card's left edge lands
// there rather than snapping back to one fixed fraction. Only when there is no
// usable preference does it fall back to a sensible default on the card.
function restingPosition(surface, size, preferredX, overhang) {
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

  // Contact: the pet's sitting line meets the card's top edge (with optional
  // overhang so dangling feet drape slightly over the border).
  var y = surface.top - size + (overhang || 0)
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
export var REVEAL_PADDING = 26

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

export var PHYSICS = {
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

// Airborne visuals follow velocity. Contact starts a damped squash at the
// sitting line, even when the first rebound is still travelling upwards.
export function flightVisual(flight, skin, overhang, size) {
  const gel = skin === 'slime'
  const strength = gel ? 1.9 : skin?.startsWith('ai-') ? .58 : skin === 'sakiko' ? .65 : skin === 'whale-hoodie' ? .87 : 1
  const speed = Math.min(1,Math.abs(flight.vy)/950)
  const lean = Math.max(-1, Math.min(1,flight.vx/1050))
  const age = flight.contactAge
  const grounded = age !== undefined
  const pose = grounded ? 'landing' : flight.vy < 0 ? 'rising' : 'falling'
  const compression = grounded ? flight.impact * Math.exp(-age/85) * Math.cos(age/39) : 0
  const stretch = strength * (grounded ? -.12*compression : speed*(flight.vy < 0 ? .037 : .071))
  const angle = grounded ? 3*lean*compression : (lean*12 + (flight.vy < 0 ? 3 : -3)*speed) * (gel ? .55 : strength)
  return {
    pose,
    origin: grounded ? '50% '+(gel ? 90 : 100-100*overhang/size)+'%' : '50% 52%',
    transform: 'rotate('+angle.toFixed(2)+'deg) scale('+(1-stretch*.72).toFixed(3)+','+(1+stretch).toFixed(3)+')',
  }
}

export function usePhysics({
  size, skin, overhang, savedX, savedY, snapToSurface, anchor, resetPosition, settleTick,
  positionRef, setPosition, flightRef, dragRef, anchorRef, preferredXRef, launchRef, enabled,
}) {
  const previousReset = React.useRef(resetPosition)
  const wasSnapped = React.useRef(snapToSurface)
  // Resolve the new perch before paint when the sprite size changes.
  const usePlacementEffect = React.useLayoutEffect || React.useEffect
  usePlacementEffect(function () {
    const reset = previousReset.current !== resetPosition
    previousReset.current = resetPosition
    const detach = wasSnapped.current && !snapToSurface && savedX === null && savedY === null
    wasSnapped.current = snapToSurface
    if (reset) preferredXRef.current = null
    if (reset || !snapToSurface || !enabled) flightRef.current = null
    var frame = 0
    var disposed = false

    function apply(next, force) {
      if (disposed || !next) return
      var prev = positionRef.current
      if (!force && prev && prev.x === next.x && prev.y === next.y) return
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
        frame = 0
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
          var target = surface.top - size + overhang
          contactY = Math.max(8, Math.min(floorY, target))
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

        if (flight.contactAge !== undefined) {
          if (contactY > flight.surfaceY + 8) flight.contactAge = undefined
          else flight.contactAge += dt * 1000
        }
        flight.surfaceY = contactY
        flight.y = Math.min(flight.y, contactY)
        // Launching from below the card must not count as a hard collision.
        if (flight.y >= contactY && flight.vy >= 0) {
          if (flight.contactAge === undefined) {
            flight.contactAge = 0
            flight.impact = Math.min(1, flight.vy / 950)
          }
          if (flight.vy * PHYSICS.restitution < PHYSICS.sleepSpeed) flight.vy = 0
          if (Math.abs(flight.vy) > PHYSICS.sleepSpeed) {
            flight.vy = -Math.abs(flight.vy) * PHYSICS.restitution
            flight.vx *= PHYSICS.friction
            flight.bounces += 1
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

        var resting =
          flight.y >= contactY - 0.5 &&
          Math.abs(flight.vy) < PHYSICS.sleepSpeed &&
          Math.abs(flight.vx) < PHYSICS.sleepSpeed

        if (resting && flight.contactAge !== undefined &&
            (flight.impact < .13 || flight.contactAge >= 160 + flight.impact*120)) {
          // Snap exactly onto the surface: a resting pet must not sit a fraction
          // of a pixel above or beside its stand, which would show as a seam.
          flight.y = contactY
          flight.x = Math.min(Math.max(minX, flight.x), maxX)
          // Remember where it came to rest so a later re-placement keeps the
          // column the user threw it into.
          preferredXRef.current = flight.x + size / 2
          flightRef.current = null
          apply({ x: flight.x, y: flight.y },true)
          return
        }
        apply({ x: flight.x, y: flight.y },true)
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
      var next = restingPosition(anchor || null, size, preferredXRef.current, overhang)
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
      // Free placement keeps the exact release point. The settings update
      // will reapply it after this handler returns.
      if (!snapToSurface) return
      const surface = anchorRef.current
      const nearEdge = surface && from && from.y >= surface.top - size + overhang - 10
      if (!from || !enabled || prefersReducedMotion() || (nearEdge && vy >= -180)) {
        // A short adjustment along the edge should stay under the pointer.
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

    function schedule() {
      if (frame) return
      frame = window.requestAnimationFrame(function () {
        frame = 0
        place()
      })
    }

    // A changed anchor or skin cancels the old RAF. Resume an in-flight
    // throw against the new geometry rather than stranding it mid-air.
    if (detach && !reset && positionRef.current) {
      const { x, y } = positionRef.current
      writeSettings({ x, y })
    } else if (flightRef.current) fly()
    else place()

    // Scrolling moves the surfaces under the pet; observe the scroll
    // container of the page and the window, plus layout changes.
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, true)

    // The overlay already observes the DOM and passes measured anchors here.
    return function () {
      disposed = true
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule, true)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [size, skin, overhang, savedX, savedY, snapToSurface, anchor, resetPosition, settleTick, enabled])
}
