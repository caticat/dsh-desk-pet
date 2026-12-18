
var ANCHOR_MIN_WIDTH = 240
var ANCHOR_MAX_DEPTH = 8

export function rectOf(node) {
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

function directComposerCard() {
  var doc = window.document
  if (!doc || typeof doc.querySelectorAll !== 'function') return null
  var nodes
  try {
    nodes = doc.querySelectorAll('[data-composer-card]')
  } catch (error) {
    return null
  }
  if (!nodes || !nodes.length) return null
  var viewWidth = window.innerWidth || 0
  var viewHeight = window.innerHeight || 0
  var best = null
  var bestScore = -1
  for (var i = 0; i < nodes.length; i++) {
    var node = nodes[i]
    if (node.closest && node.closest('.dsh-desk-pet')) continue
    var rect = rectOf(node)
    if (!rect || rect.width < ANCHOR_MIN_WIDTH || rect.height < 16) continue
    if (viewWidth && rect.width > viewWidth - 8) continue
    if (rect.top < 0 || (viewHeight && rect.top > viewHeight)) continue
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
      best = {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
        source: 'composer-card-direct',
        depth: 0,
        element: node,
      }
    }
  }
  return best
}

export function composerAnchor() {
  // Prefer querying `[data-composer-card]` directly so the pet stays
  // anchored even when the inner editor is temporarily non-editable
  // (`contenteditable="false"` during streaming/inert/disabled phases).
  var direct = directComposerCard()
  if (direct) {
    lastAnchorTrace = [{
      depth: 0,
      tag: direct.element && direct.element.tagName ? direct.element.tagName : 'DIV',
      cls: direct.element && typeof direct.element.className === 'string' ? direct.element.className.slice(0, 80) : '',
      w: Math.round(direct.width),
      h: Math.round(direct.height),
      top: Math.round(direct.top),
      ok: true,
      card: true,
    }]
    return direct
  }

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

export var lastAnchorTrace = []
