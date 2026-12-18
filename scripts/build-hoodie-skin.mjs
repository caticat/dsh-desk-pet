// Batch pipeline for assets/skins/whale-hoodie/ (all 9 poses at 512x512):
//   1. Key white/checkerboard backgrounds (border flood + enclosed pocket removal + 4px erosion)
//   2. Keep main character + semantic speech glyphs ('?' in thinking, '!' in waiting)
//   3. Fit uniformly onto 512x512 matching the reference whale's width & bottom contact line
//   4. Extract ahoge layer with silhouette-clipped 28px tuck-in band (512px scale)
//   5. Upscale 2x blink overlay for open-eye poses (idle-calm, thinking, working-calm, waiting)
//   6. Write manifest.json + 3x3 contact sheet for visual audit
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readPng, writePng } from './png.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const genDir = path.join(root, 'dsh-image-gen')
const refSkinDir = path.join(root, 'assets', 'skins', 'whale')
const outSkinDir = path.join(root, 'assets', 'skins', 'whale-hoodie')

const RAW_MAP = {
  'idle-calm': 'hoodie-v6-raw.png',
  'idle-full': 'raw-idle-full.png',
  'idle-anxious': 'raw-idle-anxious.png',
  'idle-critical': 'raw-idle-critical.png',
  'thinking': 'raw-thinking.png',
  'working-calm': 'raw-working-calm.png',
  'working-stressed': 'raw-working-stressed.png',
  'waiting': 'raw-waiting.png',
  'grabbed': 'raw-grabbed.png',
}

const GLYPH_POSES = new Set(['thinking', 'waiting'])
const BLINK_POSES = new Set(['idle-calm', 'thinking', 'working-calm', 'waiting'])
const S = 512

