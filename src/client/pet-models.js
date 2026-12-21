import {PhotoSettings} from './photo-settings.js'
import {hostRequest} from './deadline.js'
import { React,h } from './runtime.js'
import { routeBase } from './skins.js'

const idOf=value=>value ? JSON.stringify([value.provider,value.model]) : ''
const label=value=>[value.provider,value.model,value.reasoningEffort].filter(Boolean).join(' / ')

// A null draft means "follow DSH". Distinguish it from no draft.
const drafts=new Map()
const sameChoice=(a,b)=>idOf(a)===idOf(b) && a?.reasoningEffort===b?.reasoningEffort
export function clearModelDraft(skin){ drafts.delete(skin) }

export function PetModels({skin,sessionId,t,serialized}) {
  const [catalog,setCatalog]=React.useState(null)
  const [choice,setChoice]=React.useState(null)
  const [info,setInfo]=React.useState(null)
  const [status,setStatus]=React.useState('')
  const [diagnosis,setDiagnosis]=React.useState('')
  const [summary,setSummary]=React.useState(null)
  React.useEffect(()=>{
    let active=true
    request('status').then(data=>{if(active)setSummary(data)}).catch(()=>{})
    return ()=>{active=false}
  },[skin,sessionId])
  const generation=React.useRef(0)
  const busy=status==='model.loading'
  async function request(op,choice) {
    const res=await hostRequest(routeBase()+'/pet-models',{
      method:'POST',headers:{'content-type':'application/json','x-dsh-desk-pet':'models'},
      body:JSON.stringify({op,choice,skin,sessionId})
    })
    if(!res.ok) throw Error()
    return res.json()
  }
  function editChoice(next){
    if(sameChoice(next,catalog?.selected)) drafts.delete(skin)
    else drafts.set(skin,next)
    setChoice(next)
  }
  async function change(next,op) {
    setDiagnosis('')
    const token=++generation.current
    setStatus('model.loading')
    if(!op)setInfo(null)
    try {
      if(op){
        const data=await (op==='save'?serialized(()=>request(op,next)):request(op))
        if(token!==generation.current) return
        if(!Array.isArray(data.models))throw Error()
        setCatalog(data)
        if(op==='save' && sameChoice(drafts.get(skin),next)) drafts.delete(skin)
        next=drafts.has(skin)?drafts.get(skin):data.selected || null
        if(sameChoice(next,data.selected))drafts.delete(skin)
      }
      if(op && idOf(next)!==idOf(choice))setInfo(null)
      if(op)setChoice(next)
      else editChoice(next)
      const levels=next ? await request('efforts',next) : {}
      if(token!==generation.current)return
      setInfo(levels)
      setStatus(op==='save'?'model.saved':'')
    } catch {
      if(token===generation.current){
        if(op!=='save')setInfo(null)
        setStatus('model.failed')
      }
    }
  }
  const field=(key,value,onChange,options)=>h('label',{className:'dp-line'},
    h('span',null,t('model.'+key)),
    h('select',{'data-action':'model-'+key,disabled:busy,value,onChange:e=>onChange(e.target.value)},options))
  const option=(id,text)=>h('option',{key:id,value:id},text)
  const missing=choice && !catalog?.models.some(item=>idOf(item)===idOf(choice))
  const dirty=catalog ? !sameChoice(choice,catalog.selected) : drafts.has(skin)
  const invalid=choice?.reasoningEffort && info && !info.efforts?.includes(choice.reasoningEffort)
  const message=busy ? status : missing?'model.missing':invalid?'model.badEffort':status || (dirty?'model.changed':'')
  const live=(catalog||summary)?.current
  const selected=(catalog||summary)?.selected
  const caption=live ? label(live)+(live.reasoningEffort?'':' / '+t('model.auto')) :
    selected ? t('model.preferred')+' · '+label(selected) : summary?t('model.follow'):''
  return h('details',{className:'dp-lines dp-models',name:'dp-installed',onToggle:e=>{
    if(e.currentTarget.open && (!catalog || !dirty) && !busy)change(null,'list')
  }},
    h('summary',null,t('model.title'),(caption || dirty) && h('span',{className:'dp-note dp-model-caption'},dirty?t('role.dirty'):caption)),
    h('p',{className:'dp-note'},t('model.hint')),
    catalog && h('div',null,
      catalog.defaults && h('div',{className:'dp-note'},t('model.default')+' · '+label(catalog.defaults)),
      h('div',{className:'dp-note'},catalog.current?t('model.current')+' · '+label(catalog.current):t('model.inactive')),
      field('pick',idOf(choice),id=>change(catalog.models.find(item=>idOf(item)===id)||null),
        [option('',t('model.follow')),...(missing?[option(idOf(choice),label(choice))]:[]),
          ...catalog.models.map(item=>option(idOf(item),label(item)))]),
      (!!info?.efforts?.length || !!invalid) && field('effort',choice.reasoningEffort||'',value=>{
        editChoice({...choice,reasoningEffort:value||undefined}); setStatus('')
      },[option('',[t('model.auto'),info.defaultEffort].filter(Boolean).join(' · ')),...(invalid?[option(choice.reasoningEffort,choice.reasoningEffort+' ×')]:[]),...(info.efforts||[]).map(id=>option(id,id))])),
    h('div',{className:'dp-actions'},
      catalog && h('button',{type:'button','data-action':'model-save',disabled:busy || !info || !!missing || !!invalid || !dirty,
        onClick:()=>change(choice,'save')},t('model.save')),
      dirty && catalog && h('button',{type:'button','data-action':'model-discard',disabled:busy,onClick:()=>change(catalog.selected||null)},t('model.discard')),
      h('button',{type:'button','data-action':'model-refresh',disabled:busy,onClick:()=>change(null,'list')},t('model.refresh')),
      h('button',{type:'button','data-action':'check-effective',disabled:busy||diagnosis==='model.loading',onClick:async()=>{
        setDiagnosis('model.loading')
        try {
          const data=await request('status')
          setSummary(data)
          setCatalog(old=>old && {...old,current:data.current,selected:data.selected})
          setDiagnosis(!sessionId?'model.inactive':!data.linked?'hub.unlinked':
            !data.current?'model.inactive':data.selected && (idOf(data.current)!==idOf(data.selected) ||
            data.selected.reasoningEffort && data.selected.reasoningEffort!==data.current.reasoningEffort)?'hub.mismatch':'hub.synced')
        }catch{setDiagnosis('model.failed')}
      }},t('hub.check')),
      diagnosis && h('span',{className:'dp-note',role:'status'},t(diagnosis)),
      message && h('span',{className:'dp-note',role:'status'},t(message))),
    h(PhotoSettings,{key:skin,skin,t,model:(live||selected||catalog?.defaults)?.model}))
}
