import {matchesArtwork} from './image-format.js'
import {readLimited} from './skin-files.js'

// Only the local Host operator can choose a destination or supply credentials.
// A companion package and the renderer cannot override the endpoint or prompt.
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

const scenes={
  morning:'enjoying sunlight by an open window with breakfast',
  book:'reading a favorite book in a tiny library',
  work:'organizing ideas at a desk with a laptop and notebooks',
  rest:'taking a nap under a soft blanket',
  clouds:'watching clouds from a balcony',
  stars:'stargazing from a rooftop',
  dream:'planning tomorrow in a cozy room',
  music:'playing music at a piano in a practice room',
  tea:'enjoying a tea break at a cafe',
  sketch:'sketching in a notebook by a window',
  snack:'enjoying a colorful pastry at a bakery'
}
const moods={playful:'playful and curious',focused:'focused and absorbed',quiet:'calm and gentle'}
const lights=['soft morning sunshine','bright afternoon daylight','warm sunset','gentle nighttime lamplight']
const busy=new Set()

export async function generatePhoto(service,request,activeModel,signal,transport=fetch){
  const {mode,key,profile,period,reference}=request
  const model=mode==='auto'?activeModel:mode==='custom'?request.model:null
  if(!service?.models.includes(model))return null
  if(!Object.hasOwn(scenes,key) || !Object.hasOwn(moods,profile) || !Number.isInteger(period) || !lights[period] ||
      typeof reference!=='string' || reference.length>3000000)throw Error('invalid')
  const bytes=Buffer.from(reference,'base64')
  if(!matchesArtwork('ref.png',bytes) || bytes.readUInt32BE(16)!==720 || bytes.readUInt32BE(20)!==530)throw Error('invalid')
  const prompt='Create a single candid illustrated snapshot of the exact same companion as in the reference. Preserve silhouette, facial features, colors, proportions, clothing, accessories and art style. Recompose the pose and setting. No writing, borders, captions or extra characters. Scene: '+scenes[key]+'. Mood: '+moods[profile]+'. Lighting: '+lights[period]+'.'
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

export async function photoRoute(req,res,sendJson,resolveModel){
  if(req.headers?.['x-dsh-desk-pet']!=='photo' || req.headers?.['sec-fetch-site']==='cross-site')
    return sendJson(res,403,{error:'forbidden'})
  const service=imageService()
  if(req.method==='GET')return sendJson(res,200,{models:service?.models||[],origin:service?.endpoint.origin})
  if(req.method!=='POST' || !service)return sendJson(res,400,{error:'unavailable'})
  let owner
  const controller=new AbortController()
  const stop=()=>controller.abort()
  const timer=setTimeout(stop,120000)
  res.once?.('close',stop)
  try{
    const input=JSON.parse((await readLimited(req,3100000)).toString('utf8'))
    if(input.origin!==service.endpoint.origin || typeof input.skin!=='string' || busy.has(input.skin))throw Error('busy')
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
