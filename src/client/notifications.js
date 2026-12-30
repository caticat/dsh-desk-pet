import { replyText } from '../../actions.js'
import { services } from './runtime.js'
import { store } from './state.js'
import { boundPet, companionName } from './pet-chat.js'
import { routeBase, skinMeta } from './skins.js'
import { sessionEvents } from './sessions.js'

export function clipSummary(raw, maxLen) {
  if (typeof raw !== 'string' || !raw.trim()) return ''
  // Strip fenced code blocks, tables, and common Markdown punctuation so the
  // toast shows clean conclusion prose rather than syntax noise.
  var lines = raw.replace(/\r\n/g, '\n').split('\n')
  var kept = []
  var inFence = false
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim()
    if (line.indexOf('```') === 0 || line.indexOf('~~~') === 0) {
      inFence = !inFence
      continue
    }
    if (inFence || !line) continue
    if (/^\|[\s:|-]+\|$/.test(line)) continue
    line = line
      .replace(/^#{1,6}\s+/, '')
      .replace(/^[-*+]\s+/, '')
      .replace(/^\d+\.\s+/, '')
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/(\*\*|~~|\x60)(.+?)\1/g, '$2')
      .replace(/(^|\s)(_{1,2}|\*)(\S.*?)(?:\2)(?=$|[\s.,!?。，！？])/g,'$1$3')
      .replace(/\|/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (line) kept.push(line)
  }
  var text = kept.join(' ').trim()
  if (!text) return ''
  var limit = maxLen || 110
  return text.length > limit && [...text].length > limit ? [...text].slice(0, limit - 1).join('').trim() + '…' : text
}

function sessionTitleOf(sessionId) {
  if (!sessionId || !services.sessions || !services.sessions.list || typeof services.sessions.list.getSnapshot !== 'function') {
    return ''
  }
  try {
    var snap = services.sessions.list.getSnapshot()
    var row = snap && snap.byId ? snap.byId[sessionId] : null
    var title = row && typeof row.title === 'string' ? row.title.trim() : ''
    return title
  } catch (error) {
    return ''
  }
}

function isPageFocusedAndVisible() {
  try {
    var doc = window.document
    if (!doc) return false
    if (doc.hidden === true || doc.visibilityState === 'hidden') return false
    if (typeof doc.hasFocus === 'function') return doc.hasFocus()
    return true
  } catch (error) {
    return false
  }
}

export function notificationAccess(){
  const permission=window.Notification?.permission
  if(!window.Notification)return {label:'prefs.noNotify',hint:'notify.testUnsupported'}
  if(permission==='denied')return {label:'prefs.notifyDenied',hint:'notify.testDenied'}
  if(permission==='default')return {label:'prefs.notifyDefault',hint:'notify.permission'}
  return {label:'prefs.notifyGranted'}
}

export function requestNotificationPermission() {
  try {
    var N = window.Notification
    if (!N || typeof N.requestPermission !== 'function') return
    if (N.permission === 'default') {
      return Promise.resolve(N.requestPermission()).catch(function () {})
    }
  } catch (error) {
    /* Ignore permission request failures. */
  }
}

function focusAndOpenSession(sessionId) {
  if (sessionId && services.workspace && typeof services.workspace.openSession === 'function') {
    try {
      services.workspace.openSession(sessionId)
    } catch (error) {
      /* Best-effort session switch; still bring the window to front. */
    }
  }
  try {
    if (typeof window.focus === 'function') window.focus()
  } catch (error) {
    /* Ignore. */
  }
  try {
    if (typeof window.fetch === 'function') {
      window.fetch(routeBase() + '/reveal', { method: 'POST' }).catch(function () {})
    }
  } catch (error) {
    /* Ignore. */
  }
}