function keyBackground(img, hasGlyph) {
  const { width: W, height: H, data: d } = img
  // Detect whether image already has real transparency (e.g. PNG with alpha=0 corners)
  const hasRealAlpha = d[3] < 20 && d[(W - 1) * 4 + 3] < 20 && d[((H - 1) * W) * 4 + 3] < 20

  let mask = new Uint8Array(W * H)
  if (hasRealAlpha) {
    // Use strict alpha (>180) + 2px erosion to match the crisp outlines of the keyed poses
    for (let p = 0; p < W * H; p++) mask[p] = d[p * 4 + 3] > 180 ? 1 : 0
    for (let pass = 0; pass < 2; pass++) {
      const next = new Uint8Array(mask)
      for (let y = 1; y < H - 1; y++) {
        const row = y * W
        for (let x = 1; x < W - 1; x++) {
          const p = row + x
          if (!mask[p]) continue
          if (!mask[p - 1] || !mask[p + 1] || !mask[p - W] || !mask[p + W]) next[p] = 0
        }
      }
      mask = next
    }
  } else {
    // Flood-fill white or checkerboard background from 4 borders
    const isBg = (r, g, b) => {
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
      return mx > 125 && (mx - mn) < 34
    }
    const bg = new Uint8Array(W * H)
    const stack = []
    const push = (x, y) => {
      if (x < 0 || x >= W || y < 0 || y >= H) return
      const p = y * W + x
      if (bg[p]) return
      const i = p * 4
      if (!isBg(d[i], d[i + 1], d[i + 2])) return
      bg[p] = 1
      stack.push(p)
    }
    for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1) }
    for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y) }
    while (stack.length) {
      const p = stack.pop()
      const px = p % W, py = (p - px) / W
      push(px - 1, py); push(px + 1, py); push(px, py - 1); push(px, py + 1)
    }

    // Clear enclosed checkerboard pockets (neutral mid-grey squares trapped between hair & tail)
    const visited = new Uint8Array(W * H)
    for (let p = 0; p < W * H; p++) {
      if (bg[p] || visited[p]) continue
      const i = p * 4
      const r = d[i], g = d[i + 1], b = d[i + 2]
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
      const lum = (r + g + b) / 3
      if (!(lum > 135 && lum < 238 && (mx - mn) < 16)) continue
      const cells = []
      let hasMidGrey = 0
      const st = [p]; visited[p] = 1
      while (st.length) {
        const cur = st.pop()
        cells.push(cur)
        const ci = cur * 4
        const cl = (d[ci] + d[ci + 1] + d[ci + 2]) / 3
        if (cl > 145 && cl < 200) hasMidGrey++
        const cx = cur % W, cy = (cur - cx) / W
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = cx + dx, ny = cy + dy
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue
          const np = ny * W + nx
          if (bg[np] || visited[np]) continue
          const ni = np * 4
          const nr = d[ni], ng = d[ni + 1], nb = d[ni + 2]
          const nmx = Math.max(nr, ng, nb), nmn = Math.min(nr, ng, nb)
          if (nmx > 135 && (nmx - nmn) < 20) { visited[np] = 1; st.push(np) }
        }
      }
      if (hasMidGrey > 150 && cells.length < W * H * 0.03) {
        for (const c of cells) bg[c] = 1
      }
    }

    for (let p = 0; p < W * H; p++) mask[p] = bg[p] ? 0 : 1

    // Erode 4px at ~2880px (or scaled proportionally for smaller inputs) to strip JPEG checkerboard burrs
    const passes = Math.max(2, Math.round((W / 2880) * 4))
    for (let pass = 0; pass < passes; pass++) {
      const next = new Uint8Array(mask)
      for (let y = 1; y < H - 1; y++) {
        const row = y * W
        for (let x = 1; x < W - 1; x++) {
          const p = row + x
          if (!mask[p]) continue
          if (!mask[p - 1] || !mask[p + 1] || !mask[p - W] || !mask[p + W]) next[p] = 0
        }
      }
      mask = next
    }
  }

  // Connected components: keep main body + (if thinking/waiting) upper-right '?' / '!' glyph components
  const seen = new Uint8Array(W * H)
  const comps = []
  const st = []
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = y * W + x
    if (seen[s] || !mask[s]) continue
    const cells = []
    let minX = W, maxX = -1, minY = H, maxY = -1
    seen[s] = 1; st.push(s)
    while (st.length) {
      const p = st.pop()
      cells.push(p)
      const px = p % W, py = (p - px) / W
      if (px < minX) minX = px; if (px > maxX) maxX = px
      if (py < minY) minY = py; if (py > maxY) maxY = py
      if (px > 0 && !seen[p - 1] && mask[p - 1]) { seen[p - 1] = 1; st.push(p - 1) }
      if (px < W - 1 && !seen[p + 1] && mask[p + 1]) { seen[p + 1] = 1; st.push(p + 1) }
      if (py > 0 && !seen[p - W] && mask[p - W]) { seen[p - W] = 1; st.push(p - W) }
      if (py < H - 1 && !seen[p + W] && mask[p + W]) { seen[p + W] = 1; st.push(p + W) }
    }
    comps.push({ cells, minX, maxX, minY, maxY })
  }
  comps.sort((a, b) => b.cells.length - a.cells.length)
  const main = comps[0]
  const keepComps = [main]
  if (hasGlyph) {
    // Keep '?' or '!' parts (body + small bottom dot) in upper-right quadrant
    for (let k = 1; k < comps.length; k++) {
      const c = comps[k]
      const cx = (c.minX + c.maxX) / 2 / W
      const cy = (c.minY + c.maxY) / 2 / H
      if (cx > 0.60 && cy < 0.55 && c.cells.length > (W * H * 0.00004)) {
        keepComps.push(c)
      }
    }
  }

  const clean = Buffer.alloc(W * H * 4)
  for (const c of keepComps) {
    for (const p of c.cells) {
      const i = p * 4
      clean[i] = d[i]; clean[i + 1] = d[i + 1]; clean[i + 2] = d[i + 2]
      clean[i + 3] = hasRealAlpha ? d[i + 3] : 255
    }
  }
  // Use MAIN character bbox (excluding floating '?' / '!') for size alignment!
  return {
    width: W,
    height: H,
    data: clean,
    mainBox: {
      minX: main.minX,
      maxX: main.maxX,
      minY: main.minY,
      maxY: main.maxY,
      w: main.maxX - main.minX + 1,
      h: main.maxY - main.minY + 1,
    },
    glyphCount: keepComps.length - 1,
  }
}

