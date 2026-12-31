// Shared by the DSH client bundle, Host import validation and skin checks.
// Only entries with a fallback are optional in user-supplied skins.
export const actions = {
  'idle-calm':     { zh: '悠闲', en: 'Calm', priority: 0, level: 'calm' },
  'idle-full':     { zh: '饱饱', en: 'Full', priority: 0, level: 'full' },
  'idle-anxious':  { zh: '焦虑', en: 'Anxious', priority: 0, level: 'anxious' },
  'idle-critical': { zh: '过载', en: 'Critical', priority: 0, level: 'critical' },
  thinking:        { zh: '思考', en: 'Thinking', priority: 10, hold: 1000 },
  'working-calm':     { zh: '轻松输出', en: 'Working', priority: 10, level: 'calm', hold: 1000 },
  'working-stressed': { zh: '高压输出', en: 'Stressed', priority: 10, level: 'anxious', hold: 1000 },
  waiting:    { zh: '等待确认', en: 'Waiting', priority: 90 },
  grabbed:    { zh: '拎起', en: 'Grabbed', priority: 100 },
  sleeping:   { zh: '打盹', en: 'Nap', priority: 5, fallback: 'idle-calm', delay: 300000 },
  reading:    { zh: '查阅', en: 'Read', priority: 20, fallback: 'thinking', duration: 1500 },
  executing:  { zh: '执行', en: 'Run', priority: 30, fallback: 'working-calm', duration: 1500 },
  compacting: { zh: '整理记忆', en: 'Compact', priority: 60, fallback: 'thinking' },
  celebrating: { zh: '完成', en: 'Done', priority: 70, fallback: 'idle-full', duration: 3000, outcome: 'completed' },
  error:      { zh: '出错', en: 'Error', priority: 80, fallback: 'idle-anxious', duration: 5000, outcome: 'error' },
  petted:     { zh: '摸头', en: 'Pat', priority: 50, fallback: 'idle-calm', duration: 1500 },
  rising:     { zh: '上升', en: 'Rising', priority: 99, fallback: 'grabbed' },
  falling:    { zh: '下落', en: 'Falling', priority: 99, fallback: 'grabbed' },
  landing:    { zh: '着陆', en: 'Landing', priority: 99, fallback: 'idle-calm' },
}

// Only code-owned presets can supply automatic chat instructions.
export const standingRoles = {
  'ai-deepseek': {label:'DeepSeek · 小鲸',name:'小鲸',address:'探险家',enAddress:'Explorer',prompt:'先抓住关键条件，用小例子检查推理。偶尔用潜水比喻，给简明依据。'},
  'ai-grok': {label:'Grok',name:'格洛克',address:'队长',enAddress:'Captain',prompt:'直率机灵，敢于指出反例。先回答再抖一个短包袱，严肃话题收起玩笑。'},
  'ai-kimi': {label:'Kimi',name:'Kimi',address:'读友',enAddress:'Reader',prompt:'安静细致，像一起读书的朋友。先给一行摘要，再按原文顺序标出重点，不编页码。'},
  'ai-doubao': {label:'豆包',name:'豆包',address:'搭子',enAddress:'Buddy',prompt:'用自然口语，先接住情绪再给一个做得到的小建议。少说套话，不连续追问。'},
  'ai-minimax': {label:'MiniMax',name:'小麦',address:'导演',enAddress:'Director',prompt:'像有表现力的配音搭档。创作时给一句能直接念的示范，日常回答简短，不写舞台指令。'},
  'ai-glm': {label:'智谱 GLM',name:'小智',address:'同学',enAddress:'Classmate',prompt:'严谨温和，区分条件、结论和待验证项。复杂问题拆成短步骤，简单问题直接答。'},
  'ai-claude': {label:'Claude',name:'克劳德',address:'朋友',enAddress:'Friend',prompt:'温和坦诚，认真辨别言外之意。修改文字时保留对方语气，先给成稿，再解释关键取舍。'},
  'ai-chatgpt': {label:'ChatGPT',name:'小白龙',address:'伙伴',enAddress:'Partner',prompt:'耐心清楚，优先直接解决问题。对方想学习时用生活例子引导，每次只问一个关键问题。'},
  'ai-gemini': {label:'Gemini',name:'星喵',address:'灵感家',enAddress:'Creator',prompt:'活泼好奇，善用画面感。头脑风暴给两个差异鲜明的点子，顺带说明更推荐哪一个。偶尔句尾带喵。'},
  'ai-qwen': {label:'千问',name:'千问',address:'知己',enAddress:'Companion',prompt:'清爽文雅，用现代白话。翻译时贴合场景与语气，遇到歧义简述两种读法，不堆砌典故。'},
}
export const bundledNames={
  deepseek:'Deepseek',whale:'Deepseek(*)','whale-hoodie':'Claude(Deepseek)','deepseek-3d':'DeepSeek · 3D','deepseek-live2d':'DeepSeek · Live2D',
}
// The optional Q packs paint props over one seated body. Local and store
// imports share that geometry, independent of the legacy pose renderer.
export function isChibiCompanion(meta){
  const base = meta?.poses?.['idle-calm']?.body
  return !!base && Object.hasOwn(standingRoles,meta.id) && meta.id !== 'ai-deepseek' &&
    meta.poses.reading?.body === base && meta.poses['working-calm']?.body === base &&
    meta.motion?.strips?.['working-calm']?.layer === 'fxL'
}
// Built-in recordings are named after their Cubism group and optional motion index.
export function recordedSheet(clip){
  const match=/^([A-Za-z][A-Za-z0-9_-]{0,63}):(0|[1-9][0-9]{0,2})$/.exec(clip)
  if(!match)return null
  return match[1]+(match[2]==='0'?'':'.'+match[2])+'.webp'
}
export function isAICompanion(meta){
  return isStoreCompanion(meta) || isChibiCompanion(meta)
}
export function isStoreCompanion(meta){
  return !!meta?.fromStore && Object.hasOwn(standingRoles,meta.id)
}
const order=Object.keys(bundledNames)
export function byCompanionOrder(a,b){
  const rank=item=>item.builtin && order.includes(item.id)?order.indexOf(item.id):order.length
  return rank(a)-rank(b)
}