// Keep a reference until the OS closes the notification. Construction alone
// does not mean Chromium has delivered it.
var liveToasts = new Set()
// The vector companion has no file on the host.
const slimeIcon='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><ellipse cx="32" cy="32" rx="28" ry="30" fill="#5FC8A8"/><g fill="#12332B"><circle cx="22" cy="31" r="5"/><circle cx="42" cy="31" r="5"/></g><path d="M26 42Q32 48 38 42" stroke="#12332B" stroke-width="3" fill="none"/><ellipse cx="21" cy="14" rx="6" ry="4" fill="white" opacity=".65"/></svg>')
function showSystemNotification(title, body, sessionId, onResult) {
  var report = typeof onResult === 'function' ? onResult : function () {}
  try {
    var N = window.Notification
    if (!N) return report('unsupported')
    if (N.permission === 'denied') return report('denied')
    if (N.permission === 'default') {
      if (!onResult || typeof N.requestPermission !== 'function') return report('denied')
      Promise.resolve(N.requestPermission()).then(function (perm) {
        if (perm === 'granted' && N.permission === 'granted') showSystemNotification(title, body, sessionId, report)
        else report('denied')
      }).catch(function () { report('denied') })
      return
    }
    // Each turn gets its own banner. Reusing a session tag allows the OS
    // to silently replace an older notification from the same session.
    const id = boundPet(sessionId) || store.get().settings.skin
    const meta = skinMeta(id)
    const name = companionName(id)
    const icon = meta?.thumbUrl || meta?.poses?.['idle-calm']?.body
    const heading = title === name ? title : name + ' · ' + title
    const options = { body }
    if (icon && /^\/(?!\/)/.test(icon)) options.icon = icon
    else if(meta?.kind==='slime') options.icon=slimeIcon
    var toast = new N(heading, options)
    liveToasts.add(toast)
    var timer = null
    function done(code) {
      if (timer !== null) window.clearTimeout(timer)
      timer = null
      report(code)
    }
    toast.onshow = function () { done('ok') }
    toast.onclick = function () {
      liveToasts.delete(toast)
      done('ok')
      try { toast.close() } catch (error) { /* already closed */ }
      focusAndOpenSession(sessionId)
    }
    toast.onclose = function () {
      liveToasts.delete(toast)
      if (timer !== null) done('timeout')
    }
    toast.onerror = function () {
      liveToasts.delete(toast)
      done('onerror')
    }
    if (typeof window.setTimeout === 'function') {
      timer = window.setTimeout(function () {
        timer = null
        liveToasts.delete(toast)
        report('timeout')
      }, 6000)
    }
  } catch (error) {
    report('error:' + String((error && error.message) || error))
  }
}

export function sendTestNotification(t, setStatus) {
  store.put({ notifyError: null })
  setStatus(t('notify.pending'))
  showSystemNotification(
    t('notify.testTitle'),
    t('notify.testBody'),
    null,
    function (code) {
      if (typeof setStatus !== 'function') return
      if (code === 'ok') setStatus(t('notify.testSent'))
      else if (code === 'denied') setStatus(t('notify.testDenied'))
      else if (code === 'timeout') setStatus(t('notify.timeout'))
      else if (code === 'unsupported') setStatus(t('notify.testUnsupported'))
      else setStatus(t('notify.testError') + ' (' + code + ')')
    }
  )
}

// The renderer can reload independently of an older desktop Host. Only
// follow live running -> idle transitions when /notify is unavailable.
var notifyFromSession = null
export function observeCompletions(sessions) {
  var list = sessions && sessions.list
  if (!list || typeof list.subscribe !== 'function' || typeof list.getSnapshot !== 'function') return
  var running = new Set()
  function sync() {
    var snap = list.getSnapshot()
    if (!snap || !snap.byId || snap.phase === 'pending') return
    var next = new Set()
    var ids = snap.ids || Object.keys(snap.byId)
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i]
      var row = snap.byId[id]
      if (!row || row.origin === 'subagent' || row.delegationDepth > 0) continue
      if (row.running) next.add(id)
      else if (row.running === false && running.has(id) && notifyFromSession) {
        running.delete(id)
        notifyFromSession(id)
      }
    }
    running = next
  }
  sync()
  return list.subscribe(sync)
}

