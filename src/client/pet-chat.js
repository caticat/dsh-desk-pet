import {ModeButton} from './mode-switch.js'
import { isAICompanion } from '../../actions.js'
import { standingRoles } from '../../actions.js'
import {saveVoicePatch} from './voice-links.js'
import { clearPhotoSettings } from './photo-settings.js'
import { bounded,hostRequest } from './deadline.js'
import { clearStats } from './stats.js'
import { PetModels, clearModelDraft } from './pet-models.js'
import { routeBase, skinMeta } from './skins.js'
import { React, h, services } from './runtime.js'
import { store, useSnapshot, writeSettings } from './state.js'

// Session IDs belong to this DSH installation. Never include them in a skin,
// settings backup, diagnostic output or a message to the model.
const storageKey = 'dsh-desk-pet.chats.v2'
let volatileLinks = null
const pending = new Map()
// Unsaved edits stay in this window, outside exports and model requests.
const drafts = new Map()
// Opening, retrying, saving and deleting must agree on the last write.
// Web Locks also orders independent windows. The queue covers older hosts.
let tail=Promise.resolve()
function serialized(task) {
  const result=tail.then(()=>window.navigator?.locks?.request ?
    window.navigator.locks.request(storageKey,task) : task())
  tail=result.catch(()=>{})
  return result
}

