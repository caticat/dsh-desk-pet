// Fits generated skin art onto the 256x256 pet canvas by matching the CHARACTER's
// own bounding box to the reference sprite's, not by scaling the whole canvas.
//
// Scaling the canvas would keep whatever margin the generator chose and quietly
// change how big the pet looks next to the existing skin. Aligning the character
// means the new skin stands, sits and overhangs the composer exactly like the old
// one. Sparkle islands are dropped first: decoration is drawn in code.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readPng, writePng } from './png.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(root, 'assets', 'skins')

function alpha(img, x, y) {
  return img.data[(y * img.width + x) * 4 + 3]
}

// Largest opaque island = the character. Everything else is decoration.
function mainComponent(img, threshold = 20) {
  const { width: W, height: H } = img
  const seen = new Uint8Array(W * H)
  let best = null
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const s = y * W + x
      if (seen[s] || alpha(img, x, y) <= threshold) continue
      const cells = []
      const stack = [s]
      seen[s] = 1
      while (stack.length) {
        const p = stack.pop()
        cells.push(p)
        const px = p % W
        const py = (p - px) / W
        if (px > 0) { const n = p - 1; if (!seen[n] && alpha(img, px - 1, py) > threshold) { seen[n] = 1; stack.push(n) } }
        if (px < W - 1) { const n = p + 1; if (!seen[n] && alpha(img, px + 1, py) > threshold) { seen[n] = 1; stack.push(n) } }
        if (py > 0) { const n = p - W; if (!seen[n] && alpha(img, px, py - 1) > threshold) { seen[n] = 1; stack.push(n) } }
        if (py < H - 1) { const n = p + W; if (!seen[n] && alpha(img, px, py + 1) > threshold) { seen[n] = 1; stack.push(n) } }
      }
      if (!best || cells.length > best.cells.length) best = { cells, size: cells.length }
    }
  }
  return best
}

function bboxOf(img, mask) {
  let minX = img.width
  let maxX = -1
  let minY = img.height
  let maxY = -1
  for (const p of mask) {
    const px = p % img.width
    const py = (p - px) / img.width
    if (px < minX) minX = px
    if (px > maxX) maxX = px
    if (py < minY) minY = py
    if (py > maxY) maxY = py
  }
  return { minX, maxX, minY, maxY, w: maxX - minX + 1, h: maxY - minY + 1 }
}

// Keep only the main island (drop sparkles and stray marks).
function isolateCharacter(img) {
  const main = mainComponent(img)
  const keep = new Uint8Array(img.width * img.height)
  for (const p of main.cells) keep[p] = 1
  const out = Buffer.from(img.data)
  for (let i = 0; i < img.width * img.height; i++) {
    if (!keep[i]) { out[i * 4] = 0; out[i * 4 + 1] = 0; out[i * 4 + 2] = 0; out[i * 4 + 3] = 0 }
  }
  return { data: out, bbox: bboxOf(img, main.cells) }
}

function bilinear(img, fx, fy) {
  const { width: W, height: H, data } = img
  const x0 = Math.min(W - 1, Math.max(0, Math.floor(fx)))
  const y0 = Math.min(H - 1, Math.max(0, Math.floor(fy)))
  const x1 = Math.min(W - 1, x0 + 1)
  const y1 = Math.min(H - 1, y0 + 1)
  const tx = fx - x0
  const ty = fy - y0
  const i00 = (y0 * W + x0) * 4
  const i10 = (y0 * W + x1) * 4
  const i01 = (y1 * W + x0) * 4
  const i11 = (y1 * W + x1) * 4
  // Premultiply so transparent pixels do not drag colour into the edges.
  const a00 = data[i00 + 3] / 255
  const a10 = data[i10 + 3] / 255
  const a01 = data[i01 + 3] / 255
  const a11 = data[i11 + 3] / 255
  const a = a00 * (1 - tx) * (1 - ty) + a10 * tx * (1 - ty) + a01 * (1 - tx) * ty + a11 * tx * ty
  if (a <= 0) return [0, 0, 0, 0]
  const out = [0, 0, 0, 0]
  for (let c = 0; c < 3; c++) {
    const v =
      data[i00 + c] * a00 * (1 - tx) * (1 - ty) +
      data[i10 + c] * a10 * tx * (1 - ty) +
      data[i01 + c] * a01 * (1 - tx) * ty +
      data[i11 + c] * a11 * tx * ty
    out[c] = Math.round(v / a)
  }
  out[3] = Math.round(a * 255)
  return out
}