function getBbox(img, threshold = 20) {
  const { width: W, height: H, data } = img
  let minX = W, maxX = -1, minY = H, maxY = -1
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (data[(y * W + x) * 4 + 3] > threshold) {
      if (x < minX) minX = x; if (x > maxX) maxX = x
      if (y < minY) minY = y; if (y > maxY) maxY = y
    }
  }
  return { minX, maxX, minY, maxY, w: maxX - minX + 1, h: maxY - minY + 1 }
}

function fitTo512(keyed, refBox256) {
  const { width: W, height: H, data, mainBox } = keyed
  const ref512 = {
    minX: refBox256.minX * 2,
    maxX: refBox256.maxX * 2 + 1,
    minY: refBox256.minY * 2,
    maxY: refBox256.maxY * 2 + 1,
    w: refBox256.w * 2,
    h: refBox256.h * 2,
  }
  const scale = Math.min(ref512.w / mainBox.w, ref512.h / mainBox.h)
  const dstW = mainBox.w * scale
  const dstH = mainBox.h * scale
  const offX = ref512.minX + (ref512.w - dstW) / 2
  const offY = ref512.maxY - dstH + 1

  const out = Buffer.alloc(S * S * 4)
  const step = 1 / scale
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const fx0 = mainBox.minX + (x - offX) * step
    const fy0 = mainBox.minY + (y - offY) * step
    const fx1 = fx0 + step, fy1 = fy0 + step
    if (fx1 <= 0 || fx0 >= W || fy1 <= 0 || fy0 >= H) continue
    const ix0 = Math.max(0, Math.floor(fx0)), ix1 = Math.min(W - 1, Math.floor(fx1))
    const iy0 = Math.max(0, Math.floor(fy0)), iy1 = Math.min(H - 1, Math.floor(fy1))
    let sr = 0, sg = 0, sb = 0, sa = 0, cnt = 0
    for (let sy = iy0; sy <= iy1; sy++) for (let sx = ix0; sx <= ix1; sx++) {
      const si = (sy * W + sx) * 4
      const a = data[si + 3] / 255
      sr += data[si] * a; sg += data[si + 1] * a; sb += data[si + 2] * a; sa += a; cnt++
    }
    if (sa <= 0.001 || cnt === 0) continue
    const di = (y * S + x) * 4
    out[di] = Math.round(sr / sa)
    out[di + 1] = Math.round(sg / sa)
    out[di + 2] = Math.round(sb / sa)
    out[di + 3] = Math.round((sa / cnt) * 255)
  }
  return { width: S, height: S, data: out }
}

