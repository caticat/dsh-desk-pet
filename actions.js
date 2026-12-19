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
}

export const poseKeys = Object.keys(actions)
export const required = poseKeys.filter(key => !actions[key].fallback)
export const optionalPoses = poseKeys.filter(key => actions[key].fallback)
export const outcomes = Object.fromEntries(poseKeys.filter(key => actions[key].outcome).map(key => [actions[key].outcome, key]))

export function normalizeMotion(raw) {
  const motion = {}
  if (Number.isInteger(raw?.sleepAfterMs) && raw.sleepAfterMs >= 10000 && raw.sleepAfterMs <= 3600000) {
    motion.sleepAfterMs = raw.sleepAfterMs
  }
  const durations = {}
  for (const key of poseKeys) {
    const ms = raw?.durations?.[key]
    if (actions[key].duration && Number.isInteger(ms) && ms >= 500 && ms <= 10000) durations[key] = ms
  }
  if (Object.keys(durations).length) motion.durations = durations
  if (['playful', 'focused', 'quiet'].includes(raw?.personality)) motion.personality = raw.personality
  if (Array.isArray(raw?.pastimes)) {
    const choices = raw.pastimes.filter(key => ['peek', 'stretch', 'idle-full', 'reading', 'working-calm'].includes(key))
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
  return motion
}

// Keep accepted manifest layer names and the painting order in sync.
export const spriteLayers = [
  ['tail', 'tail', 0], ['ahoge', 'ahoge', 1], ['body', 'sprite', 2],
  ['earL', 'ear-l', 3], ['earR', 'ear-r', 3], ['blink', 'blink', 3],
  ['fxL', 'fx-l', 4], ['fxR', 'fx-r', 4],
]

export const speechEvents = ['hello','petted','waiting','celebrating','error','idle-full','reading','working-calm','peek','stretch']

// Manifest speech is data only. Never render HTML or inherit arbitrary properties.
export function normalizeSpeech(raw) {
  const speech = {}
  for (const lang of ['zh','en']) {
    const entries = {}
    for (const key of speechEvents) {
      const text = raw?.[lang]?.[key]
      if (typeof text === 'string' && text.trim() && text.length <= 32 && !/[\u0000-\u001f\u007f]/.test(text))
        entries[key] = text.trim()
    }
    if (Object.keys(entries).length) speech[lang] = entries
  }
  return speech
}
