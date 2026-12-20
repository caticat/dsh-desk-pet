import { React,h } from './runtime.js'
import { routeBase } from './skins.js'

const idOf=value=>value ? JSON.stringify([value.provider,value.model]) : ''
const label=value=>[value.provider,value.model,value.reasoningEffort].filter(Boolean).join(' / ')

export function PetModels({skin,sessionId,t,serialized}) {
  const [catalog,setCatalog]=React.useState(null)
  const [choice,setChoice]=React.useState(null)
  const [info,setInfo]=React.useState(null)
  const [status,setStatus]=React.useState('')
  const [summary,setSummary]=React.useState(null)
  React.useEffect(()=>{
    let active=true
    request('status').then(data=>{if(active)setSummary(data)}).catch(()=>{})
    return ()=>{active=false}
  },[skin,sessionId])
  const generation=React.useRef(0)
  const busy=status==='model.loading'
  async function request(op,choice) {
    const res=await window.fetch(routeBase()+'/pet-models',{
      method:'POST',headers:{'content-type':'application/json','x-dsh-desk-pet':'models'},
      body:JSON.stringify({op,choice,skin,sessionId})
    })
    if(!res.ok) throw Error()
    return res.json()
  }
  async function change(next,op) {
    const token=++generation.current
    setStatus('model.loading')
    setInfo(null)
    try {
      if(op){
        const data=await (op==='save'?serialized(()=>request(op,next)):request(op))
        if(token!==generation.current) return
        if(!Array.isArray(data.models))throw Error()
        setCatalog(data)
        next=data.selected || null
      }
      setChoice(next)
      const levels=next ? await request('efforts',next) : {}
      if(token!==generation.current)return
      setInfo(levels)
      setStatus(op==='save'?'model.saved':'')
    } catch {
      if(token===generation.current)setStatus('model.failed')
    }
  }
  const field=(key,value,onChange,options)=>h('label',{className:'dp-line'},
    h('span',null,t('model.'+key)),
    h('select',{'data-action':'model-'+key,disabled:busy,value,onChange:e=>onChange(e.target.value)},options))
  const option=(id,text)=>h('option',{key:id,value:id},text)
  const missing=choice && !catalog?.models.some(item=>idOf(item)===idOf(choice))
  const live=(catalog||summary)?.current
  const selected=(catalog||summary)?.selected
  const caption=live ? label(live)+(live.reasoningEffort?'':' / '+t('model.auto')) :
    selected ? t('model.preferred')+' · '+label(selected) : ''
  return h('details',{className:'dp-lines dp-models',name:'dp-installed',onToggle:e=>{
    if(e.currentTarget.open && !catalog && !busy)change(null,'list')
  }},
    h('summary',null,t('model.title'),caption && h('span',{className:'dp-note',style:{overflowWrap:'anywhere'}},' · '+caption)),
    h('p',{className:'dp-note'},t('model.hint')),
    catalog && h('div',null,
      catalog.defaults && h('div',{className:'dp-note'},t('model.default')+' · '+label(catalog.defaults)),
      h('div',{className:'dp-note'},catalog.current?t('model.current')+' · '+label(catalog.current):t('model.inactive')),
      field('pick',idOf(choice),id=>change(catalog.models.find(item=>idOf(item)===id)||null),
        [option('',t('model.follow')),...(missing?[option(idOf(choice),label(choice))]:[]),
          ...catalog.models.map(item=>option(idOf(item),label(item)))]),
      !!info?.efforts?.length && field('effort',choice.reasoningEffort||'',value=>{
        setChoice({...choice,reasoningEffort:value||undefined}); setStatus('')
      },[option('',[t('model.auto'),info.defaultEffort].filter(Boolean).join(' · ')),...info.efforts.map(id=>option(id,id))])),
    h('div',{className:'dp-actions'},
      catalog && h('button',{type:'button','data-action':'model-save',disabled:busy || !info || !!missing,
        onClick:()=>change(choice,'save')},t('model.save')),
      h('button',{type:'button','data-action':'model-refresh',disabled:busy,onClick:()=>change(null,'list')},t('model.refresh')),
      status && h('span',{className:'dp-note',role:'status'},t(status))))
}
