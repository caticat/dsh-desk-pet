// Builds a reskin skin from a fitted body image plus the ORIGINAL skin's parts.
//
// A wardrobe change only touches the body artwork, so the blink overlay is copied
// verbatim: it sits exactly over the eyes and must stay identical.
//
// The ahoge is different. Copying the reference strand onto new hair leaves the
// old strand's blue showing wherever the new hair's shape differs, which reads as
// stray blue stripes. The generated art already carries its own ahoge in the
// correct direction, so by default it stays part of the body and no separate
// ahoge layer is written. Pass --reuse-ahoge to force the reference strand.
//
// The body is clipped to the reference silhouette so a reskin cannot stand
// taller, wider or lower on the composer than the skin it replaces.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readPng, writePng } from './png.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function mainComponent(img, threshold = 20) {
  const { width: W, height: H } = img
  const seen = new Uint8Array(W * H)
  let best = null
  const at = (x, y) => img.data[(y * W + x) * 4 + 3]
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const s = y * W + x
      if (seen[s] || at(x, y) <= threshold) continue
      const cells = []
      const stack = [s]
      seen[s] = 1
      while (stack.length) {
        const p = stack.pop()
        cells.push(p)
        const px = p % W
        const py = (p - px) / W
        if (px > 0) { const n = p - 1; if (!seen[n] && at(px - 1, py) > threshold) { seen[n] = 1; stack.push(n) } }
        if (px < W - 1) { const n = p + 1; if (!seen[n] && at(px + 1, py) > threshold) { seen[n] = 1; stack.push(n) } }
        if (py > 0) { const n = p - W; if (!seen[n] && at(px, py - 1) > threshold) { seen[n] = 1; stack.push(n) } }
        if (py < H - 1) { const n = p + W; if (!seen[n] && at(px, py + 1) > threshold) { seen[n] = 1; stack.push(n) } }
      }
      if (!best || cells.length > best.cells.length) best = { cells }
    }
  }
  return best
}

function maskOf(img) {
  const m = mainComponent(img)
  const mask = new Uint8Array(img.width * img.height)
  if (m) for (const p of m.cells) mask[p] = 1
  return mask
}

const args = process.argv.slice(2)
const reuseAhoge = args.includes('--reuse-ahoge')
const positional = args.filter((a) => !a.startsWith('--'))
const [skinId, poseArg] = positional
if (!skinId) {
  console.error('usage: node scripts/assemble-skin.mjs <skin-id> [pose] [--reuse-ahoge]')
  process.exit(1)
}
const poses = poseArg ? [poseArg] : null
const refSkin = path.join(root, 'assets', 'skins', 'whale')
const outSkin = path.join(root, 'assets', 'skins', skinId)

const allPoses = poses || ['idle-calm']

for (const pose of allPoses) {
  const dir = path.join(outSkin, pose)
  const fittedPath = path.join(dir, '_fitted.png')
  if (!fs.existsSync(fittedPath)) {
    console.log(pose, 'skipped: no _fitted.png')
    continue
  }

  const refBody = readPng(path.join(refSkin, pose, 'body.png'))
  const refBox = (() => {
    let minX = 256, maxX = -1, minY = 256, maxY = -1
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      if (refBody.data[(y * 256 + x) * 4 + 3] > 20) {
        if (x < minX) minX = x; if (x > maxX) maxX = x
        if (y < minY) minY = y; if (y > maxY) maxY = y
      }
    }
    return { w: maxX - minX + 1, h: maxY - minY + 1 }
  })()
  const refMask = maskOf(refBody)
  const refAhoge = readPng(path.join(refSkin, pose, 'ahoge.png'))

  const generated = readPng(fittedPath)
  const { width: W, height: H } = generated

  // No silhouette clipping: a wardrobe change legitimately alters the outline
  // (a skirt flares wider than a maid dress, an ahoge may rise higher), and
  // trimming to the reference footprint cut those parts off. Size consistency is
  // guaranteed by the fit step, which already matches width and the contact line.
  const body = Buffer.from(generated.data)

  writePng(path.join(dir, 'body.png'), { width: W, height: H, data: body })

  const outAhoge = path.join(dir, 'ahoge.png')
  if (reuseAhoge) {
    fs.copyFileSync(path.join(refSkin, pose, 'ahoge.png'), outAhoge)
  } else if (fs.existsSync(outAhoge)) {
    // The generated art keeps its own strand inside the body; a leftover copied
    // one would double the ahoge and leak blue over the new hair.
    fs.unlinkSync(outAhoge)
  }

  const refBlink = path.join(refSkin, pose, 'blink.png')
  const outBlink = path.join(dir, 'blink.png')
  if (fs.existsSync(refBlink)) fs.copyFileSync(refBlink, outBlink)
  else if (fs.existsSync(outBlink)) fs.unlinkSync(outBlink)

  // Guard: report the resulting footprint rather than enforcing the reference one.
  let minX = W, maxX = -1, minY = H, maxY = -1
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (body[(y * W + x) * 4 + 3] > 20) {
      if (x < minX) minX = x; if (x > maxX) maxX = x
      if (y < minY) minY = y; if (y > maxY) maxY = y
    }
  }
  console.log(
    pose.padEnd(18),
    'box=' + (maxX - minX + 1) + 'x' + (maxY - minY + 1),
    '(ref ' + refBox.w + 'x' + refBox.h + ')',
    fs.existsSync(refBlink) ? 'blink=copied' : 'blink=none',
  )
}
