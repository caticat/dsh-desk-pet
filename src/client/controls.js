import { validNewSkinId } from '../../skin-pack.js'
import { notificationAccess } from './notifications.js'
import { activityPose } from './policy.js'
import {photoSettings} from './photo-settings.js'
import { Moment,chatPhotoPrompt } from './moment.js'
import { openMomentChat, PetChat, checkCompanion, exportPrivate, importPrivate } from './pet-chat.js'
import {inspectMotion} from './sequence.js'
import {personality} from './personality.js'
import { poseKeys } from '../../actions.js'
import { React,h,services } from './runtime.js'
import {saveVoicePatch} from './voice-links.js'
import { store,writeSettings,readSettings,clampSize,SIZE_MIN,SIZE_MAX,useSnapshot } from './state.js'
import { appearance, profileList, variants, useSkins,skinMeta,manageSkin,importSkin,loadSkins } from './skins.js'

const button=(title,onClick,props={})=>h('button',{type:'button',onClick,...props},title)

export function Manager({skin,t,busy,run,catalog=[]}) {
  const [id,setId]=React.useState('')
  const [confirm,setConfirm]=React.useState('')
  const [file,setFile]=React.useState(null)
  if (skin.kind==='slime') return null
  const conflict = !!id && (!!skinMeta(id) || catalog.some(item=>item.id===id))
  const problem = conflict ? 'v.idTaken' : id && !validNewSkinId(id) ? 'v.idFormat' : ''
  const canCopy = !skin.needsRepair && !!id && !problem
  function accept() {
    const task=confirm==='replace'?importSkin([file],'zip',skin.id):manageSkin(confirm,skin.id,id)
    run(task,'v.done')
    setConfirm('')
    setFile(null)
  }
  return h('details',{name:'dp-installed'},h('summary',null,t('v.manage')),
    h('p',{className:'dp-note'},t('v.manageHint')),
    h('div',{className:'dp-actions dp-community'},
      h('input',{type:'text',maxLength:48,'data-action':'copy-id','aria-invalid':!!problem,placeholder:t('v.copyId'),'aria-label':t('v.copyId'),value:id,
        onChange:e=>{setId(e.target.value.trim());setConfirm('')}}),
      button(t('v.copy'),()=>setConfirm('copy'),{'data-action':'copy-companion',disabled:busy||!canCopy}),
      skin.backupVersion && button(t('v.rollback')+' · '+skin.backupVersion,()=>setConfirm('rollback'),{disabled:busy}),
      !skin.builtin && !skin.fromStore && h('span',null,
        h('input',{type:'file',hidden:true,accept:'.zip',disabled:busy,onChange:e=>{
          const f=e.target.files[0]
          if(f){setFile(f);setConfirm('replace')}
          e.target.value=''
        }}),button(t('v.replace'),e=>e.currentTarget.previousElementSibling.click(),{disabled:busy}))),
    problem && h('span',{className:'dp-note dp-invalid',role:'status'},t(problem)),
    confirm && (confirm!=='copy'||canCopy) && h('div',{className:'dp-actions'},t('v.'+confirm)+' · '+skin.id+' → '+
      (confirm==='replace'?file.name:confirm==='copy'?id:skin.backupVersion),
      button(t('v.confirm'),accept,{disabled:busy}),button(t('skin.cancel'),()=>setConfirm(''))))
}

// Single-companion files never carry global settings, links or other roles.
const fields=['modeLabels','voices','appearances','personalities','poseOverrides','movement','defaultActions','effectOverrides','lines']
const sections=[
  ['stage.voice',['voices']],
  ['mode.title',['modeLabels']],
  ['rig.look',['appearances']],
  ['profile.title',['personalities']],
  ['hub.drawing',['poseOverrides']],
  ['hub.posture',['movement']],
  ['bind.useDefault',['defaultActions']],
  ['fx.title',['effectOverrides']],
  ['lines.title',['lines']]
]
export function companionPatch(settings,id,base={},selected=fields){
  const belongs=key=>key===id||key.startsWith(id+':')
  const out={}
  for(const field of selected){
    const keep=Object.entries(base[field]||{}).filter(([key])=>!belongs(key))
    const take=Object.entries(settings[field]||{}).filter(([key,value])=>belongs(key) && (field!=='defaultActions'||value===true))
    out[field]=Object.fromEntries([...keep,...take])
  }
  return out
}