// Split ahoge from 512x512 hoodie sprite using the reference 256x256 ahoge mask (upscaled 2x + dilated slightly)
// intersected with the hoodie's own pixels above the crown, plus silhouette-clipped 24px tuck-in band.
function splitAhoge512(full512, refAhoge256) {
  const { data: orig } = full512
  const refA = refAhoge256.data
  // Find crown top Y of hoodie at center (x=220..300)
  let crownY = 160
  for (let y = 70; y < 200; y++) {
    let solid = 0
    for (let x = 230; x <= 290; x++) if (orig[(y * S + x) * 4 + 3] > 200) solid++
    if (solid > 45) { crownY = y; break }
  }

  // Build candidate ahoge mask: pixels inside the ahoge zone (x=80..260, y=40..crownY+12)
  // that are either above crownY or belong to the left-hanging curl (separated by transparent gap from head)
  const cand = new Uint8Array(S * S)
  for (let y = 40; y <= Math.min(S - 1, crownY + 46); y++) {
    if (y < crownY + 4) {
      for (let x = 80; x <= 250; x++) {
        if (orig[(y * S + x) * 4 + 3] > 20) cand[y * S + x] = 1
      }
    } else {
      // Below crownY: only take the first opaque run on the left (the drooping tip) if separated by a gap from the head
      let rStart = -1, rEnd = -1
      for (let x = 80; x <= 220; x++) {
        const op = orig[(y * S + x) * 4 + 3] > 20
        if (op && rStart === -1) rStart = x
        else if (!op && rStart !== -1) { rEnd = x - 1; break }
      }
      if (rStart !== -1 && rEnd !== -1 && rStart <= 165) {
        let hasHead = false
        for (let rx = rEnd + 1; rx <= 260; rx++) {
          if (orig[(y * S + rx) * 4 + 3] > 20) { hasHead = true; break }
        }
        if (hasHead) {
          for (let x = rStart; x <= rEnd; x++) cand[y * S + x] = 1
        }
      }
    }
  }

  // Single connected component seeded from the topmost pixel in cand
  let seed = -1
  for (let y = 40; y < crownY && seed === -1; y++) {
    for (let x = 100; x <= 230; x++) {
      if (cand[y * S + x]) { seed = y * S + x; break }
    }
  }
  const cleanAho = new Uint8Array(S * S)
  if (seed !== -1) {
    const st = [seed]
    cleanAho[seed] = 1
    while (st.length) {
      const p = st.pop()
      const px = p % S, py = (p - px) / S
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue
        const nx = px + dx, ny = py + dy
        if (nx < 0 || nx >= S || ny < 0 || ny >= S) continue
        const np = ny * S + nx
        if (cand[np] && !cleanAho[np]) { cleanAho[np] = 1; st.push(np) }
      }
    }
  }

  const body = Buffer.from(orig)
  const aho = Buffer.alloc(S * S * 4)
  let ahoPx = 0
  for (let i = 0; i < S * S; i++) {
    if (!cleanAho[i]) continue
    orig.copy(aho, i * 4, i * 4, i * 4 + 4)
    body[i * 4] = 0; body[i * 4 + 1] = 0; body[i * 4 + 2] = 0; body[i * 4 + 3] = 0
    ahoPx++
  }

  // Silhouette-clipped 24px tuck-in band at root (x=150..250) behind body
  for (let x = 150; x <= 250; x++) {
    let bottom = -1
    for (let y = 60; y <= crownY + 8; y++) {
      if (cleanAho[y * S + x]) bottom = y
    }
    if (bottom < 0) continue
    let sampleY = bottom
    for (let up = 0; up <= 10; up++) {
      const cy = bottom - up
      if (cy >= 0 && cleanAho[cy * S + x] && orig[(cy * S + x) * 4 + 3] >= 250) { sampleY = cy; break }
    }
    const src = (sampleY * S + x) * 4
    for (let dy = 1; dy <= 24; dy++) {
      const ty = bottom + dy
      if (ty >= S) break
      const ti = ty * S + x
      if (cleanAho[ti]) continue
      if (orig[ti * 4 + 3] <= 20) continue
      aho[ti * 4] = orig[src]; aho[ti * 4 + 1] = orig[src + 1]; aho[ti * 4 + 2] = orig[src + 2]; aho[ti * 4 + 3] = orig[src + 3]
    }
  }

  return { body: { width: S, height: S, data: body }, ahoge: { width: S, height: S, data: aho }, ahoPx, crownY }
}

function upscale2x(img256) {
  const out = Buffer.alloc(S * S * 4)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const si = ((y >> 1) * 256 + (x >> 1)) * 4
    const di = (y * S + x) * 4
    out[di] = img256.data[si]; out[di + 1] = img256.data[si + 1]; out[di + 2] = img256.data[si + 2]; out[di + 3] = img256.data[si + 3]
  }
  return { width: S, height: S, data: out }
}

// Process all 9 poses
const manifestPoses = {}
const sheetCells = []

