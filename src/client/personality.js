import { React, h } from './runtime.js'
import { detectFallbackLang } from './locale.js'

const profiles = {
  playful: { interval: 24000, duration: 3600, choices: ['idle-full', 'stretch', 'peek'],
    phrases: { 'idle-full': '开饭啦！', stretch: '伸个懒腰～', petted: '再摸一下！', celebrating: '搞定啦！', waiting: '轮到你啦。' } },
  focused: { interval: 34000, duration: 4600, choices: ['working-calm', 'reading', 'stretch'],
    phrases: { 'working-calm': '练练手速。', reading: '翻几页书。', petted: '收到鼓励！', celebrating: '收工！', waiting: '等你确认。' } },
  quiet: { interval: 48000, duration: 5600, choices: ['reading', 'peek', 'idle-full'],
    phrases: { reading: '再读一页。', 'idle-full': '喝杯茶吧。', petted: '唔……', celebrating: '这样就好了。', waiting: '还在吗？' } },
}
const english = { 'idle-full': 'Break time!', stretch: 'Big stretch!', 'working-calm': 'Practice time.',
  reading: 'One more page.', petted: 'Thanks!', celebrating: 'All done!', waiting: 'Your turn.' }

export function personality(skin) {
  const name = skin?.motion?.personality ?? (skin?.id === 'sakiko' ? 'quiet' : 'playful')
  return profiles[name]
}

// Timers only exist while the active session is idle. Never simulate a tool call.
export function usePastime(skin, enabled, session, ref, accent, animated) {
  const [activity, setActivity] = React.useState(null)
  const previous = React.useRef(null)
  React.useEffect(() => {
    setActivity(null)
    if (!enabled || !skin || !window.setTimeout) return
    const profile = personality(skin)
    const defaults = skin.id === 'slime' ? ['stretch', 'peek'] : profile.choices
    const choices = (skin.motion?.pastimes || defaults).filter(key =>
      animated && (key === 'peek' || key === 'stretch') || skin.poses?.[key]?.body)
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
        const available = choices.filter(key => key !== previous.current || choices.length === 1)
        const key = available[Math.floor(Math.random() * available.length)]
        previous.current = key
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
  }, [enabled, skin, session, animated])
  return enabled && activity?.skin === skin && activity?.session === session ? activity.key : null
}

export function Speech({ skin, event, session, enabled, x, y, size }) {
  const [line, setLine] = React.useState(null)
  const last = React.useRef(-Infinity)
  React.useEffect(() => {
    setLine(null)
    if (!enabled || document.hidden || !window.setTimeout || Date.now() - last.current < 45000) return
    const phrases = detectFallbackLang(null) === 'zh' ? personality(skin).phrases : english
    if (!phrases[event]) return
    last.current = Date.now()
    setLine(phrases[event])
    const timer = window.setTimeout(() => setLine(null), 2700)
    return () => window.clearTimeout(timer)
  }, [event, enabled, skin, session])
  if (!line || !enabled) return null
  const center = Math.max(76, Math.min(window.innerWidth - 76, x + size / 2))
  return h('span', { className: 'dsh-desk-pet__speech', style: {
    position: 'absolute', left: center - x, transform: 'translateX(-50%)',
    ...(y < 40 ? { top: '100%' } : { bottom: '100%' }), pointerEvents: 'none',
    whiteSpace: 'nowrap', padding: '5px 10px', borderRadius: '12px', fontSize: '12px',
    color: '#273757', background: '#fff', boxShadow: '0 2px 9px #182b5024',
  } }, line)
}
