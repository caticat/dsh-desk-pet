import {React,h} from './runtime.js'
import {routeBase} from './skins.js'
import {hostRequest} from './deadline.js'
import {studioCatalog} from './photo-studio.js'

const key=id=>'dsh-desk-pet.photo.v1.'+id
export function clearPhotoSettings(id){
  try{window.localStorage.removeItem(key(id))}catch{}
}
export function photoSettings(id){
  try{
    const value=JSON.parse(window.localStorage.getItem(key(id)))
    if(value && ['local','auto','custom'].includes(value.mode))return {
      mode:value.mode,context:value.context===true,model:value.model||'',origin:value.origin||'',source:value.source||''
    }
  }catch{}
  return {mode:'local',context:false,model:'',origin:'',source:''}
}

async function serviceConfig(body){
  const response=await hostRequest(routeBase()+'/pet-photo',{
    method:body?'PUT':'GET',redirect:'error',headers:{'x-dsh-desk-pet':'photo','content-type':'application/json'},
    body:body?JSON.stringify(body):undefined
  })
  if(!response.ok)throw Error()
  const data=await response.json()
  if(!Array.isArray(data?.models))throw Error()
  return data
}

function Connection({api,t,updated}){
  const providers=api.providers||[]
  const [provider,choose]=React.useState(api.provider||'')
  const selected=providers.find(p=>p.provider===provider)
  const [base,setBase]=React.useState(api.provider?'':api.base||'')
  const [models,setModels]=React.useState(api.configured?api.models.join(', '):'')
  const secret=React.useRef(null)
  const [status,setStatus]=React.useState('')
  const busy=status==='model.loading'
  async function save(op){
    if(busy)return
    setStatus('model.loading')
    try{
      const data=await serviceConfig(op==='clear'?{op}:{op,provider,models,base,token:secret.current?.value})
      if(secret.current)secret.current.value=''
      setStatus('photo.saved')
      updated(data)
    }catch{setStatus('photo.invalid')}
  }
  const field=(label,node)=>h('label',{className:'dp-line'},h('span',null,label),node)
  if(!api.writable)return h('p',{className:'dp-note'},t('photo.readonly'))
  return h('div',{className:'dp-detail'},
    h('span',{className:'dp-note'},t('photo.scope')),
    field(t('photo.connection'),h('select',{value:provider,disabled:busy,onChange:e=>{
      const next=e.target.value
      choose(next)
      setModels(providers.find(p=>p.provider===next)?.models.join(', ')||'')
      setStatus('')
    }},h('option',{value:''},t('photo.manual')),providers.map(p=>h('option',{key:p.provider,value:p.provider},'DSH · '+p.provider)))),
    provider?h('span',{className:'dp-note',style:{overflowWrap:'anywhere'}},selected?.base||t('photo.unavailable')):
      h('div',{className:'dp-detail'},
        field('Base URL',h('input',{type:'url',value:base,placeholder:'https://api.openai.com/v1',disabled:busy,onChange:e=>setBase(e.target.value)})),
        field('API Key',h('input',{ref:secret,type:'password',autoComplete:'new-password',disabled:busy,placeholder:t('photo.key')}))),
    field(t('photo.ids'),h('input',{value:models,disabled:busy,onChange:e=>setModels(e.target.value),placeholder:'gpt-image-1'})),
    h('div',{className:'dp-actions'},
      h('button',{type:'button',disabled:busy || !models.trim() || !(provider?selected:base.trim()),
        'data-action':'photo-save',onClick:()=>save('save')},t('photo.saveService')),
      api.configured && h('button',{type:'button',disabled:busy,onClick:()=>status==='photo.confirmClear'?save('clear'):setStatus('photo.confirmClear')},
        t(status==='photo.confirmClear'?'photo.confirmClear':'photo.clear'))),
    status && status!=='photo.confirmClear' && h('span',{role:'status',className:'dp-note'},t(status)))
}

export function PhotoSettings({skin,t}){
  const [value,set]=React.useState(()=>photoSettings(skin))
  const [catalog,update]=React.useState(null)
  const [failed,fail]=React.useState(false)
  const [config,expand]=React.useState(false)
  const [revision,reload]=React.useState(0)
  const remote=value.mode==='custom'
  const first=React.useRef(false)
  React.useEffect(()=>{
    if(!remote)return
    let active=true
    Promise.all([serviceConfig().catch(()=>({models:[]})),studioCatalog()]).then(([api,studio])=>{
      if(active)update({api,studio})
    })
    return ()=>{active=false}
  },[revision,remote])
  const {api,studio}=catalog||{api:{models:[]},studio:[]}
  const rows=[...studio,...api.models.map(id=>({source:'',model:id,name:(api.provider||'API')+' · '+id}))]
  const selected=rows.find(r=>r.source===value.source && r.model===value.model && (r.source || api.origin===value.origin))
  function save(patch){
    const next={...value,...patch}
    try{
      window.localStorage.setItem(key(skin),JSON.stringify(next))
      set(next)
      fail(false)
    }catch{fail(true)}
  }
  function pick(mode,row,service=api){
    save({mode,source:row?.source||'',model:row?.model||'',origin:row && !row.source?service.origin:''})
  }
  function updated(data){
    update({api:data,studio})
    if(data.configured && data.models.length && remote)pick('custom',{model:data.models[0]},data)
    else if(!data.configured && !value.source)pick('local')
    expand(false)
  }
  React.useEffect(()=>{
    if(!remote || !catalog || !first.current)return
    first.current=false
    if(rows.length)pick('custom',rows[0])
    else expand(true)
  },[catalog,remote])
  const unavailable=!selected
  return h('div',{className:'dp-detail',style:{marginTop:10}},
    h('label',{className:'dp-line'},h('strong',null,t('photo.mode')),
      h('select',{'data-action':'photo-mode',value:value.mode,onChange:e=>{
        const mode=e.target.value
        first.current=mode==='custom'
        update(null)
        pick(mode,null)
        expand(false)
      }},['local','auto','custom'].map(mode=>h('option',{key:mode,value:mode},t('photo.'+mode))))),
    value.mode==='auto' && h('span',{className:'dp-note'},t('photo.chatHint')),
    remote && catalog && h('div',{className:'dp-detail'},
      rows.length>0 && h('select',{'aria-label':t('photo.custom'),value:rows.indexOf(selected),
        onChange:e=>pick('custom',rows[Number(e.target.value)])},
        !selected && h('option',{value:-1,disabled:true},t('photo.unavailable')),
        rows.map((row,i)=>h('option',{key:i,value:i},row.name))),
      unavailable && h('span',{className:'dp-note'},t(rows.length?'photo.unavailable':'photo.setup')),
      h('span',{className:'dp-note'},t('photo.cost')),
      h('div',{className:'dp-actions'},
        h('button',{type:'button','aria-expanded':config,'data-action':'photo-config',onClick:()=>expand(!config)},t('photo.config')),
        h('button',{type:'button',onClick:()=>{update(null);reload(n=>n+1)}},t('skin.refresh'))),
      config && h(Connection,{api,t,updated})),
    remote && !catalog && h('span',{className:'dp-note'},t('model.loading')),
    value.mode!=='auto' && h('label',{className:'dp-toggle'},
      h('span',null,t('photo.context'),h('span',{className:'dp-note'},t('photo.privacy'))),
      h('input',{type:'checkbox',role:'switch','aria-label':t('photo.context'),checked:value.context,onChange:e=>save({context:e.target.checked})})),
    failed && h('span',{role:'alert'},t('photo.unsaved')))
}
