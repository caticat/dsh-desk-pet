// Rebuilds the ahoge/body split for every whale pose.
//
// The ahoge layer carries a 14px "tuck-in" band at its root: the bottom row of the
// strand repeated downward so a swing never opens a gap against the head. That band
// lives BEHIND the body. Subtracting the whole ahoge layer from the body therefore
// punched the band out of the body too, exposing a flat blue strip in front of the
// hair ornament on every pose. Only the real ahoge silhouette is subtracted here.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readPng, writePng } from './png.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'assets', 'whale')
const layerDir = path.join(root, 'assets', 'skins', 'whale')

const poses = [
  'idle-calm',
  'idle-full',
  'idle-anxious',
  'idle-critical',
  'thinking',
  'working-calm',
  'working-stressed',
  'waiting',
  'grabbed',
]

const OP = 20
const TUCK = 14

function alpha(img, x, y) {
  return img.data[(y * img.width + x) * 4 + 3]
}

function isWhiteBand(img, x, y) {
  const i = (y * img.width + x) * 4
  const d = img.data
  return d[i + 3] > 230 && d[i + 2] > 205 && d[i + 1] > 205 && d[i] > 215
}

// The character is the largest connected opaque component; sparkles and stray
// marks are separate islands.
function mainMask(img) {
  const { width: W, height: H } = img
  const seen = new Uint8Array(W * H)
  const mask = new Uint8Array(W * H)
  let best = null
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const start = y * W + x
      if (seen[start] || alpha(img, x, y) <= OP) continue
      const cells = []
      const stack = [start]
      seen[start] = 1
      while (stack.length) {
        const p = stack.pop()
        cells.push(p)
        const px = p % W
        const py = (p - px) / W
        if (px > 0) {
          const n = p - 1
          if (!seen[n] && alpha(img, px - 1, py) > OP) { seen[n] = 1; stack.push(n) }
        }
        if (px < W - 1) {
          const n = p + 1
          if (!seen[n] && alpha(img, px + 1, py) > OP) { seen[n] = 1; stack.push(n) }
        }
        if (py > 0) {
          const n = p - W
          if (!seen[n] && alpha(img, px, py - 1) > OP) { seen[n] = 1; stack.push(n) }
        }
        if (py < H - 1) {
          const n = p + W
          if (!seen[n] && alpha(img, px, py + 1) > OP) { seen[n] = 1; stack.push(n) }
        }
      }
      if (!best || cells.length > best.length) best = cells
    }
  }
  for (const p of best) mask[p] = 1
  return { mask, cells: best }
}

// Every separate opaque island drawn alongside the character: the sparkles that
// used to be baked into the artwork. They are removed before the split so the
// decoration can live purely in the animated overlay. The `?` / `!` speech glyph
// is such an island too, so it is preserved explicitly per pose.
function decorationMask(img, mainCells, keepBubbles) {
  const { width: W, height: H } = img
  const seen = new Uint8Array(W * H)
  const drop = new Uint8Array(W * H)
  const mainSize = mainCells.length
  for (const p of mainCells) seen[p] = 1
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const start = y * W + x
      if (seen[start] || alpha(img, x, y) <= OP) continue
      const cells = []
      const stack = [start]
      seen[start] = 1
      let minX = W
      let maxX = -1
      let minY = H
      let maxY = -1
      while (stack.length) {
        const p = stack.pop()
        cells.push(p)
        const px = p % W
        const py = (p - px) / W
        if (px < minX) minX = px
        if (px > maxX) maxX = px
        if (py < minY) minY = py
        if (py > maxY) maxY = py
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = px + dx
          const ny = py + dy
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue
          const n = ny * W + nx
          if (!seen[n] && alpha(img, nx, ny) > OP) { seen[n] = 1; stack.push(n) }
        }
      }
      if (cells.length <= 15) continue
      if (cells.length >= mainSize * 0.05) continue
      const kept = keepBubbles.some(
        (b) => b.minX === minX && b.minY === minY && b.maxX === maxX && b.maxY === maxY,
      )
      if (kept) continue
      for (const p of cells) drop[p] = 1
    }
  }
  return drop
}

