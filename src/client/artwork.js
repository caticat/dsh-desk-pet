import { isChibiCompanion, isStoreCompanion } from '../../actions.js'
import { store } from './state.js'
import { spriteLayers } from '../../actions.js'
import { React, h } from './runtime.js'
import { skinState, skinMeta, layersOf } from './skins.js'

// Pixel-art animated overlay. Every pose draws its decoration here instead of
// baking it into the sprite, so the sparkles actually twinkle and the same
// cast of shapes re-colours with the tier. The four pressure tiers read
// distinctly at a glance:
//   calm     -> steady golden twinkle
//   full     -> brisker gold + sky-blue sparks
//   anxious  -> flying cyan pixel sweat drops
//   critical -> rising overheat steam puffs + red-gold sparks
function heatLines(x) {
  return h('path', {className:'dsh-desk-pet__heat-lines',transform:'translate('+x+' 3)',
    d:'M4 16C-1 10 9 9 4 4M10 13C6 8 14 7 9 1',stroke:'#ed8466',fill:'none',
    strokeWidth:1.7,strokeLinecap:'round',shapeRendering:'geometricPrecision'})
}

export function WorkingFx(props) {
  var level = props.level || 'calm'
  var pose = props.pose || ''
  if (props.effect==='none') return null
  if (props.effect) {
    pose=({heart:'petted',surprise:'grabbed'})[props.effect]||''
    level=({stars:'full',steam:'critical',sweat:'anxious'})[props.effect]||'calm'
  }
  if (pose === 'celebrating') level = 'calm'
  if (pose === 'error') level = 'anxious'
  var shapes = []

  // Grabbed is a reaction, not a reading: it gets its own startled sparks so
  // a throw does not reuse the calm decoration.
  if (pose === 'sleeping' || pose === 'reading' || pose === 'compacting') return null
  if (pose === 'landing') return null
  if (pose === 'rising' || pose === 'falling') {
    shapes.push(h('path', { key:'air', fill:'#89b8ef', stroke:'#fff', strokeWidth:.6,
      transform:pose === 'rising' ? 'translate(0 100) scale(1 -1)' : undefined,
      d:'M10 12 Q14 38 10 39 Q7 38 10 12 M16 22 Q19 38 16 38 Z M89 5 Q93 30 89 31 Q86 30 89 5 M95 21 Q97 34 94 35 Z' }))
  } else if (pose === 'petted') {
    shapes.push(h('path', { key: 'heart', className: 'dsh-desk-pet__fx-spark',
      d: 'M81 23 C67 14 77 8 81 14 C85 8 95 14 81 23', fill: '#ff8199', stroke: '#fff', strokeWidth: 1 }))
  } else if (pose === 'grabbed') {
    shapes.push(
      h(
        'g',
        { key: 'grab-1', className: 'dsh-desk-pet__fx-spark' },
        h('rect', { x: 10, y: 16, width: 3, height: 8, fill: '#FFE47A' }),
        h('rect', { x: 7.5, y: 18.5, width: 8, height: 3, fill: '#FFE47A' })
      ),
      h(
        'g',
        { key: 'grab-2', className: 'dsh-desk-pet__fx-spark', style: { animationDelay: '300ms' } },
        h('rect', { x: 86, y: 14, width: 2.5, height: 7, fill: '#8FE3FF' }),
        h('rect', { x: 84, y: 16, width: 7, height: 2.5, fill: '#8FE3FF' })
      ),
      h(
        'g',
        { key: 'grab-3', className: 'dsh-desk-pet__fx-spark', style: { animationDelay: '600ms' } },
        h('rect', { x: 8, y: 34, width: 3.5, height: 3.5, fill: '#FFE47A' }),
        h('rect', { x: 88, y: 32, width: 3.5, height: 3.5, fill: '#8FE3FF' })
      )
    )
  } else if (pose === 'working-stressed') {
    // Keep pressure legible in old packs that reuse the same keyboard strip.
    shapes.push(
      h('path',{key:'rush',d:'M12 10L4 23H11L8 33L22 17H15L20 10Z',
        fill:'#ffd45d',stroke:'#aa4526',strokeWidth:1.6,strokeLinejoin:'round',shapeRendering:'geometricPrecision'}),
      h('g',{key:'rush-drop',className:'dsh-desk-pet__fx-sweat'},
        h('path',{d:'M89 18C87 22 79 30 86 34C96 38 98 30 89 18Z',
          fill:'#6cdaff',stroke:'#24547a',strokeWidth:1.4,shapeRendering:'geometricPrecision'}),
        h('circle',{cx:87,cy:30,r:1.4,fill:'white'}))
    )
  } else if (level === 'calm' || level === 'full') {
    // Crisp 4-point pixel sparkles, alternating sides so they breathe.
    shapes.push(
      h(
        'g',
        { key: 'spark-1', className: 'dsh-desk-pet__fx-spark' },
        h('rect', { x: 11, y: 14, width: 3, height: 9, fill: '#FFD452' }),
        h('rect', { x: 8, y: 17, width: 9, height: 3, fill: '#FFD452' }),
        h('rect', { x: 11, y: 17, width: 3, height: 3, fill: '#FFF9D6' })
      ),
      h(
        'g',
        { key: 'spark-r', className: 'dsh-desk-pet__fx-spark', style: { animationDelay: '520ms' } },
        h('rect', { x: 84, y: 18, width: 3, height: 9, fill: '#FFD452' }),
        h('rect', { x: 81, y: 21, width: 9, height: 3, fill: '#FFD452' }),
        h('rect', { x: 84, y: 21, width: 3, height: 3, fill: '#FFF9D6' })
      )
    )
    if (level === 'full') {
      shapes.push(
        h(
          'g',
          { key: 'spark-2', className: 'dsh-desk-pet__fx-spark', style: { animationDelay: '260ms' } },
          h('rect', { x: 82, y: 6, width: 2.5, height: 7.5, fill: '#6ED0FF' }),
          h('rect', { x: 79.5, y: 8.5, width: 7.5, height: 2.5, fill: '#6ED0FF' }),
          h('rect', { x: 82, y: 8.5, width: 2.5, height: 2.5, fill: '#FFFFFF' })
        ),
        h(
          'g',
          { key: 'spark-3', className: 'dsh-desk-pet__fx-spark', style: { animationDelay: '720ms' } },
          h('rect', { x: 6, y: 31, width: 4, height: 4, fill: '#FFD452' })
        )
      )
    }
  } else if (level === 'anxious') {
    // Two falling pixel sweat drops beside the temples
    shapes.push(
      h(
        'g',
        { key: 'sweat-1', className: 'dsh-desk-pet__fx-sweat' },
        h('rect', { x: 12, y: 18, width: 3, height: 3, fill: '#5CD3FF', stroke: '#1E3A5F', strokeWidth: 1 }),
        h('rect', { x: 10.5, y: 21, width: 6, height: 6, fill: '#5CD3FF', stroke: '#1E3A5F', strokeWidth: 1 }),
        h('rect', { x: 12, y: 22.5, width: 2, height: 2, fill: '#FFFFFF' })
      ),
      h(
        'g',
        { key: 'sweat-2', className: 'dsh-desk-pet__fx-sweat', style: { animationDelay: '400ms' } },
        h('rect', { x: 84, y: 24, width: 2.5, height: 2.5, fill: '#5CD3FF', stroke: '#1E3A5F', strokeWidth: 1 }),
        h('rect', { x: 83, y: 26.5, width: 5, height: 5, fill: '#5CD3FF', stroke: '#1E3A5F', strokeWidth: 1 }),
        h('rect', { x: 84, y: 27.5, width: 1.8, height: 1.8, fill: '#FFFFFF' })
      )
    )
  } else {
    // Critical overheat: rising pixel steam puffs + heat sparks
    shapes.push(
      h(
        'g',
        { key: 'steam-1', className: 'dsh-desk-pet__fx-steam' },
        heatLines(13),
        h('rect', { x: 14, y: 10, width: 10, height: 6, fill: '#FFFFFF', stroke: '#D9534F', strokeWidth: 1.2 }),
        h('rect', { x: 17, y: 7, width: 6, height: 4, fill: '#FFFFFF' })
      ),
      h(
        'g',
        { key: 'steam-2', className: 'dsh-desk-pet__fx-steam', style: { animationDelay: '340ms' } },
        heatLines(75),
        h('rect', { x: 75, y: 8, width: 11, height: 6, fill: '#FFF0EC', stroke: '#D9534F', strokeWidth: 1.2 }),
        h('rect', { x: 78, y: 5, width: 6, height: 4, fill: '#FFF0EC' })
      ),
      h(
        'g',
        { key: 'heat-1', className: 'dsh-desk-pet__fx-spark' },
        h('rect', { x: 7, y: 26, width: 4, height: 4, fill: '#FF6B57' }),
        h('rect', { x: 88, y: 24, width: 4, height: 4, fill: '#FFBE3B' })
      )
    )
  }

  return h(
    'svg',
    {
      className: 'dsh-desk-pet__fx',
      'data-pet-fx': level, 'data-explicit':props.effect||undefined,
      viewBox: '0 0 100 100',
      focusable: 'false',
      role: 'presentation',
      shapeRendering: 'crispEdges',
      style: {
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        pointerEvents: 'none',
        zIndex: 5,
      },
    },
    shapes
  )
}

