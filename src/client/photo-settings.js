import {React,h} from './runtime.js'
import {studioCatalog} from './photo-studio.js'

const key=id=>'dsh-desk-pet.photo.v1.'+id
export function clearPhotoSettings(id){
  try{window.localStorage.removeItem(key(id))}catch{}
}
export function photoSettings(id){
  try{
    const value=JSON.parse(window.localStorage.getItem(key(id)))
    if(value && ['local','auto','custom'].includes(value.mode)){
      // Old direct connections have no Studio identity. Never silently switch providers.
      const studio=value.mode==='custom' && typeof value.source==='string' && !!value.source
      return {mode:studio?'custom':value.mode==='auto'?'auto':'local',context:value.context===true,
        model:studio?value.model:'',source:studio?value.source:''}
    }
  }catch{}
  return {mode:'local',context:false,model:'',source:''}
}

export function PhotoSettings({skin,t}){
  const [value,set]=React.useState(()=>photoSettings(skin))
  const [catalog,update]=React.useState(null)
  const [failed,fail]=React.useState(false)
  const [revision,reload]=React.useState(0)
  const remote=value.mode==='custom'
  const first=React.useRef(false)
  React.useEffect(()=>{
    if(!remote)return
    let active=true
    studioCatalog().then(rows=>{if(active)update(rows)})
    return ()=>{active=false}
  },[revision,remote])
  const rows=catalog||[]
  const selected=rows.find(r=>r.source===value.source && r.model===value.model)
  function save(patch){
    const next={...value,...patch}
    try{
      window.localStorage.setItem(key(skin),JSON.stringify(next))
      set(next)
      fail(false)
    }catch{fail(true)}
  }
  function pick(mode,row){
    save({mode,source:row?.source||'',model:row?.model||''})
  }
  React.useEffect(()=>{
    if(!remote || !catalog || !first.current)return
    first.current=false
    if(rows.length)pick('custom',rows[0])
  },[catalog,remote])
  const unavailable=!selected
  return h('div',{className:'dp-detail',style:{marginTop:10}},
    h('label',{className:'dp-line'},h('strong',null,t('photo.mode')),
      h('select',{'data-action':'photo-mode',value:value.mode,onChange:e=>{
        const mode=e.target.value
        first.current=mode==='custom'
        update(null)
        pick(mode,null)
      }},['local','auto','custom'].map(mode=>h('option',{key:mode,value:mode},t('photo.'+mode))))),
    value.mode==='auto' && h('span',{className:'dp-note'},t('photo.chatHint')),
    remote && catalog && h('div',{className:'dp-detail'},
      rows.length>0 && h('select',{'aria-label':t('photo.custom'),value:rows.indexOf(selected),
        onChange:e=>pick('custom',rows[Number(e.target.value)])},
        !selected && h('option',{value:-1,disabled:true},t('photo.unavailable')),
        rows.map((row,i)=>h('option',{key:i,value:i},row.name))),
      unavailable && h('span',{className:'dp-note'},t(rows.length?'photo.unavailable':'photo.setup')),
      h('span',{className:'dp-note'},t('photo.cost')),
      h('button',{type:'button',onClick:()=>{update(null);reload(n=>n+1)}},t('skin.refresh'))),
    remote && !catalog && h('span',{className:'dp-note'},t('model.loading')),
    value.mode!=='auto' && h('label',{className:'dp-toggle'},
      h('span',null,t('photo.context'),h('span',{className:'dp-note'},t('photo.privacy'))),
      h('input',{type:'checkbox',role:'switch','aria-label':t('photo.context'),checked:value.context,onChange:e=>save({context:e.target.checked})})),
    failed && h('span',{role:'alert'},t('photo.unsaved')))
}
