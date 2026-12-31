import {routeBase} from './skins.js'

export const modelId='xiao-ya-int8'
export function voiceHeaders(type){
  return {'content-type':type,'x-dsh-desk-pet':window.location.origin==='dsh-app://app'?'voice-app':'voice'}
}
export async function voiceApi(op,params={},signal){
  const response=await window.fetch(routeBase()+'/voice',{method:'POST',
    signal:signal||AbortSignal.timeout(op==='install'?420000:10000),
    headers:voiceHeaders('application/json'),redirect:'error',mode:'same-origin',
    body:JSON.stringify({op,model:modelId,...params})})
  if(response.status===409)throw Error((await response.json()).inUse?'inUse':'busy')
  if(!response.ok)throw Error('failed')
  if(op==='render')return response.blob()
  const data=await response.json()
  if(typeof data.installed!=='boolean')throw Error()
  return data
}

// Adapt a single generated WAV to the same lifecycle as a Web Speech utterance.
export function offlineUtterance(text){
  const controller=new AbortController()
  const audio=new Audio()
  let url
  function release(){
    controller.abort()
    audio.onended=audio.onerror=null
    audio.pause()
    if(url)URL.revokeObjectURL(url)
    url=null
  }
  const utter={
    cancel:release,
    async speak(){
      try{
        const blob=await voiceApi('render',{text,rate:utter.rate},controller.signal)
        if(controller.signal.aborted)return
        url=URL.createObjectURL(blob)
        audio.src=url
        audio.volume=utter.volume
        audio.onended=()=>{release();utter.onend()}
        audio.onerror=()=>{release();utter.onerror()}
        await audio.play()
        if(!controller.signal.aborted)utter.onstart()
      }catch{
        if(!controller.signal.aborted){release();utter.onerror()}
      }
    }
  }
  return utter
}
