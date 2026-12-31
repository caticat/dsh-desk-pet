import {ReactionEditor} from './reactions.js'
import { framesFrom, fromInstalled } from './frames.js'
import { WorkingFx,WhaleArt } from './artwork.js'
import { idleDefaults,idleDuration } from './personality.js'
import {bundledNames,idleActivities} from '../../actions.js'
import { Timeline,timing,inspectMotion } from './sequence.js'
import { draftStore } from './draft.js'
import { LineEditor } from './line-editor.js'
import { Submission } from './community.js'
import { React, h, services } from './runtime.js'
import { poseKeys, actions, normalizeSpeech, petEffects } from '../../actions.js'
import { validNewSkinId, makeSkinPack } from '../../skin-pack.js'

function storageAvailable() {
  try { return !!window.indexedDB } catch { return false }
}

function bounds(img) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d')
  if(!ctx)return null
  ctx.drawImage(img,0,0,128,128)
  const bytes=ctx.getImageData(0,0,128,128).data
  let left=128,top=128,right=-1,bottom=-1
  for(let i=0;i<16384;i++) if(bytes[4*i+3]>=32) {
    const x=i%128,y=i>>7
    left=Math.min(x,left);right=Math.max(x,right)
    top=Math.min(y,top);bottom=Math.max(y,bottom)
  }
  return {height:bottom-top+1,center:(left+right)/2,bottom,edge:left===0||right===127||top===0||bottom===127}
}

const slots=['current','2','3','4','5']
// Keep only unsaved work in this window, including failed writes after unmount.
const unsaved=new Map()
function DraftThumb({file}){
  const [src,setSrc]=React.useState('')
  React.useEffect(()=>{
    if(!file)return
    const url=URL.createObjectURL(file)
    setSrc(url)
    return ()=>URL.revokeObjectURL(url)
  },[file])
  return file && src ? h('img',{alt:'',src,width:44,height:44}):null
}

export function SkinMaker(props) {
  const [slot,setSlot]=React.useState(()=>{
    try{
      const value=window.localStorage.getItem('dsh-desk-pet.slot')
      return ['2','3','4','5'].includes(value)?value:'current'
    }catch{return 'current'}
  })
  const [reload,setReload]=React.useState(0)
  const changed=React.useRef(false)
  return h(Editor,{...props,key:slot+reload,slot,keepOpen:changed.current,switchSlot:next=>{
    changed.current=true
    try{window.localStorage.setItem('dsh-desk-pet.slot',next)}catch{}
    if(next===slot)setReload(n=>n+1)
    else setSlot(next)
  }})
}

