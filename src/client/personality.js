import { rotateChoice } from '../../actions.js'
import { store } from './state.js'
import { React, h, services } from './runtime.js'

const profiles = {
  playful: { interval: 24000, duration: 3600, choices: ['idle-full', 'stretch', 'peek'],
    phrases: { hello: '我在这儿！', 'idle-full': '开饭啦！', stretch: '伸个懒腰～', petted: '再摸一下！', celebrating: '搞定啦！', waiting: '轮到你啦。' } },
  focused: { interval: 34000, duration: 4600, choices: ['working-calm', 'reading', 'stretch'],
    phrases: { hello: '准备好啦！', 'working-calm': '练练手速。', reading: '翻几页书。', petted: '收到鼓励！', celebrating: '收工！', waiting: '等你确认。' } },
  quiet: { interval: 48000, duration: 5600, choices: ['reading', 'peek', 'idle-full'],
    phrases: { hello: '我在哦。', reading: '再读一页。', 'idle-full': '喝杯茶吧。', petted: '唔……', celebrating: '这样就好了。', waiting: '还在吗？' } },
}
const common = { peek: '看看这边～', stretch: '伸个懒腰～', reading: '翻几页书。', 'idle-full': '休息一下。', 'working-calm': '练练手速。', error: '遇到问题了。' }
const english = { hello: 'Here I am!', peek: 'Peekaboo!', error: 'Something went wrong.', 'idle-full': 'Break time!', stretch: 'Big stretch!', 'working-calm': 'Practice time.',
  reading: 'One more page.', petted: 'Thanks!', celebrating: 'All done!', waiting: 'Your turn.' }

const voices = {
  playful: { hello: 'Here I am!', petted: 'One more pat!', celebrating: 'Nailed it!', waiting: 'Your turn!' },
  focused: { hello: 'Ready to work!', petted: 'Thanks for the boost!', celebrating: 'All done!', waiting: 'Ready for review.' },
  quiet: { hello: 'I’m here.', petted: 'Mm…', celebrating: 'There we go.', waiting: 'Still there?', 'idle-full': 'Tea time.' },
}

export function idleDuration(name){
  return (profiles[name] || profiles.playful).duration
}

export function idleDefaults(name) {
  return (profiles[name] || profiles.playful).choices
}

export function skinProfile(skin) {
  return skin?.motion?.personality ?? (skin?.id === 'sakiko' ? 'quiet' : 'playful')
}

export function profileName(skin) {
  const choices = store.get().settings.personalities
  if (skin && Object.hasOwn(choices, skin.id)) return choices[skin.id]
  return skinProfile(skin)
}

export function idleRange(skin) {
  const seconds = personality(skin).interval / 1000
  return seconds + '–' + Math.round(seconds * 1.6)
}

export function personality(skin) {
  return profiles[profileName(skin)]
}

export function idleChoices(skin,profile,standard,animated,routines){
  const defaults=skin.id==='slime'?['stretch','peek']:profile.choices
  return (standard?defaults:skin.motion?.pastimes||defaults).filter(key=>{
    if(key==='peek'||key==='stretch')return animated
    if(skin.poses?.[key]?.body)return true
    if(standard)return false
    return skin.poses?.[skin.motion?.bindings?.[key]]?.body ||
      skin.motion?.pastimes?.includes(key) && skin.poses?.['idle-calm']?.body ||
      animated && routines && skin.motion?.reactions?.[key]?.some(row=>row.loop.some(k=>skin.poses?.[k]?.body))
  })
}

// Timers only exist while the active session is idle. Never simulate a tool call.
export function usePastime(skin, enabled, session, ref, accent, animated) {
  const [activity, setActivity] = React.useState(null)
  const previous = React.useRef(new Map())
  const dayCycle=store.get().settings.dayCycle
  const profile = personality(skin)
  const routines=store.get().settings.routines
  const standard = store.get().settings.defaultActions?.[skin?.id]===true
  React.useEffect(() => {
    setActivity(null)
    if (!enabled || !skin || !window.setTimeout) return
    const choices=idleChoices(skin,profile,standard,animated,routines)
    if (!choices.length) return
    let start, end, animation
    function reset() {
      window.clearTimeout(start)
      window.clearTimeout(end)
      animation?.cancel?.()
      setActivity(null)
      if (document.hidden) return
      start = window.setTimeout(() => {
        if (document.hidden) return
        const hour = new Date().getHours()
        const preferred = hour<6 || hour>=22 ? 'reading' : hour<11 ? 'stretch' : hour<14 ? 'idle-full' : 'peek'
        const recent=previous.current.get(skin.id)||[]
        const timed=dayCycle && choices.includes(preferred) && !recent.includes(preferred)
        const key=rotateChoice(timed?[preferred]:choices,recent)
        previous.current.set(skin.id,recent)
        setActivity({ key, skin, session })
        if (key === 'stretch' || key === 'peek') animation = accent(ref, key)
        end = window.setTimeout(reset, profile.duration)
      }, profile.interval * (1 + Math.random() * 0.6))
    }
    reset()
    document.addEventListener('visibilitychange', reset)
    window.addEventListener('keydown', reset)
    window.addEventListener('pointerdown', reset, true)
    return () => {
      window.clearTimeout(start)
      window.clearTimeout(end)
      animation?.cancel?.()
      document.removeEventListener('visibilitychange', reset)
      window.removeEventListener('keydown', reset)
      window.removeEventListener('pointerdown', reset, true)
    }
  }, [enabled, skin, session, animated, profile, standard, dayCycle,routines])
  return enabled && activity?.skin === skin && activity?.session === session ? activity.key : null
}

