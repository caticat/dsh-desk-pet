import {React,h} from './runtime.js'
import {store} from './state.js'

const now=()=>Math.floor(window.performance?.now?.()??Date.now())
const key=id=>'dsh-desk-pet.stats.'+id
const listeners=new Set()
const memory=new Map()
function read(id){
  if(memory.has(id))return memory.get(id)
  try {
    const record=JSON.parse(window.localStorage.getItem(key(id)))
    if(record && ['ms','pats','drags'].every(k=>Number.isSafeInteger(record[k]) && record[k]>=0))return record
  } catch { /* unavailable storage */ }
  return {ms:0,pats:0,drags:0}
}
function change(id,field,n){
  const record=read(id)
  record[field]+=n
  try{
    window.localStorage.setItem(key(id),JSON.stringify(record))
    memory.delete(id)
  }catch{memory.set(id,record)}
  for(const notify of listeners)notify()
}
export function countGesture(id,drag){
  if(store.get().settings.companionStats)change(id,drag?'drags':'pats',1)
}
let clock=null
export function clearStats(id){
  window.localStorage.removeItem(key(id))
  memory.delete(id)
  if(clock?.id===id)clock.since=now()
  for(const notify of listeners)notify()
}

export function useCompanionTime(id,enabled){
  React.useEffect(()=>{
    if(!enabled || !window.setInterval || document.hasFocus?.()===false)return
    const active=clock={id,since:now()}
    function flush(){
      if(clock!==active)return
      const timestamp=now()
      const elapsed=Math.min(30000,timestamp-active.since)
      active.since=timestamp
      if(elapsed>0)change(id,'ms',elapsed)
    }
    const timer=window.setInterval(flush,30000)
    window.addEventListener('pagehide',flush)
    return ()=>{
      window.clearInterval(timer)
      window.removeEventListener('pagehide',flush)
      flush()
      if(clock===active)clock=null
    }
  },[id,enabled])
}

export function Stats({id,name,t,enabled}){
  const [,refresh]=React.useState(0)
  const [confirm,setConfirm]=React.useState(false)
  const [failed,setFailed]=React.useState(false)
  React.useEffect(()=>{
    const notify=()=>refresh(n=>n+1)
    listeners.add(notify)
    return ()=>listeners.delete(notify)
  },[])
  const totals=React.useRef(null)
  React.useEffect(()=>{
    const section=totals.current?.closest?.('details')
    if(!section)return
    let timer
    function sync(){
      if(timer!=null)window.clearInterval(timer)
      timer=null
      if(!section.open || document.hidden){setConfirm(false);return}
      refresh(n=>n+1)
      if(enabled)timer=window.setInterval(()=>{if(clock?.id===id)refresh(n=>n+1)},1000)
    }
    section.addEventListener('toggle',sync)
    document.addEventListener('visibilitychange',sync)
    sync()
    return ()=>{
      if(timer!=null)window.clearInterval(timer)
      section.removeEventListener('toggle',sync)
      document.removeEventListener('visibilitychange',sync)
    }
  },[enabled,id])
  const record=read(id)
  if(!enabled && !record.ms && !record.pats && !record.drags)return null
  const seconds=Math.floor((record.ms+(clock?.id===id?Math.max(0,Math.min(30000,now()-clock.since)):0))/1000)
  const time=Math.floor(seconds/3600)+':'+String(Math.floor(seconds/60)%60).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
  return h('div',{className:'dp-actions'},
    h('span',{className:'dp-note',ref:totals,'data-action':'companion-totals'},name+' · '+t('hub.totals',{time,pats:record.pats,drags:record.drags})),
    h('button',{type:'button','data-action':'clear-stats',onClick:()=>{
      if(!confirm)return setConfirm(true)
      try{clearStats(id);setConfirm(false);setFailed(false)}catch{setFailed(true)}
    }},t(confirm?'hub.clearConfirm':'hub.clearStats')),
    confirm && h('button',{type:'button',onClick:()=>setConfirm(false)},t('skin.cancel')),
    (failed || memory.has(id)) && h('span',{role:'status'},t('v.temporary')))
}