var LAYER_STYLE = {
  position: 'absolute',
  left: 0,
  top: 0,
  display: 'block',
  width: '100%',
  height: '100%',
  objectFit: 'contain',
  userSelect: 'none',
  pointerEvents: 'none',
  // Keep 256px 2x-supersampled sprite crisp across 32px–128px.
  imageRendering: 'auto',
}

// This boundary runs through transparent padding on both whale canvases.
// Keep one hand-drawn accent across a sequence, even when the body changes.
const boundary='0% 41%,16% 41%,22% 31%,22% 4%,70% 4%,70% 24%,83% 41%,100% 41%'
const characterClip='polygon('+boundary+',100% 100%,0% 100%)'
const accentClip='polygon('+boundary+',100% 0%,0% 0%)'

// Fingertip centres and radii on each 512px keyboard portrait.
export const typingHands = {
  'ai-deepseek':[[206,424,20],[244,431,25]],
  'ai-grok':[[212,410,18],[251,417,23]],
  'ai-kimi':[[224,390,18],[259,396,23]],
  'ai-doubao': [[236,398,18],[282,410,26]],
  'ai-minimax': [[256,410,31],[297,403,18]],
  'ai-glm': [[209,400,17],[242,410,22]],
  'ai-claude':[[213,389,17],[245,395,23]],
  'ai-chatgpt':[[211,433,18],[245,436,22]],
  'ai-gemini':[[221,405,20],[251,409,22]],
  'ai-qwen':[[204,429,19],[241,433,24]],
}