// The `?` (thinking) and `!` (waiting) glyphs are meaning, not decoration, so
// their bounding boxes are measured once and kept in the body artwork.
const BUBBLE_BOXES = {
  thinking: [{ minX: 190, minY: 38, maxX: 221, maxY: 85 }],
  waiting: [{ minX: 202, minY: 51, maxX: 227, maxY: 103 }],
}

for (const pose of poses) {
  const orig = readPng(path.join(srcDir, pose + '.png'))
  const W = orig.width
  const H = orig.height
  const { mask: main, cells: mainCells } = mainMask(orig)

  // Clear the baked-in sparkles first: decoration belongs to the animated overlay
  // now, and leaving them in would also resurrect them on every rebuild.
  const drop = decorationMask(orig, mainCells, BUBBLE_BOXES[pose] || [])
  let cleaned = 0
  for (let i = 0; i < W * H; i++) {
    if (!drop[i]) continue
    orig.data[i * 4] = 0
    orig.data[i * 4 + 1] = 0
    orig.data[i * 4 + 2] = 0
    orig.data[i * 4 + 3] = 0
    cleaned++
  }

  // Real headband top per column, requiring a solid 2x2 white block so the ahoge's
  // antialiased fringe never triggers the detection.
  const bandTop = new Int32Array(W).fill(999)
  for (let x = 74; x <= 140 && x < W; x++) {
    const from = x < 90 ? 52 : 46
    for (let y = from; y <= 86 && y < H; y++) {
      if (!main[y * W + x]) continue
      if (isWhiteBand(orig, x, y) && isWhiteBand(orig, x + 1, y) &&
          isWhiteBand(orig, x, y + 1) && isWhiteBand(orig, x + 1, y + 1)) {
        bandTop[x] = y
        break
      }
    }
  }

  const cutY = new Int32Array(W).fill(999)
  for (let x = 74; x <= 138 && x < W; x++) {
    let min = 999
    for (let dx = -2; dx <= 2; dx++) {
      const nx = x + dx
      if (nx >= 0 && nx < W && bandTop[nx] < min) min = bandTop[nx]
    }
    if (min < 999) cutY[x] = min - 3
  }

  // The ahoge arc plus the left strand, clipped to stay above the headband.
  const ahoMask = new Uint8Array(W * H)
  for (let y = 32; y <= 86 && y < H; y++) {
    let strandEnd = -1
    if (y >= 50) {
      let runStart = -1
      let runEnd = -1
      for (let x = 40; x <= 108 && x < W; x++) {
        const opaque = main[y * W + x]
        if (opaque && runStart === -1) runStart = x
        else if (!opaque && runStart !== -1) { runEnd = x - 1; break }
      }
      if (runStart !== -1 && runEnd !== -1 && runStart <= 76) {
        for (let rx = runEnd + 1; rx <= 124 && rx < W; rx++) {
          if (main[y * W + rx]) { strandEnd = runEnd; break }
        }
      }
    }
    for (let x = 40; x <= 124 && x < W; x++) {
      const i = y * W + x
      if (!main[i]) continue
      if (strandEnd !== -1) {
        if (x <= strandEnd) ahoMask[i] = 1
        else if (x <= 122 && y < cutY[x]) ahoMask[i] = 1
      } else if (y <= 56 && x <= 122 && y < cutY[x]) {
        ahoMask[i] = 1
      }
    }
  }

  // Keep only the island connected to the apex so stray hair never leaks in.
  let seed = -1
  for (let y = 32; y <= 50 && seed === -1 && y < H; y++) {
    for (let x = 60; x <= 110 && x < W; x++) {
      if (ahoMask[y * W + x]) { seed = y * W + x; break }
    }
  }
  const clean = new Uint8Array(W * H)
  if (seed !== -1) {
    const stack = [seed]
    clean[seed] = 1
    while (stack.length) {
      const p = stack.pop()
      const px = p % W
      const py = (p - px) / W
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue
          const nx = px + dx
          const ny = py + dy
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue
          const n = ny * W + nx
          if (ahoMask[n] && !clean[n]) { clean[n] = 1; stack.push(n) }
        }
      }
    }
  }

  // body keeps every original pixel except the real ahoge silhouette.
  const body = Buffer.from(orig.data)
  const aho = Buffer.alloc(W * H * 4)
  for (let i = 0; i < W * H; i++) {
    if (!clean[i]) continue
    orig.data.copy(aho, i * 4, i * 4, i * 4 + 4)
    body[i * 4] = 0
    body[i * 4 + 1] = 0
    body[i * 4 + 2] = 0
    body[i * 4 + 3] = 0
  }

  // Tuck-in band: repeat the ahoge's lowest solid row downward so a swing never
  // opens a gap against the head. It is only filled INSIDE the character's own
  // footprint: outside the silhouette there is nothing to hide behind, so filling
  // there would stick a flat blue block out beside the head.
  let tucked = 0
  for (let x = 76; x <= 124 && x < W; x++) {
    let bottom = -1
    for (let y = 36; y <= 64 && y < H; y++) {
      if (clean[y * W + x]) bottom = y
    }
    if (bottom < 0) continue
    // Step up a few rows to skip the antialiased tip and use a solid sample.
    let sampleY = bottom
    for (let up = 0; up <= 6; up++) {
      const cy = bottom - up
      if (cy < 0) break
      if (alpha(orig, x, cy) >= 250 && clean[cy * W + x]) { sampleY = cy; break }
    }
    const src = (sampleY * W + x) * 4
    for (let dy = 1; dy <= TUCK; dy++) {
      const ty = bottom + dy
      if (ty >= H) break
      const ti = ty * W + x
      if (clean[ti]) continue
      // Only where the artwork actually has the character, so the band can never
      // protrude past the silhouette.
      if (alpha(orig, x, ty) <= OP) continue
      aho[ti * 4] = orig.data[src]
      aho[ti * 4 + 1] = orig.data[src + 1]
      aho[ti * 4 + 2] = orig.data[src + 2]
      aho[ti * 4 + 3] = orig.data[src + 3]
      tucked++
    }
  }

  writePng(path.join(layerDir, pose, 'ahoge.png'), { width: W, height: H, data: aho })
  writePng(path.join(layerDir, pose, 'body.png'), { width: W, height: H, data: body })

  const ahoCount = clean.reduce((sum, v) => sum + v, 0)
  console.log(
    pose.padEnd(18),
    'sparklesCleared=' + String(cleaned).padStart(5),
    'ahogePx=' + String(ahoCount).padStart(5),
    'tuckInPx=' + String(tucked).padStart(4),
  )
}

console.log('')
console.log('composite audit: the body must carry no hole where the original is solid')
let worst = 0
for (const pose of poses) {
  const orig = readPng(path.join(srcDir, pose + '.png'))
  const body = readPng(path.join(layerDir, pose, 'body.png'))
  const aho = readPng(path.join(layerDir, pose, 'ahoge.png'))
  const W = orig.width
  const H = orig.height
  let missing = 0
  let extra = 0
  let ornamentHoles = 0
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4 + 3
      const oA = orig.data[i] > OP
      const bA = body.data[i] > OP
      const aA = aho.data[i] > OP
      if (oA && !bA && !aA) missing++
      else if (!oA && (bA || aA)) extra++
      if (oA && !bA && y >= 60 && y <= 92 && x >= 74 && x <= 126) ornamentHoles++
    }
  }
  worst = Math.max(worst, ornamentHoles)
  console.log(
    pose.padEnd(18),
    'missing=' + String(missing).padStart(3),
    'extra=' + String(extra).padStart(3),
    'ornamentHoles=' + String(ornamentHoles).padStart(3),
  )
}
console.log('')
console.log(worst === 0 ? 'OK: no flat band in front of the hair ornament' : 'STILL BROKEN: band leak ' + worst)