function readLinks() {
  if (volatileLinks) return volatileLinks
  try {
    const pairs = JSON.parse(window.localStorage.getItem(storageKey) || '[]')
    return new Map(pairs.filter(([key,chat]) => typeof key === 'string' && typeof chat?.id === 'string' && (chat.id || chat.detached) && typeof chat.workspaceId === 'string'))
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
  store.put({chatRevision:(store.get().chatRevision || 0)+1})
}

export function deletePet(skin,clear,remove) {
  pending.delete(skin)
  return serialized(async()=>{
    const key=roleKey(skin)
    const saved=clear && window.localStorage.getItem(key)
    if(clear)window.localStorage.removeItem(key)
    try { await remove(skin,clear) }
    catch(error){
      if(saved!==null && clear)window.localStorage.setItem(key,saved)
      throw error
    }
    drafts.delete(skin)
    clearModelDraft(skin)
    forgetChat(skin)
    if (clear) { await clearLocal(skin,true); clearStats(skin) }
  })
}

function clearLocal(skin,removeFavorite=false) {
  clearPhotoSettings(skin)
  if(!removeFavorite)window.localStorage.removeItem(roleKey(skin))
  drafts.delete(skin)
  clearModelDraft(skin)
  const settings=store.get().settings
  const patch={}
  if (removeFavorite) patch.favorites=settings.favorites.filter(id=>id!==skin)
  for (const key of ['modeLabels','lines','personalities','poseOverrides','defaultActions','effectOverrides','movement']) {
    patch[key]=Object.fromEntries(Object.entries(settings[key]).filter(([id])=>id!==skin && !id.startsWith(skin+':')))
  }
  if(settings.voices?.[skin])return saveVoicePatch(previous=>{
    const voices={...previous}
    delete voices[skin]
    return {...patch,voices}
  })
  return writeSettings(patch)
}

export function resetPet(skin,t) {
  return serialized(async()=>{
    if (store.get().settings.skin!==skin) throw Error()
    const response=await hostRequest(routeBase()+'/pet-role/reset',{
      method:'POST',headers:{'content-type':'application/json','x-dsh-desk-pet':'reset-role'},
      body:JSON.stringify({skin,role:preset(skin,t)})
    })
    if (!response.ok || !(await response.json()).ok) throw Error()
    const chat=readLinks().get(skin)
    if (chat?.id) markSync(skin,chat.id,false)
    return clearLocal(skin)
  })
}

function forgetChat(skin) {
  pending.delete(skin)
  const links = readLinks()
  if (links.delete(skin)) save(links)
}

export async function sessionOwner(sessionId) {
  try {
    const res=await hostRequest(routeBase()+'/pet-models',{
      method:'POST',headers:{'content-type':'application/json','x-dsh-desk-pet':'models'},
      body:JSON.stringify({op:'owner',skin:store.get().settings.skin,sessionId})
    })
    if(res.ok) return (await res.json()).owner || null
  } catch {}
  return null
}

export function companionSession(skin){
  const id=readLinks().get(skin)?.id
  return id && boundPet(id)===skin?id:null
}

export function boundPet(sessionId) {
  if (!sessionId) return null
  for (const [skin,chat] of readLinks()) if(chat.id===sessionId) return skin
  return null
}

async function petProject(projects,skin) {
  try {
    const res = await hostRequest(routeBase()+'/pet-project', {
      method:'POST', headers:{'x-dsh-desk-pet':'project','x-pet-skin':skin}
    })
    if (res.status===404 || res.status===405 || res.headers?.get?.('content-type')?.includes('text/html')) throw Error('chat.host')
    if (res.status===403) throw Error('chat.denied')
    if (!res.ok) throw Error((await res.json()).error==='directory'?'chat.directory':'chat.registry')
    const {path,history=[],archived=[]} = await res.json()
    if (typeof path!=='string'||!path) throw Error('chat.host')
    const project=await bounded(projects.create({path}))
    if (!project?.workspaceId || !Array.isArray(project.sessionIds) || !Array.isArray(history)) throw Error('chat.registry')
    return {...project,sessionIds:project.sessionIds.filter(id=>!archived.includes(id)),history}
  } catch (error) {
    if (['chat.timeout','chat.host','chat.denied','chat.directory','chat.registry'].includes(error.message)) throw error
    throw Error('chat.project')
  }
}

export function companionName(skin) {
  try {
    const name=JSON.parse(window.localStorage.getItem(roleKey(skin)))?.name
    if(typeof name==='string' && name.trim())return displayName(skin,name.trim())
  } catch { /* Private storage may be unavailable. */ }
  return chatTitle(skin)
}

function chatTitle(skin) {
  const name = skinMeta(skin)?.name
  const label = typeof name === 'string' ? name : name?.[services.language()] || name?.zh || name?.en
  return typeof label === 'string' && label.trim() ? [...label.trim()].slice(0,80).join('') : skin
}

// Only exact former defaults on built-ins qualify. Leave user titles and IDs alone.
const legacyLabels=new Map([
  ['whale',['像素大肥鱼','Pixel Whale Maid']],
  ['whale-hoodie',['卫衣大肥鱼 (Claude)','Hoodie Whale (Claude)','卫衣大肥鱼','Hoodie Whale']]
])
function displayName(id,value){
  return skinMeta(id)?.builtin && legacyLabels.get(id)?.includes(value)?chatTitle(id):value
}

const roleKey = skin => 'dsh-desk-pet.role.'+skin
function preset(skin,t) {
  if (isAICompanion(skinMeta(skin))) {
    const role=standingRoles[skin]
    const zh=services.language()==='zh'
    const englishName={'ai-deepseek':'DeepSeek','ai-qwen':'Qwen','ai-doubao':'Doubao','ai-glm':'GLM'}[skin] || role.label
    return {name:zh?role.name:englishName,
      address:zh?role.address:role.enAddress,prompt:role.prompt}
  }
  const defaults = new Map([['deepseek','whale'],['whale','whale'],['whale-hoodie','hoodie'],['slime','slime'],['sakiko','sakiko']])
  const profile = skinMeta(skin)?.motion?.personality || 'playful'
  const known = defaults.get(skin)
  // Imported artwork never supplies executable instructions to the model.
  const name = skin==='sakiko' ? (services.language()==='zh'?'丰川祥子':'Sakiko') :
    known ? chatTitle(skin) : t('role.generic')
  return {name,address:'',prompt:t('role.'+(known || profile))}
}

export function readRole(skin,t) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(roleKey(skin)))
    if (saved && ['name','address','prompt'].every(k=>typeof saved[k]==='string')) return {...saved,name:displayName(skin,saved.name)}
  } catch { /* No local customization. */ }
  return preset(skin,t)
}

