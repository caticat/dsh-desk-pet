import {React} from './runtime.js'
import {store,writeSettings} from './state.js'
import {layersOf,routeBase,skinMeta} from './skins.js'
import {spriteLayers} from '../../actions.js'
import {hostRequest} from './deadline.js'

const post=(op,id,extra={})=>hostRequest(routeBase()+'/desktop',{
  method:'POST',headers:{'content-type':'application/json','x-dsh-desk-pet':'desktop'},
  body:JSON.stringify({op,id,...extra}),keepalive:op==='close'
})
const close=id=>{if(id)post('close',id).catch(()=>{})}
export function placement(snapshot){
  return snapshot.desktopId || snapshot.desktopPending?'desktop':snapshot.settings.snapToSurface?'composer':'free'
}
export async function place(mode){
  const {desktopId,desktopPending}=store.get()
  if(desktopPending || desktopId && mode==='desktop')return
  if(mode!=='desktop'){
    close(desktopId)
    store.put({desktopId:null,desktopError:null})
    writeSettings(mode==='composer'?{snapToSurface:true,x:null,y:null}:{snapToSurface:false})
    return
  }
  store.put({desktopPending:true,desktopError:null})
  try{
    const response=await post('open')
    if(!response.ok)throw Error(response.status===409?'place.busy':'place.failed')
    const {id}=await response.json()
    if(!id)throw Error()
    if(!store.get().desktopPending)return close(id)
    store.put({desktopId:id})
  }catch(e){store.put({desktopError:e.message==='place.busy'?e.message:'place.failed'})}
  finally{store.put({desktopPending:false})}
}

async function picture(skin,pose){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  const meta=skinMeta(skin)
  const layers=layersOf(skin,pose)||{body:meta?.thumbUrl}
  if(!layers.body)throw Error()
  for(const [key] of spriteLayers){
    if(!layers[key] || key==='blink')continue
    const image=new Image()
    image.src=layers[key]
    await image.decode()
    const tile=Math.min(image.naturalWidth,image.naturalHeight)
    ctx.drawImage(image,0,0,tile,tile,0,0,256,256)
  }
  return canvas.toDataURL().split(',')[1]
}

export function useDesktop(snapshot,skin,pose,size,animate,revision){
  const id=snapshot.desktopId
  const hidden=!!snapshot.hide
  function fail(){
    if(store.get().desktopId!==id)return
    close(id)
    store.put({desktopId:null,desktopError:'place.closed'})
  }
  React.useEffect(()=>{
    if(!id)return
    let active=true,pending=false
    const timer=window.setInterval(async()=>{
      if(pending)return
      pending=true
      try{if(!(await post('ping',id)).ok && active)fail()}
      catch{if(active)fail()}finally{pending=false}
    },5000)
    function leave(){close(id);store.put({desktopId:null})}
    window.addEventListener('pagehide',leave)
    return ()=>{
      active=false
      window.clearInterval(timer)
      window.removeEventListener('pagehide',leave)
    }
  },[id])
  React.useEffect(()=>{
    if(!id)return
    let active=true
    const timer=window.setTimeout(async()=>{
      try{
        const image=hidden?'':await picture(skin,pose)
        if(active && !(await post('frame',id,{image,size,hidden,animate})).ok && active)fail()
      }catch{if(active)fail()}
    },60)
    return ()=>{active=false;window.clearTimeout(timer)}
  },[id,skin,pose,size,animate,hidden,revision])
}
export function releaseDesktop(){
  close(store.get().desktopId)
  store.put({desktopPending:false,desktopId:null})
}