export function preset(skin, event, lang) {
  if (skin?.speech?.[lang]?.[event]) return [].concat(skin.speech[lang][event])[0]
  if (lang === 'en') return voices[profileName(skin)][event] || english[event]
  return personality(skin).phrases[event] || common[event]
}

// Bounded, in-memory only. Switching back resumes that pet's cooldown and
// line rotation without reviving an old bubble or saving any chat transcript.
const conversations = new Map()
function conversation(id) {
  if (!conversations.has(id)) {
    if (conversations.size >= 64) conversations.delete(conversations.keys().next().value)
    conversations.set(id,{recent:new Map(),lastIdle:-Infinity})
  }
  return conversations.get(id)
}
export function customLines(text) {
  return [...new Set((text || '').split('\n').map(line => line.trim()).filter(Boolean))]
}

export function phrase(skin, event, lang = services.language(), bundle) {
  const { settings, speechScope } = store.get()
  const { recent } = conversation(speechScope)
  const key = settings.skin + ':' + lang + ':' + event
  const hour = new Date().getHours()
  const slot = hour<6 || hour>=22 ? 0 : hour<11 ? 1 : hour<14 ? 2 : hour<18 ? 3 : 4
  const timed = settings.dayCycle && event==='hello' ?
    (lang==='zh'?['夜深了，早点休息。','早安！','午安，记得吃饭。','下午好！','晚上好！']:
      ['Rest well tonight.','Good morning!','Time for lunch!','Good afternoon!','Good evening!'])[slot] : ''
  const history = recent.get(key)||[]
  const last=history[0]
  const custom=customLines(settings.lines[key])
  const lines=custom.length?custom:bundle?.[lang]?[bundle[lang]]:timed && timed!==last?[timed]:
    [].concat(skin?.speech?.[lang]?.[event] || preset(skin,event,lang)).filter(Boolean)
  const line=rotateChoice(lines,history)
  recent.set(key,history)
  return line
}

export function Bubble({ text, style }) {
  return h('span', { className: 'dsh-desk-pet__speech', style: {
    display: 'inline-block', whiteSpace: 'normal', overflowWrap: 'anywhere', maxWidth: 'min(176px, 95vw)', width: 'max-content', boxSizing: 'border-box', padding: '5px 10px', borderRadius: '12px',
    fontSize: '13px', lineHeight: '20px', color: '#273757', background: '#fff',
    border: '1px solid #c7d2e7', boxShadow: '0 2px 9px #182b5024', ...style,
  } }, text)
}

export function Speech({ speechScope, skin, event, idle, token, bundle, pending, sample, x, y, size, inline, dragging, running }) {
  const [line, setLine] = React.useState(null)
  const seen = React.useRef(null)
  React.useEffect(() => {
    if (document.hidden || !window.setTimeout || speechScope !== store.get().speechScope) return
    const chat = conversation(speechScope)
    const testing = sample && sample.speechScope === speechScope && sample !== seen.current && sample.until > Date.now()
    if(pending && !testing)return
    seen.current = sample
    if (!testing && !event) {
      setLine(previous => running || previous?.idle || previous?.event === 'waiting' ? null : previous)
      return
    }
    if (!testing && idle && Date.now() - chat.lastIdle < 45000) return
    const reply=event==='celebrating' && token?.pose===event ? token.reply : undefined
    const text = testing ? sample.text : reply ?? phrase(skin, event, services.language(),bundle)
    if (!text) { setLine(null); return }
    if (!testing && idle) chat.lastIdle = Date.now()
    setLine({ text, reply:!!reply, event: testing ? null : event, idle: !testing && idle })
  }, [speechScope, event, idle, token, sample, running, pending, bundle])

  // The pose may end before its text has been read. Only a new line replaces it.
  React.useEffect(() => {
    if (!line) return
    const timer = window.setTimeout(() => setLine(null), line.reply?6500:3400)
    return () => window.clearTimeout(timer)
  }, [line])
  if (!line || dragging) return null
  if (inline) return h(Bubble, { text: line.text })
  const half = Math.min(88,window.innerWidth*.475)
  const center = Math.max(half, Math.min(window.innerWidth - half, x + size / 2))
  const below = y < 108 && y+size+108 <= window.innerHeight
  return h(Bubble, { text: line.text, style: {
    position: 'absolute', left: center - x, transform: 'translateX(-50%)',
    ...(below ? {top:'100%'} : {bottom:Math.min(size,y+size-108)}), pointerEvents: 'none',
  } })
}
