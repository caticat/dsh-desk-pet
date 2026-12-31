import {StageButton} from './stage.js'
import {React,h,services} from './runtime.js'

// One local card per session. Never add synthetic model messages or use
// localStorage (the PNG could exhaust the user's settings quota).
const updates=new Set()
const temporary=new Map()
function access(id,value){
  return new Promise((resolve,reject)=>{
    const request=window.indexedDB.open('dsh-desk-pet.moments',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('cards')
    request.onerror=()=>reject(request.error)
    request.onsuccess=()=>{
      const db=request.result
      try{
        const tx=db.transaction('cards',value===undefined?'readonly':'readwrite')
        const cards=tx.objectStore('cards')
        const op=value===undefined?cards.get(id):value===null?cards.delete(id):cards.put(value,id)
        tx.oncomplete=()=>resolve(op.result)
        tx.onabort=()=>reject(tx.error)
      }catch(error){reject(error)}
      finally{db.close()}
    }
  })
}

export async function publishMoment(id,card){
  let saved=true
  try{
    await access(id,card)
    temporary.delete(id)
  }catch{
    saved=false
    temporary.set(id,card)
  }
  for(const update of updates)update(id,card)
  return saved
}

export function MomentDock({sessionId}){
  return sessionId?h(React.Fragment,null,h(StageButton,{id:sessionId}),h(Card,{key:sessionId,id:sessionId})):null
}

function Card({id}){
  const [photo,setPhoto]=React.useState(null)
  const [large,expand]=React.useState(false)
  const [error,fail]=React.useState(false)
  React.useEffect(()=>{
    let current=true
    function update(key,value){
      if(id!==key)return
      current=false
      fail(false)
      expand(false)
      setPhoto(value)
    }
    updates.add(update)
    if(temporary.has(id))update(id,temporary.get(id))
    else access(id).then(value=>{if(current)setPhoto(value)},()=>{})
    return ()=>{current=false;updates.delete(update)}
  },[id])
  const t=services.t
  if(photo?.ai!==true || typeof photo?.url!=='string' || !/^data:image\/png;base64,iVBORw0KGgo/.test(photo.url))return null
  const style={cursor:'pointer',background:'transparent',border:0,color:'inherit',padding:0}
  async function remove(){
    try{await access(id,null);temporary.delete(id)}
    catch{
      if(!temporary.has(id)){fail(true);return}
      temporary.set(id,null)
    }
    for(const update of updates)update(id,null)
  }
  return h('div',{'data-companion-photo':photo.skin,style:{display:'flex',alignItems:'center',gap:12,padding:'8px 12px',flexWrap:'wrap'}},
    h('button',{type:'button',style,'aria-expanded':large,'aria-label':t(large?'photo.small':'photo.large'),onClick:()=>expand(!large)},
      h('img',{src:photo.url,alt:photo.line,style:{display:'block',borderRadius:10,width:large?'min(320px,60vw,40vh)':'104px',height:'auto'}})),
    h('div',{style:{flex:'1 1 130px',fontSize:13,overflowWrap:'anywhere'}},
      h('strong',null,photo.name),h('div',{style:{margin:'4px 0'}},photo.line),
      h('a',{href:photo.url,download:photo.skin+'-moment.png'},t('photo.save')),
      h('button',{type:'button',style:{...style,marginLeft:14},onClick:remove},t('photo.remove')),
      error && h('div',{role:'alert'},t('photo.removeFailed'))))
}