async function syncRole(skin,chat,role,open) {
  try {
    const response = await hostRequest(routeBase()+'/pet-role',{
      method:'POST',headers:{'content-type':'application/json','x-dsh-desk-pet':'role'},
      body:JSON.stringify({skin,open,sessionId:chat.id,workspaceId:chat.workspaceId,
        role:{name:role.name,address:role.address,prompt:role.prompt}})
    })
    const result=response.ok && await response.json()
    if (result?.ok) return result
  } catch(error) { if(error.message==='chat.timeout')throw error }
  throw Error('role.error')
}

function markSync(skin,id,failed) {
  const links=readLinks()
  const chat=links.get(skin)
  if (chat?.id!==id || (!!chat.needsSync===failed && !chat.keepHost)) return
  const updated={...chat}
  delete updated.keepHost
  if (failed) updated.needsSync=true
  else delete updated.needsSync
  links.set(skin,updated)
  save(links)
}

async function syncLinked(skin,chat,role,open=false) {
  try {
    const result=await syncRole(skin,chat,role,open)
    markSync(skin,chat.id,false)
    return result
  } catch (error) {
    markSync(skin,chat.id,true)
    throw error
  }
}

async function modelPreference(skin,op,choice) {
  const response=await hostRequest(routeBase()+'/pet-models',{
    method:'POST',headers:{'content-type':'application/json','x-dsh-desk-pet':'models'},
    body:JSON.stringify({op,skin,choice,sessionId:readLinks().get(skin)?.id})
  })
  if(!response.ok)throw Error(skin)
  return response.json()
}

export async function checkCompanion(id){
  const link=readLinks().get(id)
  const row=services.sessions?.list?.getSnapshot?.()?.byId?.[link?.id]
  const {selected,current,linked}=await modelPreference(id,'status')
  const model=current || selected
  return {
    chat:!link?.id?'chat.none':!linked || row?.archived || row?.deleted?'hub.unlinked':
      row?.unavailable?'chat.retry':link.needsSync?'chat.pending':'chat.ready',
    model:model && [model.provider,model.model,model.reasoningEffort].filter(Boolean).join(' / '),
    mismatch:!!selected && linked && (selected.model!==current?.model || selected.provider!==current?.provider ||
      selected.reasoningEffort && selected.reasoningEffort!==current?.reasoningEffort)
  }
}

export function exportPrivate(list) {
  return serialized(async()=>{
    const entries=[]
    for(const {id} of list){
      const role=JSON.parse(window.localStorage.getItem(roleKey(id))||'null')
      const {selected}=await modelPreference(id,'status')
      if(role || selected)entries.push({id,role:role && {name:displayName(id,role.name),address:role.address,prompt:role.prompt},model:selected||null})
    }
    return entries
  })
}

export function importPrivate(entries) {
  return serialized(async()=>{
    const failed=[]
    for(const {id,role,model} of entries) {
      try {
        if(role) {
          const imported={...role,name:displayName(id,role.name)}
          window.localStorage.setItem(roleKey(id),JSON.stringify(imported))
          drafts.delete(id)
          const chat=readLinks().get(id)
          if(chat?.id)await syncLinked(id,chat,imported)
        }
        if(model) {
          await modelPreference(id,'save',model)
          clearModelDraft(id)
        }
      } catch { failed.push(id) }
    }
    return failed
  })
}

