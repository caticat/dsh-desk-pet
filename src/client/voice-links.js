import {savedVoices,store,writeSettings} from './state.js'
import {modelId,voiceApi} from './model-voice.js'

export function voiceUsers(voices){
  return Object.keys(voices).filter(id=>voices[id]?.model===modelId)
}

const key='dsh-desk-pet.voice-owner'
export function owner(){
  let value=window.localStorage.getItem(key)
  if(!value){
    value=window.crypto.randomUUID()
    window.localStorage.setItem(key,value)
  }
  return value
}
export function serialized(task){
  const locks=window.navigator?.locks
  if(!locks)return Promise.reject(Error('unverified'))
  return locks.request(key,task)
}
function sync(users,requireInstalled=false){
  return voiceApi('sync',{owner:owner(),users,requireInstalled})
}

export function voiceStatus(remove=false){
  return serialized(async()=>{
    if(store.get().unsaved)throw Error('unverified')
    const users=[...new Set([...voiceUsers(savedVoices()),...voiceUsers(store.get().settings.voices)])]
    if(remove && users.length)throw Error('inUse')
    const {other}=await sync(users)
    if(remove){
      if(other||voiceUsers(savedVoices()).length)throw Error('inUse')
      return voiceApi('remove',{owner:owner()})
    }
    return {...await voiceApi('status'),other,users}
  })
}

// Claim additions before committing. Release old claims only after a successful
// write. A crash or network failure can leave an extra claim, never a lost one.
export async function saveVoicePatch(makePatch,requireInstalled=false){
  if(!window.navigator?.locks){
    const previous=savedVoices()
    const patch=makePatch(previous)
    if(!voiceUsers(previous).length&&!voiceUsers(patch.voices).length)return writeSettings(patch)
    throw Error('unverified')
  }
  return serialized(async()=>{
    const previous=savedVoices()
    const patch=makePatch(previous)
    const before=voiceUsers(previous)
    const after=voiceUsers(patch.voices)
    const additions=after.some(id=>!before.includes(id))
    if(additions||requireInstalled)await sync([...new Set([...before,...after])],requireInstalled)
    const ok=writeSettings(patch)
    if(ok && before.some(id=>!after.includes(id)))await sync(after)
    return ok
  })
}