// A missing category in a partial backup must never reset that category.
export function backupSections(raw,normalized,current,id){
  const before=companionPatch(current,id)
  const after=companionPatch(normalized,id)
  const canonical=value=>JSON.stringify(value,(_,v)=>v && typeof v==='object' && !Array.isArray(v)?
    Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v)
  return sections.flatMap(([title,keys])=>{
    const changed=keys.filter(key=>{
      if(!Object.hasOwn(raw,key))return false
      const map=raw[key]
      if(!map || typeof map!=='object' || Array.isArray(map))throw Error('backup')
      const items=Object.keys(map).filter(k=>k===id||k.startsWith(id+':'))
      if(key==='defaultActions' && map[id]===false)return !!before[key][id]
      if(!items.length && Object.keys(map).length)return false
      if(items.length!==Object.keys(after[key]).length || items.some(k=>canonical(map[k])!==canonical(after[key][k])))throw Error('backup')
      return canonical(before[key])!==canonical(after[key])
    })
    if(!changed.length)return []
    const hasValues=changed.some(key=>Object.keys(after[key]).length)
    return [{title,changed,hasValues}]
  })
}

export function Maintenance({t,skinText,openInstalled}) {
  const snap=useSnapshot(), skins=useSkins()
  const readVersion=React.useRef(0)
  const [choices,setChoices]=React.useState([])
  const [restore,setRestore]=React.useState(null)
  const [msg,setMsg]=React.useState('')
  const skin=skinMeta(snap.settings.skin)
  const [health,setHealth]=React.useState(null)
  const report=health?.id===snap.settings.skin?health:null
  async function inspect(){
    const id=snap.settings.skin
    setHealth({id,chat:'model.loading'})
    try{setHealth({id,...await checkCompanion(id)})}
    catch{setHealth({id,chat:'model.failed'})}
  }
  const [privateData,setPrivate]=React.useState([])
  const [include,setInclude]=React.useState(false)
  const [working,setWorking]=React.useState(false)
  async function save(full=false,single=false) {
    setWorking(true)
    setMsg('')
    try {
      const id=snap.settings.skin
      const personal=full ? await exportPrivate(single?[{id}]:skins.list) : undefined
      const settings=single?{skin:id,...companionPatch(snap.settings,id)}:snap.settings
      const a=document.createElement('a')
      const blob=new Blob([JSON.stringify({plugin:'dsh-desk-pet',schema:2,settings,personal,scope:single?'companion':undefined},null,2)],{type:'application/json'})
      if(blob.size>32*1048576)throw Error()
      a.href=URL.createObjectURL(blob)
      a.download=single?id+'-private.json':full?'companion-private.json':'desk-pet-settings.json'
      a.click()
      window.setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    } catch { setMsg('hub.backupFailed') } finally { setWorking(false) }
  }
  function applyBackup(){
    const selected=restore.single?restore.sections.filter(s=>choices.includes(s.title)).flatMap(s=>s.changed):null
    if(selected && !selected.length && !include)return
    const finish=async failed=>{
      setWorking(true)
      const patch=voices=>restore.single?companionPatch(restore,restore.skin,{...store.get().settings,voices},selected):{...restore,skin:target,companionStats:store.get().settings.companionStats}
      let ok
      try{
        const current=store.get().settings.voices
        const next=patch(current)
        if(!next.voices || JSON.stringify(current)===JSON.stringify(next.voices)){
          delete next.voices
          ok=writeSettings(next)
        }else ok=await saveVoicePatch(patch)
      }catch{setMsg('hub.backupFailed');setWorking(false);return}
      setRestore(null)
      setMsg(failed.length?{failed}:ok?'v.done':'')
      setWorking(false)
    }
    if(!include)return finish([])
    setWorking(true)
    return importPrivate(privateData).then(finish,()=>{setWorking(false);setMsg('hub.backupFailed')})
  }
  async function load(e) {
    const request=++readVersion.current
    const file=e.target.files[0]
    e.target.value=''
    setRestore(null)
    setInclude(false)
    setPrivate([])
    setMsg('')
    if (!file) return
    try {
      if (file.size>32*1048576) throw Error()
      const data=JSON.parse(await file.text())
      const single=data.scope==='companion'
      if(data.scope!==undefined&&!single)throw Error()
      if(data.plugin!=='dsh-desk-pet'||![1,2].includes(data.schema)||typeof data.settings?.skin!=='string'||
        !/^[a-z0-9][a-z0-9_-]{0,47}$/.test(data.settings.skin)||!single&&!Number.isFinite(data.settings.size))throw Error()
      const settings=readSettings(JSON.stringify(data.settings))
      if(single){
        settings.single=true
        settings.sections=backupSections(data.settings,settings,store.get().settings,settings.skin)
        if(request===readVersion.current)setChoices(settings.sections.filter(s=>s.hasValues).map(s=>s.title))
      }
      const rows=data.personal??[]
      if(!Array.isArray(rows) || new Set(rows.map(row=>row.id)).size!==rows.length)throw Error()
      const entries=rows.map(({id,role,model})=>{
        if(single && id!==settings.skin || typeof id!=='string'||!/^[a-z0-9][a-z0-9_-]{0,47}$/.test(id))throw Error()
        if(role && (!['name','address','prompt'].every(key=>typeof role[key]==='string')||!role.name.trim()))throw Error()
        if(model && (!['provider','model'].every(key=>typeof model[key]==='string') || model.reasoningEffort!=null && typeof model.reasoningEffort!=='string'))throw Error()
        return {id,role:role && {name:role.name,address:role.address,prompt:role.prompt},model:model && {provider:model.provider,model:model.model,reasoningEffort:model.reasoningEffort}}
      })
      if(request===readVersion.current){setPrivate(entries);setRestore(settings)}
    } catch {if(request===readVersion.current)setMsg('v.badBackup')}
  }
  const missing=restore && !skinMeta(restore.skin)
  const target=missing?'whale':restore?.skin
  const audit=report && skin && inspectMotion(skin.motion||{},skin.poses||{},personality(skin).choices)
  const permission=notificationAccess()
  return h('div',{className:'dp-item'},
    h('p',{className:'dp-note'},t('v.private')),
    h('div',{className:'dp-actions'},button(t('v.backup'),()=>save(),{disabled:working}),
      button(t('hub.single')+' · '+(skinText(skin?.name)||snap.settings.skin),()=>save(true,true),{disabled:working||!skin||!!skins.busy,'data-action':'single-export'}),
      button(t('hub.private'),()=>save(true),{disabled:working||!skins.loaded||!!skins.error||!!skins.busy||skins.refreshing,'data-action':'private-export'}),
      h('input',{type:'file',hidden:true,accept:'.json',disabled:working,'data-action':'settings-file',onChange:load}),
      button(t('v.restore'),e=>e.currentTarget.previousElementSibling.click(),{disabled:working,'data-action':'choose-backup'})),
    h('span',{className:'dp-note'},t('hub.privateHint')),
    restore && h('div',{className:'dp-actions dp-restore'},
      missing && h('span',{role:'alert','data-action':'missing-backup-companion'},t(restore.single?'hub.installFirst':'prefs.backupMissing',{id:restore.skin})),
      h('div',{className:'dp-note'},restore.single?t('hub.singleReview')+' · '+restore.skin:t('prefs.backupPreview',{name:skinText(skinMeta(target)?.name)||target,size:restore.size})),
      restore.single && h('div',{className:'dp-selective','data-action':'restore-fields'},
        h('strong',null,skinText(skinMeta(restore.skin)?.name)||restore.skin),
        !restore.sections.length && h('p',{className:'dp-note'},t('hub.same')),
        restore.sections.map(({title,hasValues})=>h('label',{className:'dp-toggle',key:title},
          h('span',null,t(title),!hasValues && h('small',{className:'dp-note'},' · '+t('hub.toDefault'))),
          h('input',{type:'checkbox',role:'switch','data-restore-field':title,checked:choices.includes(title),disabled:working,
            onChange:e=>setChoices(e.target.checked?[...choices,title]:choices.filter(key=>key!==title))})))),
      privateData.length>0 && h('details',{style:{width:'100%'}},
        h('summary',null,t('hub.review')),
        privateData.map(({id,role,model})=>h('pre',{key:id,className:'dp-prompt'},[id,role?.name,role?.address,role?.prompt,model?.provider,model?.model,model?.reasoningEffort].filter(Boolean).join('\n'))),
        h('label',{className:'dp-toggle'},t('hub.trust'),h('input',{type:'checkbox',role:'switch',checked:include,disabled:working,'data-action':'include-private',onChange:e=>setInclude(e.target.checked)}))),
      button(t(include?'hub.apply':restore.single?'hub.restorePicked':'prefs.backupConfirm'),applyBackup,{disabled:working||!!(restore.single&&(missing||!include&&!choices.length)),'data-action':'restore-settings'}),
      button(t('skin.cancel'),()=>setRestore(null),{disabled:working})),
    msg && h('p',{role:'status'},msg.failed?t('hub.partial')+' '+msg.failed.join(', '):t(msg)),
    h('h4',null,t('v.diagnostics')),
    h('div',{className:'dp-note'},t('meta.title')+' '+__PLUGIN_VERSION__+' · '+t('prefs.diagnostic',{
      name:skinText(skin?.name)||snap.settings.skin,version:skin?.version||'—',
      count:skin?.kind==='slime'?'SVG':t('preview.coverage',{n:Object.keys(skin?.poses||{}).length,total:poseKeys.length}),
      state:t('pose.'+activityPose(snap.level||'calm',snap.activity||'idle',snap.running))
    })),
    h('div',{className:'dp-note'},t('skin.store')+' · '+ (skins.offline||skins.error?t('skin.cached'):t('prefs.catalogCount',{n:skins.catalog.length}))+' · '+
      t('notify.label')+' · '+(!snap.settings.notifyOnComplete?t('prefs.notifyOff'):snap.notifyError || t(snap.notifyOffline?'notify.offline':permission.label))),
    skin?.needsRepair && h('p',{className:'dp-warning'},t('skin.damaged')),
    report && skin && h('div',{className:'dp-note'},t('hub.assets')+' · '+(skin.needsRepair?t('skin.damaged'):skin.kind==='slime'?'SVG':Object.keys(skin.poses||{}).length+'/'+poseKeys.length)+' · '+t('hub.reactions')+' '+Object.values(skin.motion?.reactions||{}).flat().length+' · '+t('lines.title')+' '+Object.values(skin.speech||{}).reduce((sum,events)=>sum+Object.values(events).flat().length,0)),
    audit?.broken.length>0 && h('p',{className:'dp-warning'},t('maker.missingFrame')+' '+audit.broken.map(([key])=>t('pose.'+key)).join(' · ')),
    audit?.inactive.length>0 && h('p',{className:'dp-warning'},t('hub.inactiveIdle')+' '+audit.inactive.map(key=>t('pose.'+key)).join(' · ')),
    report && h('div',{className:'dp-note',role:'status'},t(report.chat),
      report.model && ' · '+report.model,report.mismatch && h('p',null,t('hub.mismatch'))),
    h('div',{className:'dp-actions'},
      button(t('hub.check'),inspect,{'data-action':'diagnose',disabled:report?.chat==='model.loading'}),
      (skins.offline||skins.error) && button(t('skin.refresh'),()=>loadSkins('?refresh=1'),{disabled:skins.refreshing||!!skins.busy}),
      (report || skin?.needsRepair) && button(t('hub.manage'),openInstalled)))
}