function fitToCanvas(src, srcBox, dstBox, size) {
  const canvas = Buffer.alloc(size * size * 4)
  const sx = srcBox.w / dstBox.w
  const sy = srcBox.h / dstBox.h
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x < dstBox.minX || x > dstBox.maxX || y < dstBox.minY || y > dstBox.maxY) continue
      const fx = srcBox.minX + (x - dstBox.minX) * sx
      const fy = srcBox.minY + (y - dstBox.minY) * sy
      const px = bilinear(src, fx, fy)
      const di = (y * size + x) * 4
      canvas[di] = px[0]
      canvas[di + 1] = px[1]
      canvas[di + 2] = px[2]
      canvas[di + 3] = px[3]
    }
  }
  return canvas
}

const [sourceArg, outId, poseArg] = process.argv.slice(2)
if (!sourceArg || !outId) {
  console.error('usage: node scripts/fit-skin.mjs <source.png> <skin-id> [pose]')
  process.exit(1)
}
const pose = poseArg || 'idle-calm'

const reference = readPng(path.join(root, 'assets', 'whale', pose + '.png'))
const refMain = mainComponent(reference)
const refChar = bboxOf(reference, refMain.cells)
console.log('reference character box:', JSON.stringify(refChar))

const generated = readPng(path.resolve(root, sourceArg))
const genChar = isolateCharacter(generated)
console.log('generated character box:', JSON.stringify(genChar.bbox))

// The ahoge rises well above the head, so matching the whole bounding box would
// squash the character to make room for it. Align on the HEAD instead: the widest
// row of the character is the hair line, which is stable across outfits.
function widestRow(img, mask) {
  const rows = new Map()
  for (const p of mask) {
    const py = Math.floor(p / img.width)
    rows.set(py, (rows.get(py) || 0) + 1)
  }
  let bestY = 0
  let bestN = -1
  for (const [y, n] of rows) if (n > bestN) { bestN = n; bestY = y }
  return bestY
}

const refRows = new Map()
for (const p of refMain.cells) {
  const py = Math.floor(p / reference.width)
  refRows.set(py, (refRows.get(py) || 0) + 1)
}
const genMaskCells = []
for (let i = 0; i < generated.width * generated.height; i++) {
  if (genChar.data[i * 4 + 3] > 20) genMaskCells.push(i)
}
const refWidest = widestRow(reference, refMain.cells)
const genWidest = widestRow(generated, genMaskCells)
console.log('widest row: reference y=' + refWidest + ', generated y=' + genWidest)

// Scale by WIDTH only (features stay proportional), then anchor so the character's
// BOTTOM sits on the reference's bottom. The pet stands on the composer, so the
// contact line is what must match; the ahoge may legitimately reach higher than
// the reference's, and squeezing the whole box to fit it would shrink the body.
const scale = refChar.w / genChar.bbox.w
const anchorX = refChar.minX
const anchorY = refChar.maxY - (genChar.bbox.maxY - genChar.bbox.minY) * scale
console.log('scale=' + scale.toFixed(4), 'anchor=(' + anchorX.toFixed(1) + ',' + anchorY.toFixed(1) + ')')

const fitted = (() => {
  const size = 256
  const canvas = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const fx = genChar.bbox.minX + (x - anchorX) / scale
      const fy = genChar.bbox.minY + (y - anchorY) / scale
      if (fx < genChar.bbox.minX || fx > genChar.bbox.maxX) continue
      if (fy < genChar.bbox.minY || fy > genChar.bbox.maxY) continue
      const px = bilinear({ width: generated.width, height: generated.height, data: genChar.data }, fx, fy)
      const di = (y * size + x) * 4
      canvas[di] = px[0]
      canvas[di + 1] = px[1]
      canvas[di + 2] = px[2]
      canvas[di + 3] = px[3]
    }
  }
  return canvas
})()

const dir = path.join(OUT, outId, pose)
fs.mkdirSync(dir, { recursive: true })
writePng(path.join(dir, '_fitted.png'), { width: 256, height: 256, data: fitted })

const fittedBox = (() => {
  let minX = 256, maxX = -1, minY = 256, maxY = -1
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    if (fitted[(y * 256 + x) * 4 + 3] > 20) {
      if (x < minX) minX = x; if (x > maxX) maxX = x
      if (y < minY) minY = y; if (y > maxY) maxY = y
    }
  }
  return { minX, maxX, minY, maxY, w: maxX - minX + 1, h: maxY - minY + 1 }
})()
console.log('fitted character box:', JSON.stringify(fittedBox))
console.log('width delta vs reference:', fittedBox.w - refChar.w, 'px')
console.log('height delta vs reference:', fittedBox.h - refChar.h, 'px')