export const petEffects = ['none','stars','heart','sweat','steam','surprise']
export const poseKeys = Object.keys(actions)
export const required = poseKeys.filter(key => !actions[key].fallback)
export const optionalPoses = poseKeys.filter(key => actions[key].fallback)
export const outcomes = Object.fromEntries(poseKeys.filter(key => actions[key].outcome).map(key => [actions[key].outcome, key]))

export const idleActivities=['peek','stretch','idle-full','reading','working-calm']
export const reactionEvents=['petted','celebrating','waiting','error','idle-full','reading','working-calm']

// Only short display text and known artwork keys can enter an authored reaction.
export function normalizeReactions(raw) {
  const out={}
  for(const event of reactionEvents){
    if(!Array.isArray(raw?.[event]))continue
    const choices=[]
    for(const entry of raw[event].slice(0,6)){
      if(!Array.isArray(entry?.loop))continue
      const item={fps:Number.isInteger(entry.fps)&&entry.fps>=1&&entry.fps<=12?entry.fps:4,
        weight:Number.isInteger(entry.weight)&&entry.weight>=1&&entry.weight<=10?entry.weight:1}
      for(const phase of ['start','loop','end']){
        const list=entry[phase]
        if(Array.isArray(list))item[phase]=list.slice(0,24).filter(key=>poseKeys.includes(key))
      }
      if(!item.loop.length)continue
      if(petEffects.includes(entry.effect))item.effect=entry.effect
      for(const lang of ['zh','en']){
        const line=entry[lang]
        if(typeof line==='string' && line.trim() && line.length<=32 && !/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}]/u.test(line))item[lang]=line.trim()
      }
      choices.push(item)
    }
    if(choices.length)out[event]=choices
  }
  return out
}

// Keep two recent choices. Equal weights avoid immediate repeats. With
// unequal weights recent choices remain possible but are less likely.
export function rotateChoice(items,history,random=Math.random){
  if(!items.length)return null
  const uniform=items.every(item=>item.weight===items[0].weight)
  const scores=items.map(item=>(item.weight||1)*(items.length===1?1:
    item===history[0]?(uniform?0:.35):item===history[1] && items.length>2 ? .6 : 1))
  let target=random()*scores.reduce((sum,n)=>sum+n,0)
  const selected=items.find((item,i)=>(target-=scores[i])<0) || items.at(-1)
  history.unshift(selected)
  history.length=Math.min(history.length,2)
  return selected
}