export function useVisibility(snapshot) {
  const [inactive,setInactive]=React.useState(!!document.hidden || document.hasFocus?.()===false)
  const hide=snapshot.hide
  React.useEffect(()=>{
    if(!snapshot.pauseUntil)return
    const timer=window.setTimeout(()=>store.put({pauseUntil:null}),Math.max(0,snapshot.pauseUntil-Date.now()))
    return ()=>window.clearTimeout(timer)
  },[snapshot.pauseUntil])
  React.useEffect(()=>{
    const change=e=>setInactive(e.type==='blur'||document.hidden || (e.type!=='focus' && document.hasFocus?.()===false))
    document.addEventListener('visibilitychange',change)
    window.addEventListener('focus',change)
    window.addEventListener('blur',change)
    return ()=>{
      document.removeEventListener('visibilitychange',change)
      window.removeEventListener('focus',change)
      window.removeEventListener('blur',change)
    }
  },[])
  React.useEffect(()=>{
    if (!hide) return
    if (hide.until) {
      const timer=window.setTimeout(()=>store.put({hide:null}),Math.max(0,hide.until-Date.now()))
      return ()=>window.clearTimeout(timer)
    }
    if (snapshot.sessionId!==hide.session) store.put({hide:null})
  },[hide,snapshot.sessionId])
  return inactive || !!hide
}