function Persona({skin,t,manage,link}) {
  const [draft,setDraft]=React.useState(()=>drafts.get(skin) || readRole(skin,t))
  const [message,setStatus]=React.useState(()=>drafts.has(skin)?'role.dirty':'')
  const status=link?.needsSync && !['role.dirty','role.saveBusy','role.saveFailed'].includes(message)
    ? 'role.syncFailed' : message
  const invalid=!draft.name.trim()
  const [undo,setUndo]=React.useState(null)
  const [large,setLarge]=React.useState(false)
  const busy=status==='role.saveBusy'
  const author=skinMeta(skin)?.persona
  const approved=!!author && draft.approved===author
  const defaults=preset(skin,t)
  const source=approved && draft.prompt===author ? 'role.applied' :
    draft.prompt===defaults.prompt ? 'role.base' : 'role.custom'
  function edit(key,value) {
    const next={...draft,[key]:value}
    drafts.set(skin,next)
    setStatus('role.dirty')
    setDraft(next)
  }
  const field=key=>h('label',{className:'dp-line',key},
    h('span',null,t('role.'+key)),
    h('input',{'data-role-field':key,value:draft[key],disabled:busy,'aria-invalid':key==='name' && invalid,
      placeholder:key==='address'?t('role.auto'):undefined,onChange:e=>edit(key,e.target.value)}))

  async function saveRole(role,restore=false) {
    if (busy) return
    setStatus('role.saveBusy')
    try {
      const result=await serialized(async()=>{
        const previous=readRole(skin,t)
        try { window.localStorage.setItem(roleKey(skin),JSON.stringify(role)) }
        catch { return 'role.saveFailed' }
        if (drafts.get(skin)===draft) drafts.delete(skin)
        if (restore) setUndo(null)
        else if (JSON.stringify(previous)!==JSON.stringify(role)) setUndo(previous)
        setDraft(role)
        const links=readLinks()
        const chat=links.get(skin)
        if (!chat?.id) return 'role.local'
        const list=services.sessions?.list?.getSnapshot?.()
        if ((list?.phase && list.phase!=='ready') || !list?.byId?.[chat.id]) {
          markSync(skin,chat.id,true)
          return ''
        }
        await syncLinked(skin,chat,role)
        return 'role.saved'
      })
      setStatus(result)
    } catch { setStatus(readLinks().get(skin)?.needsSync ? '' : 'role.syncFailed') }
  }
  const changed=author && draft.approved && !approved
  const badge=invalid?'role.required':status==='role.dirty' || status==='role.saveFailed'?'role.dirty':
    status==='role.syncFailed'?'role.pending':''
  return h('details',{className:'dp-lines dp-persona',name:'dp-installed',onKeyDown:event=>{
    if (event.key==='Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing &&
        event.target?.hasAttribute('data-role-field')) {
      event.preventDefault()
      if (!busy && !invalid && !event.repeat) saveRole(draft)
    }
  }},
    h('summary',null,t('role.title'),badge && h('span',{className:'dp-version'},t(badge))),
    manage,
    h('p',{className:'dp-note'},t('role.hint')),
    author && h('details',{key:author,className:'dp-review'},
      h('summary',null,t(changed?'role.updated':'role.review')),
      h('p',{className:'dp-note'},t('role.reviewNote')),
      changed && h('details',null,h('summary',null,t('role.previous')),h('pre',{className:'dp-prompt',dir:'auto'},draft.approved)),
      h('pre',{className:'dp-prompt',dir:'auto'},author),
      h('button',{type:'button','data-action':'use-persona',disabled:busy || invalid,
        onClick:()=>saveRole({...draft,prompt:author,approved:author})},t('role.accept'))),
    field('name'),invalid && h('span',{className:'dp-note',role:'status'},t('role.required')),field('address'),
    h('div',{className:'dp-prompt-field'},
      h('div',{className:'dp-head'},t('role.prompt'),h('small',{className:'dp-note'},t(source))),
      h('textarea',{className:'dp-prompt','aria-label':t('role.prompt'),'data-role-field':'prompt',rows:large?16:5,disabled:busy,
        value:draft.prompt,onChange:e=>edit('prompt',e.target.value)}),
      h('div',{className:'dp-head'},
        h('small',{className:'dp-note'},t('role.count',{count:[...draft.prompt].length})),
        h('button',{type:'button','aria-expanded':large,onClick:()=>setLarge(!large)},t(large?'role.small':'role.large')))),
    h('div',{className:'dp-actions'},
      h('button',{type:'button','data-action':'save-role',disabled:busy || invalid,
        'aria-keyshortcuts':'Control+Enter Meta+Enter',title:t('role.shortcut'),onClick:()=>saveRole(draft)},t(status==='role.syncFailed'?'role.retry':'role.save')),
      h('button',{type:'button','data-action':'reset-role',disabled:busy,
        onClick:()=>saveRole(approved ? {...defaults,prompt:author,approved:author} : defaults)},t(approved?'role.restoreAuthor':'role.reset')),
      (undo || drafts.has(skin)) && h('button',{type:'button','data-action':'undo-role',disabled:busy,onClick:()=>{
        if (drafts.has(skin)) { drafts.delete(skin);setDraft(readRole(skin,t));setStatus('') }
        else return saveRole(undo,true)
      }},t(drafts.has(skin)?'role.discard':'role.undo'))),
    status && h('span',{className:'dp-note',role:'status'},t(status==='role.dirty'?'role.draftHint':status)))
}