export function completedTurn(id,source=sessionEvents(id)) {
  var snap = source && typeof source.getSnapshot === 'function' && source.getSnapshot()
  var entries = snap && snap.entries
  var kind = null
  var turn
  var summary = ''
  for (var i = entries ? entries.length - 1 : -1; i >= 0; i--) {
    var ev = entries[i].event || entries[i]
    if (ev.type === 'turn/start' || ev.type === 'user/message') break
    if (ev.type === 'turn/end') {
      if (kind) break
      turn = ev.data && ev.data.turn
      kind = ev.data && ev.data.reason && ev.data.reason.kind
      if (kind !== 'completed' && kind !== 'error' && kind !== 'max-tokens') return null
    }
    if (ev.type === 'assistant/message') {
      var content = ev.data && ev.data.message && ev.data.message.content
      summary=replyText(content)
      if (summary) break
    }
  }
  return kind ? { sessionId: id, turn: turn, kind: kind, summary: summary } : null
}

export function startNotifyPoller(t) {
  if (typeof window.fetch !== 'function' || typeof window.setInterval !== 'function') {
    return function () {}
  }
  var stopped = false
  var cursor = null
  var delay = 1500
  var leader = false
  var channel, election, relinquish
  var fallback = false
  var handledLocally = new Map()
  function connection(offline) {
    fallback = offline
    const next=offline?Math.min(30000,delay*2):1500
    if(delay!==next){
      delay=next
      if(timerId!==null){
        window.clearInterval(timerId)
        timerId=window.setInterval(poll,delay)
      }
    }
    store.put({ notifyOffline: offline })
  }
  notifyFromSession = function (id) {
    if (stopped || !enabled || !leader || !fallback) return
    var event
    try {
      event = completedTurn(id)
    } catch (error) {
      return
    }
    if (!event) return
    // Preserve queued events for other sessions when the Host reconnects.
    handledLocally.set(id, { turn: event.turn, at: Date.now() })
    if (handledLocally.size > 20) handledLocally.delete(handledLocally.keys().next().value)
    handleEvent(event)
  }
  var generation = 0
  var inFlight = false
  var enabled = store.get().settings.notifyOnComplete
  var unsubscribe = store.subscribe(function () {
    var next = store.get().settings.notifyOnComplete
    if (next === enabled) return
    enabled = next
    connection(false)
    cursor = null
    handledLocally.clear()
    syncTimer()
  })

  function handleEvent(ev) {
    if (!ev || typeof ev !== 'object') return
    var settings = store.get().settings
    if (!settings || settings.notifyOnComplete === false) return
    // Suppress when user is actively looking at the exact same session,
    // unless "also notify while focused" is enabled.
    var sameActiveSession = ev.sessionId && store.get().sessionId === ev.sessionId
    if (!settings.notifyWhenFocused && isPageFocusedAndVisible() && sameActiveSession) {
      return
    }
    var title = sessionTitleOf(ev.sessionId) || t('notify.defaultTitle')
    var summary = clipSummary(ev.summary, 110)
    var fallbackBody =
      ev.kind === 'error'
        ? t('notify.errorBody')
        : ev.kind === 'max-tokens'
          ? t('notify.truncatedBody')
          : t('notify.doneBody')
    if (window.Notification && window.Notification.permission === 'default') {
      store.put({ notifyError: t('notify.permission') })
      return
    }
    showSystemNotification(title, summary || fallbackBody, ev.sessionId || null, function (code) {
      if (stopped) return
      var key = code === 'denied' ? 'testDenied' : code === 'unsupported' ? 'testUnsupported' :
        code === 'timeout' ? 'timeout' : 'testError'
      store.put({ notifyError: code === 'ok' ? null : t('notify.' + key) })
    })
  }

  function poll() {
    if (stopped || !leader || inFlight) return
    var settings = store.get().settings
    if (!settings || settings.notifyOnComplete === false) return
    inFlight = true
    var requestGeneration = generation
    var url = routeBase() + '/notify' + (cursor === null ? '' : '?since=' + encodeURIComponent(String(cursor)))
    var options = { headers: { accept: 'application/json' }, cache: 'no-store' }
    if (window.AbortSignal && window.AbortSignal.timeout) options.signal = window.AbortSignal.timeout(6000)
    window
      .fetch(url, options)
      .then(function (resp) {
        if (!resp.ok) return null
        return resp.json()
      })
      .then(function (data) {
        if (stopped || requestGeneration !== generation) return
        if (!data || data.ready === false || !Number.isFinite(data.seq) || !Array.isArray(data.events)) return connection(true)
        connection(false)
        var firstSync = cursor === null
        cursor = data.seq
        channel?.postMessage({cursor})
        // First poll establishes the cursor without replaying historical turns.
        if (firstSync) return
        for (var i = 0; i < data.events.length; i++) {
          var ev = data.events[i]
          var local = ev && handledLocally.get(ev.sessionId)
          if (local && (local.turn != null && ev.turn != null
            ? local.turn === ev.turn
            : Math.abs((ev.at || Date.now()) - local.at) < 5000)) {
            handledLocally.delete(ev.sessionId)
            continue
          }
          handleEvent(ev)
        }
      })
      .catch(function () {
        if (!stopped && requestGeneration === generation) connection(true)
      })
      .then(function () {
        if (requestGeneration === generation) inFlight = false
      })
  }

  var timerId = null
  function start(){
    leader=true
    timerId=window.setInterval(poll,delay)
    poll()
  }
  function leave(){
    leader=false
    generation++
    inFlight=false
    if(timerId!==null)window.clearInterval?.(timerId)
    timerId=null
    election?.abort()
    relinquish?.()
    election=relinquish=null
    channel?.close()
    channel=null
  }
  // One poller per origin and mount. Only the cursor crosses window boundaries.
  function syncTimer(){
    leave()
    if(!enabled || stopped)return
    if(!window.navigator?.locks?.request || !window.BroadcastChannel)return start()
    const name='desk-pet:notify:'+routeBase()
    const controller=election=new AbortController()
    try{
      channel=new window.BroadcastChannel(name)
      channel.onmessage=({data})=>{
        if(controller.signal.aborted)return
        if(!leader && Number.isSafeInteger(data?.cursor))cursor=data.cursor
        if(leader && data?.hello && cursor!==null)channel.postMessage({cursor})
        if(leader && data?.focus && !isPageFocusedAndVisible() && !inFlight)syncTimer()
      }
      channel.postMessage({hello:true,focus:isPageFocusedAndVisible()})
      window.navigator.locks.request(name,{signal:controller.signal},()=>{
        if(controller.signal.aborted)return
        return new Promise(resolve=>{
          relinquish=resolve
          start()
        })
      }).catch(()=>{
        if(!controller.signal.aborted){leave();start()}
      })
    }catch{leave();start()}
  }
  function requestFocus(){
    if(!leader)channel?.postMessage({focus:true})
  }
  function restore(event){if(event.persisted)syncTimer()}
  window.addEventListener?.('focus',requestFocus)
  window.addEventListener?.('pagehide',leave)
  window.addEventListener?.('pageshow',restore)
  syncTimer()
  return function () {
    stopped = true
    notifyFromSession = null
    liveToasts.clear()
    unsubscribe()
    leave()
    window.removeEventListener?.('focus',requestFocus)
    window.removeEventListener?.('pagehide',leave)
    window.removeEventListener?.('pageshow',restore)
  }
}
