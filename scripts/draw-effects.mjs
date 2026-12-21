// Offline art tool. Run from repository root with @resvg/resvg-js 2.6.2 installed.
// All drawing is confined to transparent effect layers; never rewrite character sprites.
import fs from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
const N = 16
const palette = ['#ffc550', '#5acdff', '#ff7b8c', '#86dbae']
function confetti(t) {
  return Array.from({length: 14}, (_, i) => {
    const side = i % 2 ? 1 : -1
    const p = (t + i * .37) % 1
    const x = 254 + side * (135 + (i * 47 % 90) + 17 * Math.sin(p * 8 + i))
    const y = 14 + 204 * p ** 1.6
    return `<g transform="translate(${x} ${y}) rotate(${i * 25 + p * 380})" opacity="${Math.sin(p * Math.PI)}">
      <rect x="-6" y="-11" width="12" height="22" rx="3" fill="${palette[i % 4]}" stroke="#fff" stroke-width="2"/></g>`
  }).join('')
}

function keys(t, maid) {
  const y = maid ? 420 : 404
  const x = maid ? 142 : 155
  return Array.from({length: 6}, (_, i) => {
    const p = (t * 2 + [0, .65, .33, .83, .17, .5][i]) % 1
    const glow = (1 - p) ** 2
    return `<g opacity="${.24 + glow * .76}" transform="translate(${x + i * 31} ${y})">
      <rect x="-12" y="-7" width="24" height="14" rx="4" fill="${i % 2 ? '#96ffff' : '#fff4a8'}" stroke="#fff" stroke-width="2"/>
      <path opacity="${glow}" transform="translate(0 ${-14 - 32*p})" d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" fill="#fff" stroke="#61c6ff" stroke-width="2"/></g>`
  }).join('')
}

function page(t, maid) {
  // The spine stays fixed. The outside corner travels along a shallow arc.
  if (t >= .6) return ''
  const a = Math.PI * t / .6
  const x = 82 * Math.cos(a)
  const rise = 33 * Math.sin(a)
  return `<g transform="translate(${maid ? 229 : 231} 365)" opacity="${Math.min(1, Math.sin(a) * 4)}">
    <path d="M0 0 Q${x*.46 + 12} ${-24-rise} ${x} ${-18-rise} l-2 10 Q${x*.46} ${-18-rise} 0 2Z" fill="#fff9e2" stroke="#703c4b" stroke-width="3" stroke-linejoin="round"/>
  </g>`
}

function typing(t) {
  return Array.from({length: 5}, (_, i) => {
    const p = (t + 1 - i * .14) % 1
    return `<circle cx="${191+i*20}" cy="428" r="${4+3*(1-p)}" fill="${p < .29 ? '#12a5e5' : '#ffffff'}" stroke="#5583b6" stroke-width="1.5"/>`
  }).join('')
}

for (const id of ['deepseek', 'whale', 'whale-hoodie']) {
  const size = id !== 'whale-hoodie' ? 256 : 512
  const dir = 'assets/skins/' + id + '/'
  for (const [name, draw] of Object.entries({keys, confetti, page, typing})) {
    const group = Array.from({length: N}, (_, i) =>
      `<g transform="translate(${512*i} 0)">${draw(i/N, id !== 'whale-hoodie')}</g>`).join('')
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size*N}" height="${size}" viewBox="0 0 ${512*N} 512">${group}</svg>`
    fs.writeFileSync(dir + name + '-strip.png', new Resvg(svg).render().asPng())
  }
}