export function WhaleArt(props) {
  var pose = props.pose || 'idle-calm'
  var level = props.level || 'calm'
  var size = props.size
  var failed = React.useState(null)
  var layers = props.draft?.poses[pose] || layersOf(props.skin, pose,props.literal)
  var broken = failed[0] && failed[0].list === skinState.list ? failed[0].urls : []
  if (layers && broken.includes(layers.body)) layers = layersOf(props.skin, 'idle-calm',true)

  const meta = props.draft || skinMeta(props.skin)
  const actual = Object.keys(meta?.poses || {}).find(key => meta.poses[key] === layers)
  const chibi = isChibiCompanion(meta)
  const companion = !chibi && isStoreCompanion(meta)
  const hasRushArt = chibi && actual === 'working-stressed' &&
    layers.fxL && layers.fxL !== meta.poses['working-calm']?.fxL && !broken.includes(layers.fxL)
  const atDesk = companion && actual && layers.body === meta.poses['working-calm']?.body
  const seated = companion && (atDesk || actual==='idle-calm' || actual==='reading')
  const typing = atDesk && (actual.startsWith('working-') || actual==='executing')
  const clip = meta?.motion?.strips?.[actual]
  const effect=store.get().settings.effectOverrides[props.skin]?.[props.event || pose] || props.reactionEffect || meta?.motion?.effects?.[props.event || pose]

  const corners=meta?.motion?.whaleCorners ||
    (meta?.builtin && ['deepseek','whale','whale-hoodie'].includes(meta.id)?['petted','celebrating']:null)
  const separate=corners?.includes(actual)
  const donor=effect==='heart'?'petted':effect==='stars'?'celebrating':!effect && separate?actual:null
  const accent=corners?.includes(donor) && meta.poses[donor]?.body
  const confetti=!effect && actual==='celebrating' && layers?.fxL && !broken.includes(layers.fxL)
  function layerImg(key, className, src, zIndex) {
    if (!src || broken.includes(src)) return null
    if (effect && (meta?.motion?.decorations?.[actual]?.includes(key) || (actual==='celebrating' && (key==='fxL'||key==='fxR')))) return null
    const strip = clip?.layer === key
    const image = h('img', {
      onError: function () {
        failed[1](function (prev) {
          return { list: skinState.list, urls: (prev?.list === skinState.list ? prev.urls : []).concat(src) }
        })
      },
      key: key,
      className: className,
      'data-decoration':meta?.motion?.decorations?.[actual]?.includes(key) ? 'true' : undefined,
      src: src,
      alt: '',
      width: size,
      height: size,
      draggable: false,
      style: { ...LAYER_STYLE, zIndex, ...(separate && key==='body'?{clipPath:characterClip}:{}), ...(strip ? {
        width: (clip.frames * 100) + '%', maxWidth: 'none', objectFit: 'fill',
        ...(Number.isInteger(props.frame) ? {
          animation: 'none', transform: 'translateX(' + (-100 * props.frame / clip.frames) + '%)',
        } : { animation: 'dsh-strip ' + clip.frames / clip.fps + 's steps(' + clip.frames + ',end) infinite' }),
      } : {}) },
    })
    if (!strip) return image
    return h('span', { key: key + src, className: 'dsh-desk-pet__strip', 'data-confetti': actual === 'celebrating' && (key === 'fxL' || key === 'fxR') ? 'true' : undefined,
      style: { ...LAYER_STYLE, overflow: 'hidden', zIndex } }, image)
  }

  // Keep the selected skin intact. A later successful refresh retries its artwork.
  if (!layers?.body || broken.includes(layers.body)) {
    return h(PetArt, { level: level, pose: pose, size: size, preview: props.preview })
  }

  const sprites = spriteLayers.map(([key, css, z]) => layerImg(key, 'dsh-desk-pet__' + css, layers[key], z))
  return h(
    'div',
    {
      className: 'dsh-desk-pet__sprite-box',
      'data-standing': companion || chibi || undefined,
      'data-chibi': chibi || undefined,
      'data-temper': companion ? meta.motion?.personality : undefined,
      'data-at-desk': atDesk || undefined,
      'data-seated': seated || undefined,
      style: { position: 'relative', width: '100%', height: '100%', isolation: 'isolate' },
    },
    seated ? [
      h('span',{key:'lap',className:'dsh-companion-lap',style:LAYER_STYLE},layerImg('base','',layers.body,2)),
      h('span',{key:'upper',className:'dsh-companion-upper',style:LAYER_STYLE},sprites),
      typing && typingHands[meta.id]?.map(([x,y,r],i)=>{
        const radius=(r/5.12)+'%'
        const mask='radial-gradient(ellipse '+radius+' '+radius+' at '+(x/5.12)+'% '+(y/5.12)+'%,black 65%,transparent 100%)'
        return h('span',{key:'hand'+i,className:'dsh-companion-hand',style:{
          ...LAYER_STYLE,maskImage:mask,WebkitMaskImage:mask,
        }},layerImg('hand'+i,i?'dsh-tap-right':'dsh-tap-left',layers.body,2))
      }),
    ] : sprites,
    accent && !confetti ? h('img',{src:accent,alt:'',draggable:false,'data-decoration':'true','data-explicit':effect||undefined,
      className:'dsh-desk-pet__accent',style:{...LAYER_STYLE,clipPath:accentClip,zIndex:5}}) :
    // Hand-drawn reactions already carry their own heart, sparkle or tears.
    effect ? h(WorkingFx,{effect}) : (hasRushArt || meta?.motion?.decorations?.[actual]?.some(key=>layers[key]) ||
    (pose === 'petted' || pose === 'celebrating' || pose === 'error') &&
      meta?.poses?.[pose] && !Object.values(meta.poses).some(other => other !== layers && other.body === layers.body)) ? null : h(WorkingFx, { level: level, pose: pose })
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

// Props are drawn in the same 100-unit viewBox as the gel body.
function gelProp(pose) {
  function path(d, fill, stroke) {
    return h('path', { d: d, fill: fill || 'none', stroke: stroke || '#20395a', strokeWidth: 2.4,
      strokeLinejoin: 'round', strokeLinecap: 'round' })
  }
  var gold = '#ffca46'
  switch (pose) {
    case 'reading':
      return h('g', null, path('M50 69 Q40 62 26 64 V83 Q40 81 50 87 Q60 81 74 83 V64 Q60 62 50 69Z', '#ec8260'),
        path('M50 69 V86 M32 70 L43 72 M57 72 L68 70', null, '#fff5de'))
    case 'executing':
      return h('g', null, path('M29 63 H71 L68 83 H32Z M24 84 H76', '#384968'),
        path('M40 69 L45 73 L40 77 M51 77 H59', null, '#97ffd2'))
    case 'compacting':
      return h('g', null, path('M29 82 V60 H45 L50 65 H71 V82Z', gold),
        path('M29 84 L25 69 H75 L71 84Z', '#ffdf82'), path('M44 76 H56'))
    case 'sleeping': return path('M71 26 H81 L71 36 H81 M79 6 H93 L79 20 H93', null, '#58679d')
    case 'petted': return path('M77 32 C49 15 72 4 77 16 C84 4 104 15 77 32Z', '#ff7899', '#ad3659')
    case 'celebrating': return path('M21 12 L24 21 L33 24 L24 27 L21 36 L18 27 L9 24 L18 21Z M78 4 L82 16 L94 20 L82 24 L78 36 L74 24 L62 20 L74 16Z', gold, '#b87714')
    case 'error': return path('M36 56 Q24 73 35 73 Q45 73 36 56 M64 56 Q53 73 65 73 Q76 73 64 56', '#8adfff', '#3075bd')
    case 'thinking': return path('M69 17 C69 4 90 5 86 17 Q85 21 78 24 V27 M78 33 V34', null, '#6653b3')
    case 'waiting': return path('M77 8 V24 M77 31 V33', null, '#c07111')
    case 'falling': return path('M16 12 V33 M10 22 V36 M84 11 V30 M90 21 V34', null, '#89b8ef')
    case 'rising': return path('M16 88 V67 M10 78 V64 M84 89 V70 M90 79 V66', null, '#89b8ef')
    case 'grabbed': return path('M16 31 L8 24 M23 24 L19 13 M84 31 L92 24 M77 24 L81 13', null, '#e88423')
    case 'working-calm':
    case 'working-stressed':
      return h('g', null, path('M31 69 H69 L75 84 H25Z', pose === 'working-calm' ? '#badeff' : '#ffac8a'),
        path('M34 75 H66 M38 80 H62'))
    default: return null
  }
}

// An original blob: computed here rather than traced from any character. The
// fill runs from translucent at the crown to solid at the base, so the pet
// reads as a gel body sitting on the page instead of a flat sticker.
export function PetArt(props) {
  var level = props.level
  var size = props.size
  var gradient = props.preview ? 'dsh-desk-pet-preview-' + props.size + '-' + (typeof props.preview === 'string' ? props.preview : props.pose || 'thumbnail') + '-' : 'dsh-desk-pet-'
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

  var pose = props.pose
  var asleep = pose === 'sleeping'
  var pleased = pose === 'petted' || pose === 'celebrating'
  var happy = pleased || asleep || (pose !== 'error' && (level === 'calm' || level === 'full'))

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
        { id: gradient + 'body', x1: '0', y1: '0', x2: '0', y2: '1' },
        h('stop', { offset: '0%', stopColor: tone.body, stopOpacity: 0.34 }),
        h('stop', { offset: '42%', stopColor: tone.body, stopOpacity: 0.62 }),
        h('stop', { offset: '78%', stopColor: tone.body, stopOpacity: 0.88 }),
        h('stop', { offset: '100%', stopColor: tone.body, stopOpacity: 1 })
      ),
      h(
        'radialGradient',
        { id: gradient + 'sheen', cx: '34%', cy: '24%', r: '72%' },
        h('stop', { offset: '0%', stopColor: '#FFFFFF', stopOpacity: 0.5 }),
        h('stop', { offset: '45%', stopColor: '#FFFFFF', stopOpacity: 0.06 }),
        h('stop', { offset: '100%', stopColor: '#000000', stopOpacity: 0.1 })
      ),
      h(
        'linearGradient',
        { id: gradient + 'base', x1: '0', y1: '0', x2: '0', y2: '1' },
        h('stop', { offset: '0%', stopColor: tone.deep, stopOpacity: 0 }),
        h('stop', { offset: '100%', stopColor: tone.deep, stopOpacity: 0.34 })
      )
    ),
    // Contact shadow: grounds the blob on whatever it stands on.
    !['grabbed','rising','falling'].includes(pose) && h('ellipse', { className: 'dsh-desk-pet__shadow', cx: 50, cy: 90, rx: 24, ry: 3.2, fill: '#000000', opacity: 0.14 }),
    h('path', {
      className: 'dsh-desk-pet__blob',
      d: BODY_PATH,
      fill: 'url(#' + gradient + 'body)',
    }),
    // A darker base so the bottom reads heavier, matching the opacity ramp.
    h('path', { d: BODY_PATH, fill: 'url(#' + gradient + 'base)' }),
    h('path', { d: BODY_PATH, fill: 'url(#' + gradient + 'sheen)' }),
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
    asleep || pleased ? h('path', {
      d: asleep ? 'M32 51 Q39 56 46 51 M54 51 Q61 56 68 51' : 'M32 52 Q39 41 46 52 M54 52 Q61 41 68 52',
      stroke: tone.eye, strokeWidth: 3, fill: 'none', strokeLinecap: 'round',
    }) : h(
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
    gelProp(pose),
    level === 'critical'
      ? h('path', { d: 'M70 30 q4 6 0 8 q-4 -2 0 -8 Z', fill: '#BFE8FF', opacity: 0.85 })
      : null
  )
}
