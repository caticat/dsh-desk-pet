import {React,h} from './runtime.js'
import {routeBase} from './skins.js'
import {hostRequest} from './deadline.js'

const key=id=>'dsh-desk-pet.photo.v1.'+id
export function clearPhotoSettings(id){
  try{window.localStorage.removeItem(key(id))}catch{}
}
export function photoSettings(id){
  try{
    const value=JSON.parse(window.localStorage.getItem(key(id)))
    if(value && ['local','auto','custom'].includes(value.mode))return {
      mode:value.mode,context:value.context===true,model:value.model||'',origin:value.origin||''
    }
  }catch{}
  return {mode:'local',context:false,model:'',origin:''}
}
export function PhotoSettings({skin,t,model}){
  const [value,set]=React.useState(()=>photoSettings(skin))
  const [service,update]=React.useState(null)
  const [failed,fail]=React.useState(false)
  React.useEffect(()=>{
    let active=true
    hostRequest(routeBase()+'/pet-photo',{headers:{'x-dsh-desk-pet':'photo'}})
      .then(r=>r.ok?r.json():null).then(data=>{
        if(active)update(Array.isArray(data?.models)?data:{models:[]})
      }).catch(()=>{if(active)update({models:[]})})
    return ()=>{active=false}
  },[])
  const models=service?.models||[]
  const remote=value.mode!=='local'
  function save(patch){
    const next={...value,...patch}
    if(patch.mode || patch.model){
      next.origin=next.mode==='local'?'':service?.origin||''
      if(next.mode==='custom' && !models.includes(next.model))next.model=models[0]||''
    }
    try{
      window.localStorage.setItem(key(skin),JSON.stringify(next))
      set(next)
      fail(false)
    }catch{fail(true)}
  }
  const available=value.origin===service?.origin && models.includes(value.mode==='auto'?model:value.model)
  return h('div',{className:'dp-detail',style:{marginTop:10}},
    h('label',{className:'dp-line'},h('strong',null,t('photo.mode')),
      h('select',{'data-action':'photo-mode',value:value.mode,onChange:e=>save({mode:e.target.value})},
        ['local','auto','custom'].map(mode=>h('option',{key:mode,value:mode,disabled:mode!=='local' && !models.length},t('photo.'+mode))))),
    value.mode==='custom' && h('select',{'aria-label':t('photo.custom'),value:value.model,onChange:e=>save({model:e.target.value})},
      !models.includes(value.model) && h('option',{value:value.model,disabled:true},t('photo.unavailable')),
      models.map(id=>h('option',{key:id,value:id},id))),
    h('span',{className:'dp-note'},t('photo.cost'),service?.origin && ' · '+service.origin),
    service && !models.length && h('span',{className:'dp-note'},t('photo.setup')),
    remote && service && !available && h('span',{className:'dp-note'},t('photo.unavailable')),
    h('label',{className:'dp-toggle'},
      h('span',null,t('photo.context'),h('span',{className:'dp-note'},t('photo.privacy'))),
      h('input',{type:'checkbox',role:'switch','aria-label':t('photo.context'),checked:value.context,onChange:e=>save({context:e.target.checked})})),
    failed && h('span',{role:'alert'},t('photo.unsaved')))
}
