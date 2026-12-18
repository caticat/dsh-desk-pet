// Turns a sprite whose transparent background was flattened into a checkerboard
// back into a real alpha image.
//
// The background is keyed by FLOOD FILLING inward from the canvas border rather
// than by matching two grey values: the JPEG-compressed checkerboard has dozens
// of near-identical tones and antialiased edges, and a global colour test would
// either miss patches or eat light-coloured parts of the character. Flooding from
// the border can only ever reach pixels connected to the outside.
import fs from 'node:fs'
import { readPng, writePng } from './png.mjs'

// A pixel is background when it is light and desaturated (both checkerboard tones
// qualify) or within the antialiased ramp between them and the outline.
function isBackgroundish(r, g, b) {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const sat = max - min
  return max > 140 && sat < 26
}

export function decheckerboard(img, opts = {}) {
  const { width: W, height: H, data } = img
  const out = Buffer.from(data)
  const seen = new Uint8Array(W * H)
  const stack = []

  const push = (x, y) => {
    if (x < 0 || x >= W || y < 0 || y >= H) return
    const p = y * W + x
    if (seen[p]) return
    const i = p * 4
    if (!isBackgroundish(data[i], data[i + 1], data[i + 2])) return
    seen[p] = 1
    stack.push(p)
  }

  for (let x = 0; x < W; x++) {
    push(x, 0)
    push(x, H - 1)
  }
  for (let y = 0; y < H; y++) {
    push(0, y)
    push(W - 1, y)
  }

  while (stack.length) {
    const p = stack.pop()
    const px = p % W
    const py = (p - px) / W
    push(px - 1, py)
    push(px + 1, py)
    push(px, py - 1)
    push(px, py + 1)
  }

  // Fully transparent inside the flooded region.
  for (let p = 0; p < W * H; p++) {
    if (seen[p]) out[p * 4 + 3] = 0
  }

  // Soften the one-pixel halo the outline left against the background: any
  // remaining pixel that is still light and desaturated, and touches a cleared
  // pixel, is a blend of the two and must not stay fully opaque.
  const halo = opts.halo !== false
  if (halo) {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const p = y * W + x
        if (seen[p]) continue
        const i = p * 4
        if (!isBackgroundish(out[i], out[i + 1], out[i + 2])) continue
        let touches = false
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = x + dx
          const ny = y + dy
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue
          if (seen[ny * W + nx]) { touches = true; break }
        }
        if (touches) out[i + 3] = 0
      }
    }
  }

  // Report coverage so the caller can tell a clean key from a broken one.
  let kept = 0
  for (let p = 0; p < W * H; p++) {
    if (out[p * 4 + 3] > 20) kept++
  }
  return { width: W, height: H, data: out, kept, total: W * H }
}

const [src, dst] = process.argv.slice(2)
if (src && dst) {
  const img = readPng(src)
  const res = decheckerboard(img)
  writePng(dst, { width: res.width, height: res.height, data: res.data })
  console.log(
    'keyed ' + src + ' -> ' + dst,
    '| subject covers', ((res.kept / res.total) * 100).toFixed(1) + '% of the canvas',
  )
}
