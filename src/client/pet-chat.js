import { routeBase, skinMeta } from './skins.js'
import { React, h, services } from './runtime.js'
import { store, useSnapshot } from './state.js'

// Session IDs belong to this DSH installation. Never include them in a skin,
// settings backup, diagnostic output or a message to the model.
const storageKey = 'dsh-desk-pet.chats.v2'
let volatileLinks = null
const pending = new Map()

function readLinks() {
  if (volatileLinks) return volatileLinks
  try {
    const pairs = JSON.parse(window.localStorage.getItem(storageKey) || '[]')
    return new Map(pairs.filter(([key,chat]) => typeof key === 'string' && typeof chat?.id === 'string' && chat.id && typeof chat.workspaceId === 'string'))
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

async function petProject(projects) {
  try {
    const res = await window.fetch(routeBase()+'/pet-project', {
      method:'POST', headers:{'x-dsh-desk-pet':'project'}
    })
    if (res.ok) {
      const {path} = await res.json()
      if (typeof path === 'string' && path) {
        // DSH resolves an existing project by its canonical path, not by display name.
        const project = await projects.create({path})
        if (project?.workspaceId && Array.isArray(project.sessionIds)) return project
      }
    }
  } catch { /* Report a localized error without exposing host paths. */ }
  throw Error('chat.project')
}

function chatTitle(skin) {
  const name = skinMeta(skin)?.name
  const label = typeof name === 'string' ? name : name?.[services.language()] || name?.zh || name?.en
  return typeof label === 'string' && label.trim() ? [...label.trim()].slice(0,80).join('') : skin
}

const roleKey = skin => 'dsh-desk-pet.role.'+skin
function preset(skin,t) {
  const defaults = new Map([['whale','whale'],['whale-hoodie','hoodie'],['slime','slime'],['sakiko','sakiko']])
  const profile = skinMeta(skin)?.motion?.personality || 'playful'
  const known = defaults.get(skin)
  // Imported artwork never supplies executable instructions to the model.
  const name = known ? chatTitle(skin).slice(0,80) : t('role.generic')
  return {name,address:'',prompt:t('role.'+(known || profile))}
}

function readRole(skin,t) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(roleKey(skin)))
    if (saved && ['name','address','prompt'].every(k=>typeof saved[k]==='string')) return saved
  } catch { /* No local customization. */ }
  return preset(skin,t)
}

async function syncRole(skin,chat,role) {
  try {
    const response = await window.fetch(routeBase()+'/pet-role',{
      method:'POST',headers:{'content-type':'application/json','x-dsh-desk-pet':'role'},
      body:JSON.stringify({skin,sessionId:chat.id,workspaceId:chat.workspaceId,role})
    })
    if (response.ok && (await response.json()).ok) return
  } catch { /* Never include persona text in an error. */ }
  throw Error('role.error')
}

export function Persona({skin,t}) {
  const [draft,setDraft]=React.useState(()=>readRole(skin,t))
  const [status,setStatus]=React.useState('')
  const busy=status==='chat.opening'
  const field = (key,max) => h('label',{className:'dp-line',key},
    h('span',null,t('role.'+key)),
    h(key==='prompt'?'textarea':'input',{'data-role-field':key,value:draft[key],maxLength:max,
      disabled:busy,rows:key==='prompt'?4:undefined,placeholder:key==='address'?t('role.auto'):undefined,
      onChange:e=>{setStatus('');setDraft({...draft,[key]:e.target.value})}}))
  async function saveRole() {
    const role={name:draft.name.trim(),address:draft.address.trim(),prompt:draft.prompt.trim()}
    setStatus('chat.opening')
    try {
      window.localStorage.setItem(roleKey(skin),JSON.stringify(role))
      const chat=readLinks().get(skin)
      if (chat && services.sessions?.list?.getSnapshot()?.byId?.[chat.id]) await syncRole(skin,chat,role)
      setStatus('role.saved')
    } catch { setStatus('role.error') }
  }
  return h('details',{className:'dp-lines dp-persona'},
    h('summary',null,t('role.title')),
    h('span',{className:'dp-note'},t('role.hint')),
    field('name',80),field('address',48),field('prompt',1200),
    h('div',{className:'dp-actions'},
      h('button',{type:'button','data-action':'save-role',disabled:busy || !draft.name.trim() || !draft.prompt.trim(),onClick:saveRole},t('role.save')),
      h('button',{type:'button',disabled:busy,onClick:()=>{setDraft(preset(skin,t));setStatus('')}},t('role.reset'))),
    status && h('span',{className:'dp-note',role:'status'},t(status)))
}

async function openChat(skin, token, origin) {
  const { sessions, workspace, projects } = services
  if (!sessions?.create || !sessions.using || !workspace?.openSession || !projects?.create) throw Error('chat.unavailable')
  const bound = () => pending.get(skin)===token && services.sessions===sessions &&
    services.workspace===workspace && services.projects===projects
  const active = () => bound() && store.get().speechScope===origin
  if (!active()) return false
  function snapshot() {
    const list = sessions.list?.getSnapshot?.()
    if (!list?.byId || (list.phase && list.phase!=='ready')) throw Error('chat.loading')
    return list.byId
  }
  snapshot()
  const {workspaceId,sessionIds} = await petProject(projects)
  if (!active()) return false
  const rows = snapshot()
  let links = readLinks()
  let chat = links.get(skin)
  const shared = id => [...links].some(([other,value])=>other!==skin && value.id===id)
  if (!chat || chat.workspaceId!==workspaceId || !sessionIds.includes(chat.id) ||
      shared(chat.id) || !Object.hasOwn(rows,chat.id)) {
    const existing = new Set([...Object.keys(rows),...sessionIds])
    if (store.get().sessionId) existing.add(store.get().sessionId)
    const id = await sessions.create({workspaceId})
    if (!bound()) return false
    links = readLinks()
    if (typeof id!=='string' || !id || existing.has(id) || shared(id) ||
        id===store.get().sessionId) throw Error('chat.failed')
    // Persist before naming so a failed rename cannot create a second chat.
    chat = {id,workspaceId,needsTitle:true}
    links.set(skin,chat)
    save(links)
  }
  if (chat.needsTitle) {
    try {
      const title = chatTitle(skin)
      const result = await sessions.using(chat.id,{source:'workspaceOperation'},
        ref=>ref.binding.session.rename(title))
      if (!result?.ok) throw Error()
    } catch { throw Error('chat.title') }
    if (!bound()) return false
    const current = readLinks()
    if (current.get(skin)?.id!==chat.id) return false
    current.set(skin,{id:chat.id,workspaceId})
    save(current)
  }
  if (!active()) return false
  await syncRole(skin,chat,readRole(skin,services.t))
  if (!active()) return false
  if (store.get().sessionId!==chat.id) await workspace.openSession(chat.id)
  return true
}

export function PetChat({skin,t,close}) {
  const snapshot = useSnapshot()
  const [busy,setBusy] = React.useState(false)
  const [error,setError] = React.useState('')
  const links = readLinks()
  const other = snapshot.sessionId && [...links].some(([owner,chat])=>owner!==skin && chat.id===snapshot.sessionId)
  const here = !other && snapshot.sessionId && links.get(skin)?.id===snapshot.sessionId && !links.get(skin)?.needsTitle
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
      setError(['chat.unavailable','chat.loading','chat.project','chat.title','role.error'].includes(err?.message) ? err.message : 'chat.failed')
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