// Use the same ownership checks, recovery and lock as the chat button.
export function openMomentChat(skin,origin,valid,prompt){
  return serialized(async()=>{
    if((!prompt && !services.momentDock) || pending.has(skin) || store.get().settings.skin!==skin ||
        store.get().speechScope!==origin || !valid())throw Error('chat.unavailable')
    const token={}
    pending.set(skin,token)
    try{
      const opened=await openChat(skin,token,origin,'resume',undefined,valid)
      const id=readLinks().get(skin)?.id
      if(!opened || !id || !valid() || boundPet(id)!==skin)throw Error('chat.failed')
      if(prompt){
        // Submit once to this exact binding. Never overwrite the composer or
        // replay a paid turn if the acknowledgement is lost.
        const sessions=services.sessions
        const result=await bounded(sessions.using(id,{source:'workspaceOperation'},ref=>{
          const session=ref?.binding?.session
          if(!valid() || sessions!==services.sessions || pending.get(skin)!==token ||
            store.get().settings.skin!==skin || boundPet(id)!==skin || !session?.prompt)throw Error('chat.unavailable')
          return session.prompt([{type:'text',text:prompt()}],'queue')
        }))
        if(!result?.ok)throw Error('chat.failed')
      }
      return id
    }finally{
      if(pending.get(skin)===token)pending.delete(skin)
    }
  })
}