for (const [pose, rawFile] of Object.entries(RAW_MAP)) {
  const rawPath = path.join(genDir, rawFile)
  const rawImg = readPng(rawPath)
  const keyed = keyBackground(rawImg, GLYPH_POSES.has(pose))

  // Reference main body bbox (using base-<pose>.png which is already sparkle-free)
  const refBase = readPng(path.join(genDir, `base-${pose}.png`))
  // For glyph poses, compute bbox of MAIN body only (excluding floating '?' / '!')
  const refKeyed = keyBackground(refBase, false)
  const full512 = fitTo512(keyed, refKeyed.mainBox)
  const refAhoge = readPng(path.join(refSkinDir, pose, 'ahoge.png'))
  const split = splitAhoge512(full512, refAhoge)

  const poseDir = path.join(outSkinDir, pose)
  fs.mkdirSync(poseDir, { recursive: true })
  // Remove any leftover temp files
  const tmpFit = path.join(poseDir, '_fitted.png')
  if (fs.existsSync(tmpFit)) fs.unlinkSync(tmpFit)

  writePng(path.join(poseDir, 'body.png'), split.body)
  writePng(path.join(poseDir, 'ahoge.png'), split.ahoge)

  const entry = {
    body: `${pose}/body.png`,
    ahoge: `${pose}/ahoge.png`,
  }
  if (BLINK_POSES.has(pose)) {
    const refBlink = readPng(path.join(refSkinDir, pose, 'blink.png'))
    writePng(path.join(poseDir, 'blink.png'), upscale2x(refBlink))
    entry.blink = `${pose}/blink.png`
  }
  manifestPoses[pose] = entry
  sheetCells.push({ pose, full512 })
  console.log(
    pose.padEnd(18),
    `raw=${rawImg.width}x${rawImg.height}`,
    `glyphs=${keyed.glyphCount}`,
    `crownY=${split.crownY}`,
    `ahogePx=${split.ahoPx}`,
    entry.blink ? 'blink=yes' : 'blink=no',
  )
}

// Write preview.png (idle-calm composite) and manifest.json
writePng(path.join(outSkinDir, 'preview.png'), sheetCells[0].full512)
const manifest = {
  id: 'whale-hoodie',
  name: {
    zh: '卫衣大肥鱼 (Claude)',
    en: 'Hoodie Whale (Claude)',
  },
  description: {
    zh: '米白连帽卫衣 + Claude 工牌换装版大肥鱼，9 态 512px 高清动态精灵',
    en: 'Cream hoodie & Claude badge outfit reskin, 9 animated poses at 512px',
  },
  version: '1.0.0',
  builtin: true,
  renderer: 'layers',
  overhang: 0.18,
  preview: 'preview.png',
  poses: manifestPoses,
}
fs.writeFileSync(path.join(outSkinDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')

// Render 3x3 contact sheet (768x768) for quick visual audit of all 9 poses
const cell = 256
const SW = cell * 3, SH = cell * 3
const sheet = Buffer.alloc(SW * SH * 4)
for (let i = 0; i < SW * SH; i++) { sheet[i * 4] = 246; sheet[i * 4 + 1] = 246; sheet[i * 4 + 2] = 248; sheet[i * 4 + 3] = 255 }
sheetCells.forEach(({ full512 }, idx) => {
  const gx = (idx % 3) * cell, gy = Math.floor(idx / 3) * cell
  for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
    // 2x2 average from 512 -> 256
    let sr = 0, sg = 0, sb = 0, sa = 0
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const si = ((y * 2 + dy) * S + (x * 2 + dx)) * 4
      const a = full512.data[si + 3] / 255
      sr += full512.data[si] * a; sg += full512.data[si + 1] * a; sb += full512.data[si + 2] * a; sa += a
    }
    const avgA = sa / 4
    if (avgA <= 0.001) continue
    const di = ((gy + y) * SW + (gx + x)) * 4
    sheet[di] = Math.round((sr / sa) * avgA + sheet[di] * (1 - avgA))
    sheet[di + 1] = Math.round((sg / sa) * avgA + sheet[di + 1] * (1 - avgA))
    sheet[di + 2] = Math.round((sb / sa) * avgA + sheet[di + 2] * (1 - avgA))
  }
})
fs.mkdirSync(path.join(root, '.preview'), { recursive: true })
writePng(path.join(root, '.preview', 'hoodie-9poses-sheet.png'), { width: SW, height: SH, data: sheet })
console.log('wrote manifest.json + .preview/hoodie-9poses-sheet.png')
