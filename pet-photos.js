import {matchesArtwork} from './image-format.js'
import {readLimited} from './skin-files.js'

// Environment settings remain available when no explicit service is saved.
export function imageService(env=process.env){
  const key=env.DSH_PET_IMAGE_API_KEY?.trim()
  const models=[...new Set((env.DSH_PET_IMAGE_MODELS||'').split(',').map(s=>s.trim())
    .filter(s=>/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,119}$/.test(s)))]
  if(!key || !models.length)return null
  try{
    const endpoint=new URL(env.DSH_PET_IMAGE_BASE_URL||'https://api.openai.com/v1')
    if(endpoint.username || endpoint.password || endpoint.search || endpoint.hash ||
      endpoint.protocol!=='https:' && !(endpoint.protocol==='http:' && ['localhost','127.0.0.1','[::1]'].includes(endpoint.hostname)))return null
    endpoint.pathname=endpoint.pathname.replace(/\/+$/,'')+'/images/edits'
    return {endpoint,key,models}
  }catch{return null}
}

import {photoPrompt} from './photo-prompt.js'
const busy=new Set()

export async function generatePhoto(service,request,activeModel,signal,transport=fetch){
  const {mode,reference}=request
  const model=mode==='auto'?activeModel:mode==='custom'?request.model:null
  if(!service?.models.includes(model))return null
  if(typeof reference!=='string' || reference.length>3000000)throw Error('invalid')
  const bytes=Buffer.from(reference,'base64')
  if(!matchesArtwork('ref.png',bytes) || bytes.readUInt32BE(16)!==720 || bytes.readUInt32BE(20)!==530)throw Error('invalid')
  const prompt=photoPrompt(request)
  const form=new FormData()
  form.set('model',model)
  form.set('prompt',prompt)
  form.set('n','1')
  form.set('image',new Blob([bytes],{type:'image/png'}),'companion.png')
  const response=await transport(service.endpoint,{method:'POST',headers:{Authorization:'Bearer '+service.key},
    body:form,redirect:'error',signal})
  if(!response.ok){await response.body?.cancel();throw Error('provider')}
  const data=JSON.parse((await readLimited(response.body,12*1024*1024)).toString('utf8'))
  const encoded=data?.data?.[0]?.b64_json
  if(typeof encoded!=='string')throw Error('image')
  const png=Buffer.from(encoded,'base64')
  if(!matchesArtwork('result.png',png) || ![16,20].every(i=>png.readUInt32BE(i)>0 && png.readUInt32BE(i)<=4096))throw Error('image')
  return png.toString('base64')
}

const recordId='dsh-desk-pet/image-service'

// Accept credentials only via a configured provider's own, fixed base URL.
// Renderer input can select its ID, never a credential reference or redirect.
export async function providerOptions(ctx){
  const entries=[]
  try{
    const directory=await ctx.get('llm')?.listConfigurableProviders?.()
    if(!directory?.length)return entries
    const forms=await ctx.get('settings')?.describe?.({redactSecrets:true})
    for(const item of directory){
      if(item.error || !item.settingsNs || !Array.isArray(item.settingsPath))continue
      let config=forms?.find(f=>f.ns===item.settingsNs)?.value
      for(const part of item.settingsPath)config=config && Object.hasOwn(config,part)?config[part]:null
      const ref=config?.apiKeyEnv
      if(typeof config?.baseURL!=='string' || !ref || typeof ref!=='string' || !URL.canParse(config.baseURL))continue
      const base=config.baseURL.replace(/\/+$/,'')
      const url=new URL(base)
      if(url.protocol!=='https:' || url.username || url.password || url.search || url.hash)continue
      const models=(Array.isArray(config.models)?config.models:[]).map(m=>typeof m==='string'?m:m?.id)
        .filter(m=>typeof m==='string' && /image|seedream|flux|dall-e|imagen/i.test(m))
      entries.push({provider:item.provider,base,ref,models})
    }
  }catch{ /* Optional DSH configuration APIs. */ }
  return entries
}

function fromConfig(config,key){
  if(!config?.base || typeof config.models!=='string')return null
  return imageService({DSH_PET_IMAGE_BASE_URL:config.base,DSH_PET_IMAGE_MODELS:config.models,DSH_PET_IMAGE_API_KEY:key})
}

async function configure(ctx,input){
  const credentials=ctx.get('credentials')
  if(input.op==='clear')return credentials.deleteRecord(recordId)
  if(input.op!=='save')throw Error()
  const models=input.models?.trim()
  const provider=input.provider||''
  const selected=provider && (await providerOptions(ctx)).find(p=>p.provider===provider)
  const base=provider?selected?.base:input.base?.trim().replace(/\/+$/,'')
  const token=provider?'':input.token?.trim()
  const service=fromConfig({base,models},provider?'configured':token)
  if(!service || service.models.length!==models.split(',').length || service.models.length>32)throw Error()
  await credentials.modifyRecord(recordId,async()=>({kind:'grant',payload:{base,models,provider,token}}))
}

async function photoConnection(ctx,describe){
  const credentials=ctx?.get?.('credentials')
  const config=(await credentials?.readRecord?.(recordId))?.payload
  const providers=describe || config?.provider ? await providerOptions(ctx):[]
  const source=config?.provider && providers.find(p=>p.provider===config.provider && p.base===config.base)
  let service
  if(!config)service=imageService()
  else if(config.provider){
    if(source)service=fromConfig(config,describe?'configured':(await credentials.resolve(source.ref))?.value)
  }else service=fromConfig(config,config.token)
  if(!describe)return service
  return {
    models:service?.models||[],origin:service?.endpoint.origin,
    base:config?.base,provider:config?.provider,configured:!!config,
    writable:!!(credentials?.modifyRecord && credentials?.readRecord && credentials?.deleteRecord),
    providers:providers.map(({provider,base,models})=>({provider,base,models}))
  }
}

export async function photoRoute(req,res,sendJson,resolveModel,ctx){
  if(req.headers?.['x-dsh-desk-pet']!=='photo' || req.headers?.['sec-fetch-site']==='cross-site')
    return sendJson(res,403,{error:'forbidden'})
  const {origin,host}=req.headers
  if(origin && origin!=='https://'+host && origin!=='http://'+host)return sendJson(res,403,{error:'origin'})
  if(req.method==='GET' || req.method==='PUT'){
    try{
      if(req.method==='PUT')await configure(ctx,JSON.parse((await readLimited(req,16384)).toString('utf8')))
      return sendJson(res,200,await photoConnection(ctx,true))
    }catch{return sendJson(res,400,{error:'configuration'})}
  }
  if(req.method!=='POST')return sendJson(res,405,{error:'method'})
  let owner
  const controller=new AbortController()
  const stop=()=>controller.abort()
  const timer=setTimeout(stop,120000)
  res.once?.('close',stop)
  try{
    const input=JSON.parse((await readLimited(req,3100000)).toString('utf8'))
    const service=await photoConnection(ctx,false)
    if(!service || input.origin!==service.endpoint.origin || typeof input.skin!=='string' || busy.has(input.skin))throw Error('busy')
    busy.add(input.skin)
    owner=input.skin
    const active=await resolveModel(input)
    const png=await generatePhoto(service,input,active,controller.signal)
    sendJson(res,200,{png})
  }catch{
    if(!res.destroyed)sendJson(res,400,{error:'unavailable'})
  }finally{
    clearTimeout(timer)
    res.off?.('close',stop)
    if(owner!==undefined)busy.delete(owner)
  }
}