async function openChat(skin, token, origin,mode,target,valid=()=>true) {
  const { sessions, workspace, projects } = services
  if (!sessions?.create || !sessions.using || !workspace?.openSession || !projects?.create) throw Error('chat.unavailable')
  const bound = () => pending.get(skin)===token && services.sessions===sessions &&
    services.workspace===workspace && services.projects===projects
  const active = () => valid() && bound() && store.get().speechScope===origin
  if (!active()) return false
  function snapshot() {
    const list = sessions.list?.getSnapshot?.()
    if (!list?.byId || (list.phase && list.phase!=='ready')) throw Error('chat.loading')
    return list.byId
  }
  snapshot()
  const {workspaceId,sessionIds,history} = await petProject(projects,skin)
  if (!active()) return false
  const rows = snapshot()
  const usable=id=>Object.hasOwn(rows,id) && rows[id] && !rows[id].archived && !rows[id].deleted && !rows[id].unavailable
  let links = readLinks()
  let chat = links.get(skin)
  const shared = id => [...links].some(([other,value])=>other!==skin && value.id===id)
  if (mode==='resume' && chat?.id && chat.workspaceId===workspaceId && !shared(chat.id) &&
      sessionIds.includes(chat.id) && rows[chat.id]?.unavailable &&
      !rows[chat.id].archived && !rows[chat.id].deleted) {
    await bounded(workspace.openSession(chat.id))
    return true
  }
  if (mode==='new' || chat?.detached) chat=null
  if (mode==='attach' || (mode==='resume' && !links.get(skin)?.detached &&
      (!chat || shared(chat.id)))) {
    const id=mode==='attach' ? target : history.find(id=>sessionIds.includes(id) && usable(id) && !shared(id))
    if (mode==='attach' && (!history.includes(id) || !sessionIds.includes(id) || shared(id))) throw Error('chat.missing')
    if (id) {
      if (!usable(id)) throw Error('chat.missing')
      let keepHost=true
      try { keepHost=!window.localStorage.getItem(roleKey(skin)) } catch {}
      chat={id,workspaceId,keepHost}
      links.set(skin,chat)
      save(links)
    }
  }
  if (!chat || chat.workspaceId!==workspaceId || !sessionIds.includes(chat.id) ||
      shared(chat.id) || !usable(chat.id)) {
    const existing = new Set([...Object.keys(rows),...sessionIds])
    if (store.get().sessionId) existing.add(store.get().sessionId)
    if (chat?.id) existing.add(chat.id)
    const id = await bounded(sessions.create({workspaceId}))
    if (!bound()) return false
    links = readLinks()
    if (typeof id!=='string' || !id || existing.has(id) || shared(id) ||
        id===store.get().sessionId) throw Error('chat.failed')
    // Persist before naming so a failed rename cannot create a second chat.
    chat = {id,workspaceId,needsTitle:true}
    links.set(skin,chat)
    save(links)
  }
  const previousTitle=rows[chat.id]?.title || rows[chat.id]?.displayTitle
  if(!chat.needsTitle && previousTitle && displayName(skin,previousTitle)!==previousTitle){
    // An optional cosmetic migration should never prevent resuming the chat.
    try{
      await bounded(sessions.using(chat.id,{source:'workspaceOperation'},
        ref=>ref.binding.session.rename(chatTitle(skin))))
    }catch{}
  }
  if (chat.needsTitle) {
    try {
      const title = chatTitle(skin)
      const result = await bounded(sessions.using(chat.id,{source:'workspaceOperation'},
        ref=>ref.binding.session.rename(title)))
      if (!result?.ok) throw Error()
    } catch(error) { throw error.message==='chat.timeout'?error:Error('chat.title') }
    if (!bound()) return false
    const current = readLinks()
    if (current.get(skin)?.id!==chat.id) return false
    current.set(skin,{id:chat.id,workspaceId})
    save(current)
  }
  if (!active()) return false
  const sync=!chat.keepHost && await syncLinked(skin,chat,readRole(skin,services.t),true)
  if (!active()) return false
  await bounded(workspace.openSession(chat.id))
  if(sync?.modelUnavailable) throw Error('chat.modelUnavailable')
  return true
}