function Editor({ t, creation, busy, install, catalog=[], installed=[],slot,switchSlot,keepOpen }) {
  const [expanded,setExpanded]=React.useState(!!keepOpen)
  const [advanced,setAdvanced]=React.useState(false)
  const [batch,setBatch]=React.useState(null)
  const [draggingImage,setDraggingImage]=React.useState(false)
  const [source,setSource]=React.useState('')
  const [copying,setCopying]=React.useState(false)
  const [fps,setFps]=React.useState(8)
  const [effectEvent,setEffectEvent]=React.useState('celebrating')
  const available = storageAvailable()
  const [storage,setStorage] = React.useState('loading')
  const ready = storage !== 'loading'
  const maker=React.useRef(null)
  const requested=React.useRef(keepOpen?creation:null)
  React.useEffect(()=>{
    if(!ready || !creation || creation===requested.current || !maker.current)return
    requested.current=creation
    maker.current.open=true
    setAdvanced(creation.advanced)
    setBatch(null)
    maker.current.querySelector('summary')?.scrollIntoView({block:'nearest'})
  },[ready,creation])
  const baseline = React.useRef(null)
  const [savedAt,setSavedAt]=React.useState(0)
  const [retry,setRetry]=React.useState(0)
  const [discard,setDiscard]=React.useState('')
  const [directory,setDirectory]=React.useState({})
  const [destination,setDestination]=React.useState('')
  const [status,setStatus] = React.useState(available ? 'draft.loading' : 'draft.error')
  const [reset,setReset] = React.useState(false)
  const [draft,setDraft] = React.useState({})
  const [submission,setSubmission] = React.useState(null)
  const [meta, setMeta] = React.useState({ id: '', zh: '', en: '', personality: 'playful' })
  const [art, setArt] = React.useState({})
  const effect=meta.effects?.[effectEvent]||''
  const taken=[...catalog,...installed].some(item=>item.id===meta.id.trim().toLowerCase()) ||
    Object.hasOwn(bundledNames,meta.id.trim().toLowerCase()) ||
    /^(slime|previews|catalog-previews)$/i.test(meta.id.trim())
  const invalidId = !!meta.id && !validNewSkinId(meta.id)
  const [error, setError] = React.useState('')
  const [working, setWorking] = React.useState(false)
  const [repairUndo,setRepairUndo]=React.useState(null)
  React.useEffect(()=>setRepairUndo(null),[art])
  function cancelConfirm(){
    setReset(false)
    setDiscard('')
    setCopying(false)
  }
  React.useEffect(()=>{setSubmission(null);cancelConfirm()},[art,meta,draft])
  const urls = React.useRef(new Set())
  React.useEffect(()=>{
    if(!expanded || !available || storage==='loading')return
    let active=true
    Promise.all(slots.filter(key=>key!==slot).map(async key=>{
      const saved=unsaved.get(key)||await draftStore(undefined,key)
      const label=saved?.meta?.label || saved?.meta?.zh || saved?.meta?.en || saved?.meta?.id
      const cover=saved?.art?.['idle-calm']
      return [key,saved?{label,savedAt:saved.savedAt,file:cover?.still||cover?.file}:null]
    })).then(entries=>{if(active)setDirectory(Object.fromEntries(entries))}).catch(()=>{})
    return ()=>{active=false}
  },[expanded,available,storage,slot])
  React.useEffect(() => () => {
    for (const url of urls.current) URL.revokeObjectURL(url)
    urls.current.clear()
  }, [])
  React.useEffect(()=>{
    let alive=true
    function restore(saved,failed){
      if(!alive)return
      const recovery=unsaved.get(slot)
      const data=recovery||saved
      if(data){
        const restored=Object.fromEntries(Object.entries(data.art).map(([key,item])=>[key,view(item)]))
        baseline.current={meta:data.meta,draft:data.draft,art:restored}
        setSavedAt(saved?.savedAt||0)
        setAdvanced(data.advanced ?? (Object.keys(data.art).some(key=>key!=='idle-calm') || !!(data.meta.persona || data.meta.sequences || data.meta.reactions || data.meta.motion || !data.meta.id)))
        setMeta(data.meta)
        setDraft(data.draft)
        setArt(restored)
      } else baseline.current={meta,draft,art}
      alive=false
      setStatus(failed||recovery?'draft.error':saved?'draft.saved':'')
      setStorage(failed||recovery?'temporary':'ready')
    }
    if(!available){restore(null,true);return}
    const timeout=window.setTimeout(()=>restore(null,true),8000)
    draftStore(undefined,slot).then(saved=>{
      window.clearTimeout(timeout)
      restore(saved,false)
    }).catch(()=>{window.clearTimeout(timeout);restore(null,true)})
    return ()=>{alive=false;window.clearTimeout(timeout)}
  },[])
  function snapshot(){
    const items=Object.fromEntries(Object.entries(art).map(([key,item])=>[key,{...item,url:undefined}]))
    return {advanced,meta,draft,art:items,savedAt:Date.now()}
  }
  async function duplicate(){
    setWorking(true)
    try{
      if(unsaved.has(destination))throw Error('hub.occupied')
      await draftStore(snapshot(),destination,true)
      setError('')
      switchSlot(destination)
    }catch(e){setError(e.message==='hub.occupied'?'hub.occupied':'draft.error')}
    finally{setWorking(false)}
  }
  const empty = !Object.keys(art).length && !meta.label && !meta.id && !meta.en && !meta.zh &&
      !Object.keys(draft).length && !meta.persona && !meta.bindings && !meta.sequences && !meta.effects && !meta.reactions && !meta.pastimes && meta.personality==='playful'
  React.useEffect(()=>{
    // Only a successful read followed by an edit may replace the existing draft.
    if (storage === 'loading') return
    const initial = baseline.current
    if (initial && initial.meta === meta && initial.art === art && initial.draft === draft) return
    baseline.current = null
    const data=snapshot()
    if(empty)unsaved.delete(slot)
    else unsaved.set(slot,data)
    if(storage!=='ready')return
    let active = true
    setStatus('draft.saving')
    draftStore(empty ? null : data,slot).then(()=>{
      if(unsaved.get(slot)===data)unsaved.delete(slot)
      if (active) {setSavedAt(empty?0:data.savedAt);setStatus(empty ? '' : 'draft.saved')}
    }).catch(()=>{if(active)setStatus('draft.error')})
    return ()=>{active=false}
  },[storage,art,meta,draft,retry])
  function clearDraft() {
    for (const url of urls.current) URL.revokeObjectURL(url)
    urls.current.clear()
    setMeta({id:'',zh:'',en:'',personality:'playful'})
    setDraft({})
    setArt({})
    setBatch(null)
    setReset(false)
    setError('')
  }
  const base = art['idle-calm']?.box
  const warnings = Object.entries(art).filter(([,item])=>{
    const b=item.box
    return b && (b.shift || b.edge || b.height<=0 || base && (Math.abs(b.center-base.center)>13 ||
      Math.abs(b.bottom-base.bottom)>13 || Math.abs(b.height-base.height)>base.height*.2))
  })
  const locked = busy || working || !ready
  const {allSequences,broken,inactive}=inspectMotion(meta,art,idleDefaults(meta.personality))
  const incomplete=locked || !meta.id || invalidId || !art['idle-calm'] || !!batch || broken.length>0
  function replaced(prev,key){
    if(!prev.motion?.whaleCorners?.includes(key))return prev
    return {...prev,motion:{...prev.motion,whaleCorners:prev.motion.whaleCorners.filter(k=>k!==key)}}
  }
  function remove(key) {
    setBatch(null)
    const copy = { ...art }
    URL.revokeObjectURL(copy[key].url)
    urls.current.delete(copy[key].url)
    delete copy[key]
    setMeta(prev=>({...replaced(prev,key),preview:key==='idle-calm'?undefined:prev.preview}))
    if (Object.values(meta.bindings || {}).includes(key)) {
      const bindings = Object.fromEntries(Object.entries(meta.bindings).filter(([,target])=>target!==key))
      setMeta(prev=>({...prev,bindings}))
    }
    setArt(copy)
    setError('')
  }
  function repair(){
    const sequences={}
    for(const [event,seq] of Object.entries(meta.sequences||{})){
      sequences[event]=Object.fromEntries(Object.entries(seq).map(([phase,list])=>
        [phase,Array.isArray(list)?list.filter(k=>art[k]):list]))
    }
    const reactions={}
    for(const [key,items] of Object.entries(meta.reactions||{})){
      reactions[key]=items.map(item=>({...item,...Object.fromEntries(['start','loop','end'].map(phase=>
        [phase,(item[phase]||[]).filter(k=>art[k])]))})).filter(item=>item.loop.length)
    }
    const repaired={...meta,sequences,reactions}
    setRepairUndo({meta,repaired})
    setMeta(repaired)
    setError('')
  }
  function view(item){
    const url=URL.createObjectURL(item.still||item.file)
    urls.current.add(url)
    return {...item,url}
  }
  async function copyExisting(){
    const skin=installed.find(s=>s.id===source)
    if(!skin||locked)return
    setWorking(true)
    try{
      const data=await fromInstalled(skin,bounds)
      clearDraft()
      setAdvanced(true)
      setMeta(data.meta)
      setDraft(data.draft)
      setArt(Object.fromEntries(Object.entries(data.art).map(([key,item])=>[key,view(item)])))
      setCopying(false)
    }catch{setError('maker.error')}finally{setWorking(false)}
  }
  const nameKey=services.language?.()==='en'?'en':'zh'
  const otherKey=nameKey==='zh'?'en':'zh'
  const newId=()=> 'pet-'+Math.random().toString(36).slice(2,12)
  function review(files){
    if(locked || !files.length)return
    setError('')
    setBatch(null)
    if(files.reduce((sum,file)=>sum+file.size,0)>32*1048576)return setError('skin.limits')
    if(files.length>poseKeys.length)return setError('create.match')
    const rows=files.map(file=>{
      const stem=file.name.replace(/\.(png|webp|gif)$/i,'').toLowerCase()
      return {file,key:poseKeys.find(k=>stem===k || stem===t('pose.'+k).toLowerCase())}
    })
    if(rows.some(row=>!row.key)||new Set(rows.map(row=>row.key)).size!==rows.length)return setError('create.unmatched')
    setBatch(rows)
  }
  function drop(e){
    e.preventDefault()
    setDraggingImage(false)
    const files=Array.from(e.dataTransfer.files||[])
    if(locked || !files.length)return
    if(!advanced && files.length===1)return choose('idle-calm',files)
    setAdvanced(true)
    review(files)
  }
  async function applyBatch(){
    if(!batch || locked)return
    setWorking(true)
    try{
      const next={...art}
      let updated={...meta,bindings:{...meta.bindings}}
      for(const {file,key} of batch){
        const item=await framesFrom([file],bounds)
        if(item.clip)item.clip.fps=fps
        next[key]=item
        updated=replaced(updated,key)
        updated.bindings[key]=''
        if(key==='idle-calm')updated.preview=undefined
      }
      if(new Set(Object.values(next).map(item=>item.size)).size!==1)throw Error('maker.canvas')
      for(const {key} of batch){
        next[key]=view(next[key])
        if(art[key]){URL.revokeObjectURL(art[key].url);urls.current.delete(art[key].url)}
      }
      setArt(next)
      setMeta(updated)
      setBatch(null)
      setError('')
    }catch(e){setError(e.message==='skin.limits'?e.message:'maker.canvas')}
    finally{setWorking(false)}
  }
  async function choose(key, files) {
    if (!files.length || locked) return
    setBatch(null)
    setWorking(true)
    try {
      const item=await framesFrom(files,bounds)
      if(Object.entries(art).some(([id,old])=>id!==key && old.size!==item.size))throw Error('maker.canvas')
      if(item.clip)item.clip.fps=fps
      if (art[key]) {
        URL.revokeObjectURL(art[key].url)
        urls.current.delete(art[key].url)
      }
      setMeta(prev=>({...replaced(prev,key),preview:key==='idle-calm'?undefined:prev.preview,bindings:{...prev.bindings,[key]:''}}))
      setArt({...art,[key]:view(item)})
      setError('')
    }catch(err){setError(err.message==='skin.limits'?err.message:'maker.canvas')}
    finally{setWorking(false)}
  }
  async function build(save) {
    if(taken && save!==true)return setError('maker.taken')
    setWorking(true)
    setError('')
    try {
      for (const [,seq] of allSequences) {
        for (const list of Object.values(seq)) {
          if (Array.isArray(list) && list.some(key=>!art[key])) throw Error('maker.missingFrame')
        }
      }
      const files = Object.fromEntries(Object.entries(art).map(([key, item]) => [key, item.file]))
      const zip = await makeSkinPack({ ...meta, files, art, speech:draft })
      if (save === 'submit') return setSubmission(zip)
      if (!save) return install(zip)
      const link = document.createElement('a')
      link.href = URL.createObjectURL(zip)
      link.download = meta.id + '.zip'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    } catch (err) {
      setError(['maker.need','maker.manifestSize','maker.missingFrame','skin.limits','skin.badId','maker.format'].includes(err.message) ? err.message : 'maker.error')
    } finally {
      setWorking(false)
    }
  }
  const stills=Object.fromEntries(Object.entries(art).map(([key,item])=>[key,{body:item.url}]))
  const shown=[meta.bindings?.[effectEvent],effectEvent,actions[effectEvent].fallback,'idle-calm'].find(k=>stills[k])
  function slotName(key,i){
    const title=t('hub.slot')+' '+(i+1)
    const info=directory[key]
    if(key===slot)return title+(meta.label?' · '+meta.label:'')
    if(info===undefined)return title
    return title+' · '+(info?info.label||t('hub.used'):t('hub.free'))
  }
  const fast=[...new Set(allSequences.filter(([key,seq])=>timing(key,seq,meta.motion,idleActivities.includes(key)?idleDuration(meta.personality):null).compressed).map(([key])=>key))]
  const labels=keys=>keys.map(key=>t('pose.'+key)).join(' · ')
  return h('details', { ref:maker,name:'dp-import',className: 'dp-maker dp-create',open:keepOpen||undefined,onToggle:e=>{setExpanded(e.currentTarget.open);if(!e.currentTarget.open)cancelConfirm()} },
    h('summary', null, t('maker.title')+' · '+t('hub.slot')+' '+(slot==='current'?1:slot)+(meta.label?' · '+meta.label:'')),
    h('div',{className:'dp-actions dp-community'},
      available && h('select',{'aria-label':t('hub.slot'),'data-action':'draft-slot',value:slot,disabled:locked || status==='draft.saving',onChange:e=>status==='draft.error'?setDiscard(e.target.value):switchSlot(e.target.value)},
        slots.map((s,i)=>h('option',{key:s,value:s},slotName(s,i)))),
      h('select',{value:source,disabled:locked,'data-action':'draft-source','aria-label':t('hub.copy'),onChange:e=>{setSource(e.target.value);setCopying(false)}},
        h('option',{value:''},t('hub.copy')),installed.filter(s=>s.poses && !s.needsRepair).map(s=>h('option',{key:s.id,value:s.id},s.name?.[services.language()]||s.name?.zh||s.name?.en||s.id))),
      source && h('button',{type:'button',disabled:locked,'data-action':'draft-import',onClick:()=>copying?copyExisting():(setReset(false),setCopying(true))},t(copying?'v.confirm':'hub.copy')),
      copying && h('button',{type:'button',disabled:locked,onClick:cancelConfirm},t('sub.cancel'))),
    status==='draft.error' && unsaved.has(slot) && h('p',{className:'dp-warning'},t('hub.inMemory')),
    status==='draft.error' && available && h('div',{className:'dp-actions'},
      storage==='ready' && h('button',{type:'button',disabled:locked,onClick:()=>setRetry(n=>n+1)},t('v.retry')),
      h('button',{type:'button',disabled:locked,'data-action':'draft-reload',onClick:()=>setDiscard(slot)},t('hub.reload')),
      discard && h('div',{className:'dp-warning',role:'alert'},t('hub.discard')+' '+(slots.indexOf(discard)+1),
        h('button',{type:'button',disabled:locked,'data-action':'draft-discard',onClick:()=>{unsaved.delete(slot);switchSlot(discard)}},t('v.confirm')),
        h('button',{type:'button',onClick:()=>setDiscard('')},t('sub.cancel')))),
    available && h('details',{className:'dp-community'},
      h('summary',null,t('hub.organize')+(savedAt?' · '+new Date(savedAt).toLocaleString():'')),
      h('div',{className:'dp-drafts'},slots.map((key,i)=>{
        const current=key===slot
        const info=current?{file:art['idle-calm']?.still||art['idle-calm']?.file,savedAt,label:meta.label||meta.zh||meta.en||meta.id}:directory[key]
        return h('button',{key,type:'button',disabled:current || locked || status==='draft.saving','aria-current':current?'true':undefined,
          'data-slot':key,onClick:()=>status==='draft.error'?setDiscard(key):switchSlot(key)},
          h(DraftThumb,{file:info?.file}),h('span',null,(i+1)+' · '+(info?.label||t(info?'hub.used':'hub.free'))),
          info?.savedAt?h('small',null,new Date(info.savedAt).toLocaleString()):null)
      })),
      h('label',null,t('hub.label'),h('input',{type:'text',maxLength:32,disabled:locked,'data-action':'draft-name',value:meta.label||'',onChange:e=>setMeta({...meta,label:e.target.value})})),
      h('div',{className:'dp-actions'},
        h('select',{value:destination,disabled:locked,'aria-label':t('hub.dest'),'data-action':'draft-target',onChange:e=>{setDestination(e.target.value);setError('')}},
          h('option',{value:''},t('hub.dest')),slots.map((s,i)=>s!==slot && h('option',{key:s,value:s,disabled:!!directory[s]},slotName(s,i)))),
        h('button',{type:'button','data-action':'draft-copy',onClick:duplicate,disabled:locked||!destination||!!directory[destination]||status==='draft.saving'},t('hub.duplicate'))),
      error==='hub.occupied' && h('span',{role:'alert'},t(error))),
    copying && h('p',{role:'alert',className:'dp-warning'},t('hub.overwrite')),
    h('div',{className:'dp-actions dp-modes',role:'group','data-action':'create-mode','aria-label':t('create.mode')},
      [false,true].map(mode=>h('button',{key:String(mode),type:'button','aria-pressed':advanced===mode,
        disabled:locked,onClick:()=>{if(mode===advanced)return;setError('');setAdvanced(mode);setBatch(null);setDraggingImage(false);cancelConfirm()}},t(mode?'create.advanced':'create.quick')))),
    h('p', { className: 'dp-note' }, t(advanced?'maker.hint':'create.hint')),
    h('div',{className:'dp-head'},
      h('span',{className:'dp-note',role:'status'},status && t(status)),
      h('button',{type:'button',hidden:empty && !savedAt && !reset,disabled:locked,'data-action':'clear-draft',onClick:()=>reset ? clearDraft() : (setCopying(false),setReset(true))},
        t(reset?'draft.sure':'draft.clear')),
      reset && h('button',{type:'button',onClick:()=>setReset(false)},t('sub.cancel'))),
    !advanced && h('div',{className:'dp-quick','data-dragging':draggingImage,
      onDragOver:e=>{e.preventDefault();if(!locked)setDraggingImage(true)},
      onDragLeave:e=>{if(!e.currentTarget.contains(e.relatedTarget))setDraggingImage(false)},
      onDrop:drop},
      h('label',null,t('create.name'),h('input',{type:'text',maxLength:48,disabled:locked,
        value:meta[nameKey],placeholder:meta[otherKey], 'data-action':'quick-name',
        onChange:e=>{
          const name=e.target.value
          setMeta(prev=>({...prev,[nameKey]:name,id:prev.id || (name.trim()?newId():'')}))
        }})),
      (taken || invalidId || (!meta.id && (meta.zh.trim()||meta.en.trim()))) && h('div',{role:'alert',className:'dp-warning'},
        t(taken?'maker.taken':invalidId?'v.idFormat':'hub.needId'),
        h('button',{type:'button',disabled:locked,'data-action':'quick-id',onClick:()=>setMeta({...meta,id:newId()})},t('create.id'))),
      h('div',{className:'dp-head'},
        h('button',{type:'button',disabled:locked,'data-action':'quick-image',
          onClick:e=>e.currentTarget.nextElementSibling.click()},
          t(art['idle-calm']?'create.replace':'create.image')),
        h('input',{type:'file',hidden:true,accept:'.png,.webp,.gif',onChange:e=>{
          choose('idle-calm',Array.from(e.target.files||[]).slice(0,1));e.target.value=''
        }})),
      art['idle-calm'] && h('img',{src:art['idle-calm'].url,alt:t('create.preview'),className:'dp-quick-preview'}),
      h('p',{className:'dp-note'},t(Object.keys(art).some(key=>key!=='idle-calm')?'create.keep':'create.fallback')),
      h('small',{className:'dp-note'},t('create.drop')),
      broken.length>0 && h('p',{role:'alert'},t('maker.missingFrame')+' · '+t('create.advanced')),
      h('button',{type:'button',disabled:incomplete || !(meta.zh.trim() || meta.en.trim()) || taken,
        'data-action':'quick-install',onClick:()=>build(false)},t('maker.install')),
      h('button',{type:'button',disabled:incomplete,'data-action':'quick-export',onClick:()=>build(true)},t('maker.export'))),
    h('div',{hidden:!advanced},
    h('h4',null,t('hub.basic')),
    (taken || invalidId) && h('span',{role:'alert',className:'dp-note dp-invalid'},t(taken?'maker.taken':'v.idFormat')),
    h('div', { className: 'dp-maker-meta' },
      ['id','zh','en'].map(key => h('label', { key }, key === 'id' ? 'ID' : t('maker.' + key),
        h('input', { type: 'text', maxLength: 48, value: meta[key], disabled: locked,
          'aria-invalid':key==='id' && (taken || invalidId),placeholder: key === 'id' ? 'my-pet' : '', onChange: e => setMeta({ ...meta, [key]: e.target.value }) }))),
      h('label', null, t('profile.title'), h('select', { value: meta.personality, disabled: locked,
        onChange: e => setMeta({ ...meta, personality: e.target.value }) },
        ['playful','focused','quiet'].map(value => h('option', { key: value, value }, t('profile.' + value)))))),
    h('h4',null,t('hub.assets')),
    h('div',{className:'dp-batch',onDragOver:e=>e.preventDefault(),onDrop:drop},
      h('button',{type:'button',disabled:locked,'data-action':'batch-pick',onClick:e=>e.currentTarget.nextElementSibling.click()},t('create.batch')),
      h('input',{type:'file',multiple:true,hidden:true,accept:'.png,.webp,.gif',onChange:e=>{review(Array.from(e.target.files));e.target.value=''}}),
      h('p',{className:'dp-note'},t('create.match')),
      batch && h('div',null,batch.map(({key,file})=>h('div',{key},file.name+' → '+t('pose.'+key)+(art[key]?' · '+t('create.replace'):''))),
        h('button',{type:'button',disabled:locked,'data-action':'batch-apply',onClick:applyBatch},t('v.confirm')),
        h('button',{type:'button',disabled:locked,onClick:()=>{setBatch(null);setError('')}},t('sub.cancel'))),
      error && h('div',{className:'dp-warning'},t(error))),
    h('p',{className:'dp-note'},t('hub.frames')),
    h('label',{className:'dp-head'},t('hub.rate')+' · '+fps+' fps',
      h('input',{type:'range',min:1,max:24,value:fps,onChange:e=>setFps(Number(e.target.value))})),
    h('div', { className: 'dp-maker-grid' }, poseKeys.map(key => {
      const title = t('pose.' + key)
      const source = [meta.bindings?.[key], key, actions[key].fallback, 'idle-calm'].find(k=>art[k])
      const image = art[source]
      const reuse = source && source !== key ? t('maker.reuse')+' · '+t('pose.'+source) : ''
      return h('div', { key },
        h('button', { type: 'button', disabled: locked, 'data-make': key,
          'aria-label': t('maker.add') + ' · ' + title + (reuse ? ' · '+reuse : ''),
          onClick: e => e.currentTarget.nextElementSibling.click() },
          image ? h('img', { src: image.url, alt: '', width: 60, height: 60, style: { opacity: reuse ? .68 : 1 } }) :
            h('span', { style: { lineHeight: '60px', fontSize: 21 } }, '+'),
          title + (key === 'idle-calm' ? ' *' : ''),
          h('small',{className:'dp-note'},reuse || '\u00a0')),
        h('input', { type: 'file', hidden: true, multiple:true, accept: '.png,.webp,.gif', onChange: e => {
          choose(key, Array.from(e.target.files||[]).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true})))
          e.target.value = ''
        } }),
        art[key] && h('button', { type: 'button', disabled: locked, 'aria-label': t('maker.clear') + ' · ' + title,
          onClick: () => remove(key) }, '×'))
    })),
    Object.entries(art).filter(([,item])=>item.clip).map(([key,item])=>h('label',{className:'dp-head',key},
      t('pose.'+key)+' · '+item.clip.frames+' × '+item.clip.fps+' fps',
      h('input',{type:'range',min:1,max:24,value:item.clip.fps,disabled:locked,onChange:e=>setArt({...art,[key]:{...item,clip:{...item.clip,fps:Number(e.target.value)}}})}))),
    broken.length>0 && h('div',{className:'dp-warning'},t('maker.missingFrame')+' '+broken.map(([event])=>t('pose.'+event)).join(', '),
      h('button',{type:'button','data-action':'repair-timeline',disabled:locked,onClick:repair},t('hub.repair'))),
    repairUndo?.repaired===meta && h('button',{type:'button',disabled:locked,'data-action':'undo-repair',
      onClick:()=>{setMeta(repairUndo.meta);setRepairUndo(null)}},t('hub.undoFix')),
    warnings.length>0 && h('p',{role:'status'},t('v.warn')+' · '+warnings.map(([key])=>t('pose.'+key)).join(', ')),
    h('h4',null,t('hub.actions')),
    h('details',{name:'dp-making',className:'dp-bindings'},h('summary',null,t('bind.title')),
      h('p',{className:'dp-note'},t('bind.hint')),
      h('div',{className:'dp-maker-meta'},poseKeys.map(key=>h('label',{key},t('pose.'+key),
        h('select',{value:art[meta.bindings?.[key]] ? meta.bindings[key] : '',disabled:locked,'data-bind':key,
          onChange:e=>setMeta({...meta,bindings:{...meta.bindings,[key]:e.target.value}})},
          h('option',{value:''},t('bind.default')),
          poseKeys.filter(k=>k!==key && art[k]).map(k=>h('option',{key:k,value:k},t('pose.'+k)))))))),
    ready && h('details',{className:'dp-lines',name:'dp-making'},
      h('summary',null,t('fx.title')),
      h('p',{className:'dp-note'},t('fx.hint')),
      h('div',{className:'dp-actions'},
        h('select',{'data-action':'effect-event','aria-label':t('bind.event'),value:effectEvent,onChange:e=>setEffectEvent(e.target.value)},
          poseKeys.map(key=>h('option',{key,value:key},t('pose.'+key)))),
        h('select',{'data-action':'effect-kind','aria-label':t('fx.title'),disabled:locked,value:effect,onChange:e=>{
          const effects={...meta.effects}
          if(e.target.value)effects[effectEvent]=e.target.value
          else delete effects[effectEvent]
          setMeta({...meta,effects})
        }},['',...petEffects].map(key=>h('option',{key,value:key},t('fx.'+(key||'auto'))))),
        effect && h('button',{type:'button',disabled:locked,onClick:()=>{
          const effects={...meta.effects}
          delete effects[effectEvent]
          setMeta({...meta,effects})
        }},t('fx.reset')),
        h('div',{style:{position:'relative',width:104,height:104}},
          shown?h(WhaleArt,{draft:{poses:stills,motion:{effects:meta.effects,whaleCorners:meta.motion?.whaleCorners}},
            pose:shown,event:effectEvent,size:104,level:actions[effectEvent].level}):
            h(WorkingFx,{effect,pose:effectEvent,level:actions[effectEvent].level})))),
    ready && h(ReactionEditor,{meta,setMeta,art,t,locked,expanded:expanded && advanced}),
    ready && h(Timeline,{meta,setMeta,art,t,locked,expanded:expanded && advanced}),
    h('h4',null,t('hub.voice')),
    h('details',{name:'dp-making',className:'dp-lines'},h('summary',null,t('role.public')),
      h('p',{className:'dp-note'},t('role.author')),
      h('textarea',{className:'dp-prompt','data-action':'maker-persona','aria-label':t('role.public'),rows:5,
        disabled:locked,value:meta.persona||'',onChange:e=>setMeta({...meta,persona:e.target.value})})),
    ready && h('fieldset',{disabled:locked,style:{border:0,minWidth:0,padding:0,margin:0}},h(LineEditor,{skin:{id:'',motion:{personality:meta.personality,reactions:meta.reactions}},name:meta.zh || meta.en || meta.id || t('maker.title'),draft,onEdit:setDraft,t})),
    ),
    h('h4',{hidden:!advanced},t('hub.finish')),
    h('div',{className:'dp-note',hidden:!advanced,role:'status','data-action':'maker-review'},
      t('hub.coverage')+' '+Object.keys(art).length+' / '+poseKeys.length+' · '+t('hub.reuse')+' '+(art['idle-calm']?poseKeys.length-Object.keys(art).length:0),
      !meta.id && h('p',null,t('hub.needId')),
      broken.length>0 && h('p',{className:'dp-warning'},t('maker.missingFrame')+' '+labels(broken.map(([key])=>key))),
      inactive.length>0 && h('p',{className:'dp-warning'},t('hub.inactiveIdle')+' '+labels(inactive)),
      fast.length>0 && h('p',null,t('hub.fit')+' '+labels(fast))),
    advanced && !art['idle-calm'] && h('p',{className:'dp-note'},t('maker.need')),
    h('div', { className: 'dp-actions',hidden:!advanced },
      h('button',{type:'button',disabled:incomplete || taken,'data-action':'maker-submit',onClick:()=>build('submit')},t('sub.open')),
      h('span', null, t('maker.count',{count:Object.keys(art).length})),
      h('button', { type: 'button', disabled:incomplete,'data-action':'maker-export', onClick: () => build(true) }, t('maker.export')),
      h('button', { type: 'button', disabled:incomplete || taken,'data-action':'maker-install', onClick: () => build(false) }, t('maker.install'))),
    advanced && submission && h(Submission,{skin:{id:meta.id,persona:meta.persona,name:{zh:meta.zh,en:meta.en},speech:normalizeSpeech(draft)},
      pack:submission,preview:art['idle-calm']?.url,t,catalog}),
    error && h('span', { role: 'alert', className: 'dp-note' }, t(error)))
}
