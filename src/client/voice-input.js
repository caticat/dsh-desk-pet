import {routeBase} from './skins.js'
import {languages} from './voice-profile.js'
import {voiceApi,voiceHeaders} from './model-voice.js'
import {owner,serialized} from './voice-links.js'

const model='zipformer-zh-int8'
const key='dsh-desk-pet.input.v1'
export function inputSettings(strict=false){
  let raw
  try{raw=JSON.parse(window.localStorage.getItem(key))}catch(e){if(strict)throw e}
  return {
    local:raw?.local===true,language:Object.hasOwn(languages,raw?.language)?raw.language:'',
    device:typeof raw?.device==='string'?raw.device:'',
    sensitivity:[1,2,3].includes(raw?.sensitivity)?raw.sensitivity:2,
    hold:raw?.hold===true,barge:raw?.barge===true
  }
}
function sync(local,requireInstalled=false){
  return voiceApi('sync',{model,owner:owner(),users:local?['input']:[],requireInstalled})
}
export function inputPack(op,signal){
  if(op==='install')return voiceApi('install',{model},signal)
  return serialized(async()=>{
    const local=inputSettings(true).local
    const {other}=await sync(local)
    if(op==='remove'&&(local||other||inputSettings(true).local))throw Error('inUse')
    return {...await voiceApi(op,{model,owner:owner()}),other}
  })
}
export async function saveInput(settings){
  function persist(){
    window.localStorage.setItem(key,JSON.stringify(settings))
    window.dispatchEvent(new Event('dpet-input'))
  }
  if(!window.navigator?.locks&&!settings.local&&!inputSettings(true).local)return persist()
  await serialized(async()=>{
    const previous=inputSettings(true)
    if(settings.local)await sync(true,true)
    persist()
    if(previous.local&&!settings.local)await sync(false)
  })
}

export function micError(error){
  const type=error?.error||error?.name
  if(['not-allowed','NotAllowedError','SecurityError'].includes(type))return 'mic.denied'
  if(['audio-capture','NotFoundError','OverconstrainedError'].includes(type))return 'mic.missing'
  if(['NotReadableError','AbortError'].includes(type))return 'mic.busy'
  if(type==='network'||type==='service-not-allowed')return 'mic.network'
  if(type==='language-not-supported')return 'mic.unsupported'
  if(type==='no-speech')return 'stage.silence'
  return 'stage.noMic'
}

// Mono audio stays in memory until a local recognition request. No microphone
// handles are shared between turns. A late permission grant must also be closed.
export function capture(settings,{level,ready,failed,complete,partial,onSpeech,processing,manual=false}){
  const controller=new AbortController()
  const {signal}=controller
  let stream,context,node,source,stopped=false,frames=[],size=0,voiced=0,quiet=0,speech=false
  let nextPartial=48000,preview=null,meterTime=0
  const threshold=[0,.04,.018,.008][settings.sensitivity]
  function release(){
    if(node){
      if(node.port){node.port.onmessage=null;node.port.close()}
      else node.onaudioprocess=null
      node.disconnect()
    }
    source?.disconnect()
    stream?.getTracks().forEach(track=>track.stop())
    context?.close().catch(()=>{})
    stream=context=node=source=null
  }
  function abort(){
    controller.abort()
    stopped=true
    release()
    frames=[]
  }
  async function transcribe(){
    const response=await window.fetch(routeBase()+'/voice',{method:'POST',
      headers:voiceHeaders('audio/pcm'),
      body:new Blob(frames),signal,redirect:'error',mode:'same-origin'})
    if(!response.ok)throw Error('recognition')
    const {text}=await response.json()
    return typeof text==='string'?text:''
  }
  async function finish(){
    if(stopped)return
    stopped=true
    release()
    if(!speech){frames=[];complete('');return}
    processing?.()
    try{
      await preview
      if(signal.aborted)return
      const text=await transcribe()
      if(!signal.aborted)complete(text)
    }catch{if(!signal.aborted)failed('mic.failed')}
    finally{frames=[]}
  }
  function process(samples){
    if(stopped)return
    let power=0
    const pcm=new Int16Array(samples.length)
    for(let i=0;i<samples.length;i++){
      power+=samples[i]*samples[i]
      pcm[i]=Math.max(-32768,Math.min(32767,Math.round(samples[i]*32767)))
    }
    const rms=Math.sqrt(power/samples.length)
    if(performance.now()-meterTime>=80){
      meterTime=performance.now()
      level(Math.min(100,Math.round(rms*600)))
    }
    if(!speech&&size>=9600)size-=frames.shift().length
    frames.push(pcm)
    size+=pcm.length
    if(rms>=threshold){
      quiet=0
      voiced+=pcm.length
      if(!speech&&voiced>=(onSpeech?4800:1600)){
        speech=true
        onSpeech?.()
      }
    }else{
      quiet+=pcm.length
      if(quiet>1600)voiced=0
    }
    if(size>=44*16000||(!manual&&speech&&quiet>=14400)){finish();return}
    if(partial&&speech&&!preview&&size>=nextPartial){
      nextPartial=size+48000
      preview=transcribe().then(text=>{if(!stopped&&text)partial(text)}).catch(()=>{}).finally(()=>{preview=null})
    }
  }
  async function open(){
    try{
      if(window.location.origin!=='dsh-app://app'&&!['localhost','127.0.0.1','[::1]'].includes(window.location.hostname)){
        failed('stage.packUnavailable')
        return
      }
      const audio={echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}
      if(settings.device)audio.deviceId={exact:settings.device}
      const media=await navigator.mediaDevices.getUserMedia({audio,video:false})
      if(stopped){media.getTracks().forEach(track=>track.stop());return}
      stream=media
      stream.getAudioTracks()[0].onended=()=>{if(!stopped){abort();failed('mic.missing')}}
      context=new AudioContext({sampleRate:16000})
      await context.resume()
      if(stopped)return
      source=context.createMediaStreamSource(stream)
      // Prefer a worklet; embedded pages may forbid blob modules via CSP.
      if(context.audioWorklet){
        const url=URL.createObjectURL(new Blob([`registerProcessor('dpet-pcm',class extends AudioWorkletProcessor{
          constructor(){super();this.block=new Float32Array(512);this.used=0}
          process(inputs){
            const samples=inputs[0]?.[0]
            if(samples)for(const sample of samples){
              this.block[this.used++]=sample
              if(this.used===this.block.length){this.port.postMessage(this.block);this.used=0}
            }
            return true
          }
        })`],{type:'text/javascript'}))
        try{
          await context.audioWorklet.addModule(url)
          if(stopped)return
          node=new AudioWorkletNode(context,'dpet-pcm')
          node.port.onmessage=e=>process(e.data)
        }catch{}finally{URL.revokeObjectURL(url)}
      }
      if(stopped)return
      if(!node){
        node=context.createScriptProcessor(1024,1,1)
        node.onaudioprocess=e=>process(e.inputBuffer.getChannelData(0))
      }
      source.connect(node)
      node.connect(context.destination) // Both processors output silence.
      ready?.()
    }catch(e){if(!stopped){abort();failed(micError(e))}}
  }
  open()
  return {abort,stop:finish}
}