export function PetChat({skin,t,close,resetVersion=0}) {
  const snapshot = useSnapshot(['sessionId','speechScope','settings','desktopId'])
  const [busy,setBusy] = React.useState(false)
  const [error,setError] = React.useState('')
  const [history,setHistory] = React.useState(null)
  const [choice,setChoice] = React.useState('')
  const links = readLinks()
  const link = links.get(skin)
  const other = snapshot.sessionId && [...links].some(([owner,chat])=>owner!==skin && chat.id===snapshot.sessionId)
  const row=link?.id && services.sessions?.list?.getSnapshot?.()?.byId?.[link.id]
  const here = !other && row && !row.archived && !row.deleted && !row.unavailable && link.id===snapshot.sessionId && !link.needsTitle

  async function enter(mode='resume',target) {
    if (pending.has(skin) || store.get().settings.skin!==skin) return
    const token = {}
    pending.set(skin,token)
    setBusy(true)
    setError('')
    try {
      await serialized(async()=>{
        if (pending.get(skin)!==token || store.get().settings.skin!==skin) return
        if (mode==='detach') {
          const current=readLinks()
          current.set(skin,{id:'',workspaceId:'',detached:true})
          save(current)
          setHistory(null)
          return
        }
        if (mode==='list') {
          const project=await petProject(services.projects,skin)
          const list=services.sessions?.list?.getSnapshot?.()
          const rows=list?.byId
          const options=project.history.filter(id=>project.sessionIds.includes(id) && rows?.[id] && !rows[id].archived && !rows[id].deleted)
          if (!rows || (list.phase && list.phase!=='ready') || options.some(id=>!rows[id])) throw Error('chat.loading')
          const titles=options.map(id=>displayName(skin,rows[id].title || rows[id].displayTitle || id))
          setChoice(options[0] || '')
          setHistory(options.map((id,i)=>({
            id,title:titles.indexOf(titles[i])===titles.lastIndexOf(titles[i]) ? titles[i] : titles[i]+' · '+id.slice(-8)
          })))
          return
        }
        if (await openChat(skin,token,snapshot.speechScope,mode,target)) {
          setHistory(null)
          close?.()
        }
      })
    } catch (err) {
      setError(['chat.timeout','chat.modelUnavailable','chat.host','chat.directory','chat.registry','chat.denied','chat.unavailable','chat.loading','chat.project','chat.title','chat.missing','role.error'].includes(err?.message) ? err.message : 'chat.failed')
    } finally {
      if (pending.get(skin)===token) pending.delete(skin)
      setBusy(false)
    }
  }
  const btn=(mode,label,disabled=false)=>h('button',{type:'button',disabled:busy || disabled,
    'data-action':'chat-'+mode,onClick:()=>enter(mode,choice)},t('chat.'+label))
  const manage=!close && h('details',{className:'dp-review'},
    h('summary',null,t('chat.manage')),
    h('p',{className:'dp-note'},t('chat.manageHint')),
    h('div',{className:'dp-actions'},btn('new','new'),btn('list','list'),link?.id && btn('detach','detach')),
    history && (history.length ? h('div',{className:'dp-actions'},
      h('select',{'aria-label':t('chat.list'),value:choice,onChange:e=>setChoice(e.target.value)},
        history.map(({id,title})=>h('option',{key:id,value:id},title))),
      btn('attach','attach',!choice)) : h('span',{className:'dp-note'},t('chat.empty'))))
  const gone=!!(row?.archived || row?.deleted)
  const retry=link?.id && (!row || row.unavailable)
  const label=busy?'chat.opening':gone?'chat.recreate':retry?'chat.tryAgain':here?'chat.here':link?.id?'chat.resume':link?.detached?'chat.create':'chat.open'
  const hint=gone || retry?'chat.recoverHint':other ? 'chat.other' : volatileLinks ? 'chat.temporary' : link?.needsSync ? 'chat.pending' :
    link?.keepHost ? 'chat.restored' : here ? 'chat.activeHint' : link?.id ? 'chat.resumeHint' : 'chat.hint'
  const title=displayName(skin,row?.title || row?.displayTitle)
  const description=hint==='chat.resumeHint' && title ? t('chat.readyHint',{name:title}) : t(hint)
  const state=gone?'chat.gone':retry?'chat.retry':here?'chat.viewing':link?.id?'chat.ready':'chat.none'
  return h('div',{className:'dp-chat-area'},
    h('div', {className:'dp-chat'},
      h('button',{type:'button','data-action':'pet-chat',disabled:busy,'aria-current':!!here,onClick:()=>enter(),title:description},t(label)),
      row?.unavailable && !row.archived && !row.deleted && h('button',{type:'button',disabled:busy,'data-action':'chat-replace',onClick:()=>enter('new')},t('chat.newInstead')),
      (!close || error || other || volatileLinks || link?.needsSync || retry || gone) && h('div',{className:'dp-chat-copy',role:'status'},
        !close && h('span',{'data-action':'chat-status'},t(state),link?.id && !retry && !gone && ' · '+t(drafts.has(skin)?'role.dirty':link.needsSync||link.needsTitle?'chat.pending':link.keepHost?'chat.restored':'hub.roleOk')),
        h('span',{className:'dp-note'},error?t(error):description))),
    here && !snapshot.desktopId && h(ModeButton,{action:'stage-open',settings:snapshot.settings,skin,t,name:companionName(skin),onClick:()=>{
      if(store.get().settings.skin!==skin||companionSession(skin)!==snapshot.sessionId||store.get().sessionId!==snapshot.sessionId)return
      store.put({stage:{skin,id:snapshot.sessionId}})
      close?.()
    }}),
    !close && h(Persona,{key:'role-'+skin+'-'+resetVersion,skin,t,manage,link}),
    !close && h(PetModels,{key:JSON.stringify([skin,link?.id,resetVersion]),skin,t,sessionId:link?.id,serialized}))
}