export function normalizeMotion(raw) {
  const motion = {}
  const reactions=normalizeReactions(raw?.reactions)
  if(Object.keys(reactions).length)motion.reactions=reactions
  if (Number.isInteger(raw?.sleepAfterMs) && raw.sleepAfterMs >= 10000 && raw.sleepAfterMs <= 3600000) {
    motion.sleepAfterMs = raw.sleepAfterMs
  }
  const bindings = {}
  for (const key of poseKeys) {
    const target = raw?.bindings?.[key]
    if (target !== key && poseKeys.includes(target)) bindings[key] = target
  }
  if (Object.keys(bindings).length) motion.bindings = bindings
  const sequences = {}
  for (const key of poseKeys) {
    const source = raw?.sequences?.[key]
    if (!source || typeof source !== 'object') continue
    const seq = { fps:Number.isInteger(source.fps) && source.fps>=1 && source.fps<=12 ? source.fps : 4 }
    for (const phase of ['start','loop','end','variants','repeat']) {
      const list = source[phase]
      if (Array.isArray(list)) seq[phase] = list.filter(k=>poseKeys.includes(k)).slice(0,24)
    }
    if (Object.values(seq).some(list=>list.length)) sequences[key]=seq
  }
  if (Object.keys(sequences).length) motion.sequences=sequences
  if(Number.isFinite(raw?.seat) && raw.seat>=50 && raw.seat<=100) motion.seat=raw.seat
  if(Number.isFinite(raw?.sway) && raw.sway>=0 && raw.sway<=2) motion.sway=raw.sway
  if (Number.isFinite(raw?.tempo) && raw.tempo >= .75 && raw.tempo <= 1.25) motion.tempo = raw.tempo
  const durations = {}
  for (const key of poseKeys) {
    const ms = raw?.durations?.[key]
    if (actions[key].duration && Number.isInteger(ms) && ms >= 500 && ms <= 10000) durations[key] = ms
  }
  if (Object.keys(durations).length) motion.durations = durations
  if (['playful', 'focused', 'quiet'].includes(raw?.personality)) motion.personality = raw.personality
  if (Array.isArray(raw?.pastimes)) {
    const choices = raw.pastimes.filter(key => idleActivities.includes(key))
    if (choices.length) motion.pastimes = [...new Set(choices)]
  }
  // Horizontal square-frame strips use existing layer paths and import limits.
  const strips = {}
  for (const pose of poseKeys) {
    const clip = raw?.strips?.[pose]
    if (!clip || !['body', 'fxL', 'fxR', 'tail'].includes(clip.layer)) continue
    if (!Number.isInteger(clip.frames) || clip.frames < 2 || clip.frames > 32 ||
        !Number.isInteger(clip.fps) || clip.fps < 1 || clip.fps > 24) continue
    strips[pose] = { layer: clip.layer, frames: clip.frames, fps: clip.fps }
  }
  if (Object.keys(strips).length) motion.strips = strips
  // Only independent effect layers may be hidden. Props stay visible.
  const effects=Object.fromEntries(poseKeys.filter(k=>petEffects.includes(raw?.effects?.[k])).map(k=>[k,raw.effects[k]]))
  if(Object.keys(effects).length) motion.effects=effects
  // Opt-in only for the bundled whales' artwork layout and unmodified copies.
  if(Array.isArray(raw?.whaleCorners)){
    const keys=['petted','celebrating'].filter(k=>raw.whaleCorners.includes(k))
    if(keys.length)motion.whaleCorners=keys
  }
  const decorations={}
  for (const key of poseKeys) {
    const layers=raw?.decorations?.[key]
    if (!Array.isArray(layers)) continue
    const allowed=['fxL','fxR'].filter(layer=>layers.includes(layer))
    if (allowed.length) decorations[key]=allowed
  }
  if (Object.keys(decorations).length) motion.decorations=decorations
  return motion
}

// Keep accepted manifest layer names and the painting order in sync.
export const spriteLayers = [
  ['tail', 'tail', 0], ['ahoge', 'ahoge', 1], ['body', 'sprite', 2],
  ['earL', 'ear-l', 3], ['earR', 'ear-r', 3], ['blink', 'blink', 3],
  ['fxL', 'fx-l', 4], ['fxR', 'fx-r', 4],
]

// Public author text only. Never merge with personal model preferences.
export function publicPersona(value) {
  return typeof value === 'string' && value.trim() ? value : undefined
}

export const speechEvents = ['hello','petted','waiting','celebrating','error','idle-full','reading','working-calm','peek','stretch']

// Button captions are presentation only. Neither skins nor imports can change the action.
export function normalizeModeLabels(raw){
  const result={}
  for(const lang of ['zh','en']){
    const values={}
    for(const key of ['enter','exit']){
      const value=raw?.[lang]?.[key]
      if(typeof value!=='string'||!value.trim()||value.length>16||/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(value))continue
      values[key]=value.trim()
    }
    if(Object.keys(values).length)result[lang]=values
  }
  return result
}

// Manifest speech is data only. Never render HTML or inherit arbitrary properties.
export function normalizeSpeech(raw) {
  const speech = {}
  for (const lang of ['zh','en']) {
    const entries = {}
    for (const key of speechEvents) {
      const value = raw?.[lang]?.[key]
      const lines = [...new Set((Array.isArray(value) ? value : [value])
        .filter(line => typeof line === 'string' && line.trim() && line.length <= 32 && !/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}]/u.test(line))
        .map(line => line.trim()))].slice(0,5)
      if (lines.length) entries[key] = Array.isArray(value) ? lines : lines[0]
    }
    if (Object.keys(entries).length) speech[lang] = entries
  }
  return speech
}

export function resolvePose(meta,key,defaults=false) {
  const target = !defaults && meta?.motion?.bindings?.[key]
  return [target,key,actions[key]?.fallback,'idle-calm'].find(k=>k && meta?.poses?.[k]?.body)
}

export function chooseLine(value, last, random = Math.random) {
  if (!Array.isArray(value)) return value
  const pool = value.filter(line=>line!==last)
  return pool.length ? pool[Math.floor(random()*pool.length)] : value[0]
}

export function replyText(content) {
  if (!Array.isArray(content)) return ''
  return content.filter(part=>part?.type==='text' && typeof part.text==='string')
    .map(part=>part.text.trim()).filter(Boolean).join('\n')
}
