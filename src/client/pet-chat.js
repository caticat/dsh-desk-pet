import { React, h, services } from './runtime.js'
import { store, useSnapshot } from './state.js'

// Session IDs belong to this DSH installation. Never include them in a skin,
// settings backup, diagnostic output or a message to the model.
const storageKey = 'dsh-desk-pet.chats.v1'
let volatileLinks = null
const pending = new Map()

function readLinks() {
  if (volatileLinks) return volatileLinks
  try {
    const pairs = JSON.parse(window.localStorage.getItem(storageKey) || '[]')
    return new Map(pairs.filter(([key,id]) => typeof key === 'string' && typeof id === 'string' && id))
  } catch {
    return new Map()
  }
}

function save(links) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify([...links]))
    volatileLinks = null
  } catch {
    volatileLinks = links
  }
}

export function forgetChat(skin) {
  pending.delete(skin)
  const links = readLinks()
  if (links.delete(skin)) save(links)
}

async function openChat(skin, token, origin) {
  const { sessions, workspace } = services
  if (!sessions?.create || !workspace?.openSession) throw Error('chat.unavailable')
  const active = () => pending.get(skin)===token && services.sessions===sessions &&
    services.workspace===workspace && store.get().speechScope===origin
  if (!active()) return false
  const list = sessions.list?.getSnapshot?.()
  if (!list?.byId || (list.phase && list.phase!=='ready')) throw Error('chat.loading')
  let links = readLinks()
  let id = links.get(skin)
  const shared = candidate => [...links].some(([other,value])=>other!==skin && value===candidate)
  if (!id || shared(id) || !Object.hasOwn(list.byId,id)) {
    // Never fork, name a reusable blank, or adopt the current work session.
    const existing = new Set(Object.keys(list.byId))
    if (store.get().sessionId) existing.add(store.get().sessionId)
    id = await sessions.create({})
    if (pending.get(skin)!==token || sessions!==services.sessions) return false
    links = readLinks()
    if (typeof id!=='string' || !id || existing.has(id) || shared(id) ||
        id===store.get().sessionId) throw Error('chat.failed')
    links.set(skin,id)
    save(links)
  }
  // A slow create can finish after the user switched skins or work tabs.
  if (!active()) return false
  if (store.get().sessionId!==id) await workspace.openSession(id)
  return true
}

export function PetChat({skin,t,close}) {
  const snapshot = useSnapshot()
  const [busy,setBusy] = React.useState(false)
  const [error,setError] = React.useState('')
  const links = readLinks()
  const other = snapshot.sessionId && [...links].some(([owner,id])=>owner!==skin && id===snapshot.sessionId)
  const here = !other && snapshot.sessionId && links.get(skin)===snapshot.sessionId
  async function enter() {
    if (pending.has(skin) || store.get().settings.skin!==skin) return
    const token = {}
    pending.set(skin,token)
    setBusy(true)
    setError('')
    const run = () => openChat(skin,token,snapshot.speechScope)
    try {
      const opened = window.navigator?.locks?.request ?
        await window.navigator.locks.request(storageKey,run) : await run()
      if (opened) close?.()
    } catch (err) {
      setError(['chat.unavailable','chat.loading'].includes(err?.message) ? err.message : 'chat.failed')
    } finally {
      if (pending.get(skin)===token) pending.delete(skin)
      setBusy(false)
    }
  }
  return h('div', {className:'dp-chat'},
    h('button',{type:'button','data-action':'pet-chat',disabled:!!here || busy,onClick:enter,
      title:t('chat.hint')},t(busy?'chat.opening':here?'chat.here':'chat.open')),
    (!close || error || other || volatileLinks) && h('span',{className:'dp-note',role:'status'},
      t(error || (other ? 'chat.other' : volatileLinks ? 'chat.temporary' : 'chat.hint'))))
}
