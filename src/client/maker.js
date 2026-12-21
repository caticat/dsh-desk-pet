import {ReactionEditor} from './reactions.js'
import { framesFrom, fromInstalled } from './frames.js'
import { WorkingFx } from './artwork.js'
import { Timeline } from './sequence.js'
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

export function SkinMaker(props) {
  const [slot,setSlot]=React.useState(()=>{
    try{
      const value=window.localStorage.getItem('dsh-desk-pet.slot')
      return ['2','3','4','5'].includes(value)?value:'current'
    }catch{return 'current'}
  })
  const changed=React.useRef(false)
  return h(Editor,{...props,key:slot,slot,keepOpen:changed.current,switchSlot:next=>{
    changed.current=true
    try{window.localStorage.setItem('dsh-desk-pet.slot',next)}catch{}
    setSlot(next)
  }})
}

function Editor({ t, busy, install, catalog=[], installed=[],slot,switchSlot,keepOpen }) {
  const [expanded,setExpanded]=React.useState(!!keepOpen)
  const [source,setSource]=React.useState('')
  const [copying,setCopying]=React.useState(false)
  const [fps,setFps]=React.useState(8)
  const [effectEvent,setEffectEvent]=React.useState('celebrating')
  const available = storageAvailable()
  const [storage,setStorage] = React.useState(available ? 'loading' : 'temporary')
  const ready = storage !== 'loading'
  const baseline = React.useRef(null)
  const [status,setStatus] = React.useState(available ? 'draft.loading' : 'draft.error')
  const [reset,setReset] = React.useState(false)
  const [draft,setDraft] = React.useState({})
  const [submission,setSubmission] = React.useState(null)
  const [meta, setMeta] = React.useState({ id: '', zh: '', en: '', personality: 'playful' })
  const [art, setArt] = React.useState({})
  const effect=meta.effects?.[effectEvent]||''
  const taken=[...catalog,...installed].some(item=>item.id===meta.id.trim().toLowerCase()) ||
    /^(whale|whale-hoodie|slime|previews|catalog-previews)$/i.test(meta.id.trim())
  const invalidId = !!meta.id && !validNewSkinId(meta.id)
  const [error, setError] = React.useState('')
  const [working, setWorking] = React.useState(false)
  const [repairUndo,setRepairUndo]=React.useState(null)
  React.useEffect(()=>setRepairUndo(null),[art])
  function cancelConfirm(){
    setReset(false)
    setCopying(false)
  }
  React.useEffect(()=>{setSubmission(null);cancelConfirm()},[art,meta,draft])
  const urls = React.useRef(new Set())
  React.useEffect(() => () => {
    for (const url of urls.current) URL.revokeObjectURL(url)
    urls.current.clear()
  }, [])
  React.useEffect(()=>{
    if (!available) return
    let alive = true
    function temporary() {
      if (!alive) return
      alive = false
      setStorage('temporary')
      setStatus('draft.error')
    }
    const timeout = window.setTimeout(temporary, 8000)
    draftStore(undefined,slot).then(saved=>{
      if (!alive) return
      window.clearTimeout(timeout)
      if (saved) {
        const restored = {}
        for (const [key,item] of Object.entries(saved.art)) {
          const url = URL.createObjectURL(item.still||item.file)
          urls.current.add(url)
          restored[key] = {...item,url}
        }
        baseline.current = { meta:saved.meta, draft:saved.draft, art:restored }
        setMeta(saved.meta)
        setArt(restored)
        setDraft(saved.draft)
      } else baseline.current = { meta, draft, art }
      setStatus(saved ? 'draft.saved' : '')
      setStorage('ready')
    }).catch(()=>{window.clearTimeout(timeout);temporary()})
    return ()=>{alive=false;window.clearTimeout(timeout)}
  },[])
  React.useEffect(()=>{
    // Only a successful read followed by an edit may replace the existing draft.
    if (storage !== 'ready') return
    const initial = baseline.current
    if (initial && initial.meta === meta && initial.art === art && initial.draft === draft) return
    baseline.current = null
    const items = Object.fromEntries(Object.entries(art).map(([key,item])=>[key,{...item,url:undefined}]))
    const empty = !Object.keys(items).length && !meta.id && !meta.en && !meta.zh &&
      !Object.keys(draft).length && !meta.persona && !meta.bindings && !meta.sequences && !meta.effects && !meta.reactions && !meta.pastimes && meta.personality==='playful'
    let active = true
    setStatus('draft.saving')
    draftStore(empty ? null : {meta,draft,art:items},slot).then(()=>{
      if (active) setStatus(empty ? '' : 'draft.saved')
    }).catch(()=>{if(active)setStatus('draft.error')})
    return ()=>{active=false}
  },[storage,art,meta,draft])
  function clearDraft() {
    for (const url of urls.current) URL.revokeObjectURL(url)
    urls.current.clear()
    setMeta({id:'',zh:'',en:'',personality:'playful'})
    setDraft({})
    setArt({})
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
  function remove(key) {
    const copy = { ...art }
    URL.revokeObjectURL(copy[key].url)
    urls.current.delete(copy[key].url)
    delete copy[key]
    if(key==='idle-calm')setMeta(prev=>({...prev,preview:undefined}))
    if (Object.values(meta.bindings || {}).includes(key)) {
      const bindings = Object.fromEntries(Object.entries(meta.bindings).filter(([,target])=>target!==key))
      setMeta(prev=>({...prev,bindings}))
    }
    setArt(copy)
    setError('')
  }
  const allSequences=[...Object.entries(meta.sequences||{}),...Object.entries(meta.reactions||{}).flatMap(([key,items])=>items.map(item=>[key,item]))]
  const broken=allSequences.filter(([,seq])=>
    Object.values(seq).some(list=>Array.isArray(list)&&list.some(k=>!art[k])))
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
      setMeta(data.meta)
      setDraft(data.draft)
      setArt(Object.fromEntries(Object.entries(data.art).map(([key,item])=>[key,view(item)])))
      setCopying(false)
    }catch{setError('maker.error')}finally{setWorking(false)}
  }
  async function choose(key, files) {
    if (!files.length || locked) return
    setWorking(true)
    try {
      const item=await framesFrom(files,bounds)
      if(Object.entries(art).some(([id,old])=>id!==key && old.size!==item.size))throw Error('maker.canvas')
      if(item.clip)item.clip.fps=fps
      if (art[key]) {
        URL.revokeObjectURL(art[key].url)
        urls.current.delete(art[key].url)
      }
      setMeta(prev=>({...prev,preview:key==='idle-calm'?undefined:prev.preview,bindings:{...prev.bindings,[key]:''}}))
      setArt({...art,[key]:view(item)})
      setError('')
    }catch(err){setError(err.message==='skin.limits'?err.message:'maker.canvas')}
    finally{setWorking(false)}
  }
  async function build(save) {
    if(taken)return setError('maker.taken')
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
  return h('details', { name:'dp-import',className: 'dp-maker',open:keepOpen||undefined,onToggle:e=>{setExpanded(e.currentTarget.open);if(!e.currentTarget.open)cancelConfirm()} },
    h('summary', null, t('maker.title')+' · '+t('hub.slot')+' '+(slot==='current'?1:slot)),
    h('div',{className:'dp-actions dp-community'},
      available && h('select',{'aria-label':t('hub.slot'),'data-action':'draft-slot',value:slot,disabled:locked || status==='draft.saving'||status==='draft.error',onChange:e=>switchSlot(e.target.value)},
        ['current','2','3','4','5'].map((s,i)=>h('option',{key:s,value:s},t('hub.slot')+' '+(i+1)))),
      h('select',{value:source,disabled:locked,'data-action':'draft-source','aria-label':t('hub.copy'),onChange:e=>{setSource(e.target.value);setCopying(false)}},
        h('option',{value:''},t('hub.copy')),installed.filter(s=>s.poses && !s.needsRepair).map(s=>h('option',{key:s.id,value:s.id},s.name?.[services.language()]||s.name?.zh||s.name?.en||s.id))),
      source && h('button',{type:'button',disabled:locked,'data-action':'draft-import',onClick:()=>copying?copyExisting():(setReset(false),setCopying(true))},t(copying?'v.confirm':'hub.copy')),
      copying && h('button',{type:'button',disabled:locked,onClick:cancelConfirm},t('sub.cancel'))),
    copying && h('p',{role:'alert',className:'dp-warning'},t('hub.overwrite')),
    h('p', { className: 'dp-note' }, t('maker.hint')),
    h('div',{className:'dp-head'},
      h('span',{className:'dp-note',role:'status'},status && t(status)),
      h('button',{type:'button',disabled:locked,'data-action':'clear-draft',onClick:()=>reset ? clearDraft() : (setCopying(false),setReset(true))},
        t(reset?'draft.sure':'draft.clear')),
      reset && h('button',{type:'button',onClick:()=>setReset(false)},t('sub.cancel'))),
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
          h('img',{width:104,height:104,alt:'',src:(art[meta.bindings?.[effectEvent]]||art[effectEvent]||art[actions[effectEvent]?.fallback]||art['idle-calm'])?.url}),
          h(WorkingFx,{effect,pose:effectEvent,level:actions[effectEvent].level})))),
    ready && h(ReactionEditor,{meta,setMeta,art,t,locked,expanded}),
    ready && h(Timeline,{meta,setMeta,art,t,locked,expanded}),
    h('h4',null,t('hub.voice')),
    h('details',{name:'dp-making',className:'dp-lines'},h('summary',null,t('role.public')),
      h('p',{className:'dp-note'},t('role.author')),
      h('textarea',{className:'dp-prompt','data-action':'maker-persona','aria-label':t('role.public'),rows:5,
        disabled:locked,value:meta.persona||'',onChange:e=>setMeta({...meta,persona:e.target.value})})),
    ready && h('fieldset',{disabled:locked,style:{border:0,minWidth:0,padding:0,margin:0}},h(LineEditor,{skin:{id:'',motion:{personality:meta.personality}},name:meta.zh || meta.en || meta.id || t('maker.title'),draft,onEdit:setDraft,t})),
    h('h4',null,t('hub.finish')),
    !art['idle-calm'] && h('p',{className:'dp-note'},t('maker.need')),
    h('div', { className: 'dp-actions' },
      h('button',{type:'button',disabled:locked || taken || invalidId,'data-action':'maker-submit',onClick:()=>build('submit')},t('sub.open')),
      h('span', null, t('maker.count',{count:Object.keys(art).length})),
      h('button', { type: 'button', disabled:locked || taken || invalidId,'data-action':'maker-export', onClick: () => build(true) }, t('maker.export')),
      h('button', { type: 'button', disabled:locked || taken || invalidId,'data-action':'maker-install', onClick: () => build(false) }, t('maker.install'))),
    submission && h(Submission,{skin:{id:meta.id,persona:meta.persona,name:{zh:meta.zh,en:meta.en},speech:normalizeSpeech(draft)},
      pack:submission,preview:art['idle-calm']?.url,t,catalog}),
    error && h('span', { role: 'alert', className: 'dp-note' }, t(error)))
}