export function Quick({point,close}) {
  const t=services.t
  const {settings,sessionId,pauseUntil}=useSnapshot()
  const {list}=useSkins()
  const [panel,setPanel]=React.useState(false)
  const profile=skinMeta(settings.skin)
  const art=appearance(profile,settings)
  const showingPhoto=panel?.photoFor===settings.skin
  const request=React.useRef(null)
  const [asking,setAsking]=React.useState(false)
  const mode=photoSettings(settings.skin).mode
  React.useEffect(()=>()=>{request.current=null},[])
  async function askPhoto(){
    if(request.current)return
    const id=settings.skin
    if(mode!=='auto'){setPanel({photoFor:id});return}
    const ticket={}
    request.current=ticket
    setAsking(true)
    const valid=()=>request.current===ticket && store.get().settings.skin===id
    try{
      await openMomentChat(id,store.get().speechScope,valid,()=>chatPhotoPrompt(id,t))
      if(valid())close()
    }catch{
      if(valid())setPanel({photoFor:id,fallback:true})
    }finally{
      if(request.current===ticket){request.current=null;setAsking(false)}
    }
  }
  React.useEffect(()=>{
    if(panel?.photoFor && !showingPhoto)setPanel(false)
  },[panel,showingPhoto])
  const ref=React.useRef(null)
  React.useEffect(()=>{
    function dismiss(e){
      if(e.type==='pointerdown'){if(!ref.current?.contains(e.target))close();return}
      if(e.key!=='Escape' || e.isComposing || e.defaultPrevented)return
      if(panel)setPanel(false)
      else close()
    }
    window.addEventListener('pointerdown',dismiss,true)
    window.addEventListener('keydown',dismiss)
    return ()=>{window.removeEventListener('pointerdown',dismiss,true);window.removeEventListener('keydown',dismiss)}
  },[panel,close])
  React.useEffect(()=>{if(ref.current)ref.current.scrollTop=0},[panel])
  const width=Math.min(showingPhoto?380:panel?570:235,window.innerWidth-20)
  const top=Math.max(8,Math.min(point.y,window.innerHeight-(panel?650:405)))
  function hide(minutes){store.put({hide:minutes?{until:Date.now()+60000*minutes}:{session:sessionId}});close()}
  return h('div',{ref,role:'dialog','aria-label':t('skin.preferences'),className:'dpet-settings',style:{
    position:'fixed',pointerEvents:'auto',top,
    left:Math.max(8,Math.min(point.x,window.innerWidth-width-10)),width,maxHeight:'calc(100vh - '+(top+8)+'px)',overflow:'auto',
    borderRadius:14,boxShadow:'0 8px 32px #0003',padding:14,gap:9,background:'var(--dsw-alias-bg-layer-1,Canvas)',
    color:'var(--dsw-alias-label-primary,CanvasText)',fontSize:13}},
    h('div',{className:'dp-head'},panel?button('‹ '+t('ui.back'),()=>setPanel(false),{'data-action':'quick-back'}):h('strong',null,t('skin.label')),button('×',close,{'aria-label':t('v.close')})),
    showingPhoto ? h(Moment,{key:settings.skin,id:settings.skin,t,fallback:panel.fallback}) : panel===true ? h(services.Panel) : h('div',{className:'dp-detail'},
      h('select',{value:settings.skin,'aria-label':t('skin.label'),onChange:e=>writeSettings({skin:e.target.value})},
        profileList(list||[]).map(item=>h('option',{key:item.id,value:item.id},item.builtin && variants.includes(item.id)?'DeepSeek':typeof item.name?.[services.language()]==='string'?item.name[services.language()]:item.id))),
      profile?.builtin && variants.includes(profile.id) && h('label',{className:'dp-head'},t('rig.look'),
        h('select',{'data-action':'quick-appearance',value:art.id,onChange:e=>writeSettings({appearances:{...settings.appearances,[profile.id]:e.target.value}})},
          variants.filter(id=>list?.some(s=>s.builtin && s.id===id)).map(id=>h('option',{key:id,value:id},t('rig.'+id))))),
      h(PetChat,{key:settings.skin,skin:settings.skin,t,close}),
      button(asking?t('photo.sending'):t(mode==='local'?'photo.ask':'photo.paidAsk'),
        askPhoto,{'data-action':'moment',disabled:asking,title:t(mode==='auto'?'photo.chatHint':mode==='custom'?'photo.cost':'photo.local')}),
      h('div',{className:'dp-head'},button('−',()=>writeSettings({size:clampSize(settings.size-8)}),{'aria-label':t('ui.smaller'),disabled:settings.size<=SIZE_MIN}),settings.size+' px',
        button('+',()=>writeSettings({size:clampSize(settings.size+8)}),{'aria-label':t('ui.larger'),disabled:settings.size>=SIZE_MAX})),
      settings.basicMode || settings.focusMode ?
        button(settings.basicMode?t('ui.leaveBasic'):t('focusMode.label')+' · '+t('v.resume'),()=>{if(!settings.basicMode)store.put({pauseUntil:null});writeSettings(settings.basicMode?{basicMode:false}:{focusMode:false})}) :
        button(t(pauseUntil?'hub.resume':'hub.pause'),()=>store.put({pauseUntil:pauseUntil?null:Date.now()+600000,speechTest:null}),{'data-action':'pause-ten'}),
      button(t('v.hide10'),()=>hide(10)),button(t('v.hide30'),()=>hide(30)),
      sessionId && button(t('v.session'),()=>hide(0)),
      button(t('v.openPanel'),()=>setPanel(true),{'data-action':'quick-settings'})))
}
