import {routeBase} from './skins.js'
import {hostRequest} from './deadline.js'
import {photoPrompt} from '../../photo-prompt.js'

// Optional same-origin adapter. Never import another plugin's executable code.
const path=part=>routeBase().replace(/\/dsh-desk-pet$/,'')+'/plugins/dsh-image-gen/'+part

export function studioChoices(data){
  if(!Array.isArray(data?.providers))return []
  return data.providers.flatMap(p=>{
    if(!p?.configured || !p.supportsEditing || !p.provider || !p.defaultQuality || !p.defaultRatio)return []
    const active=p.provider===data.activeProvider && (p.channel||'')===(data.activeChannel||'')
    const primary=p.editModel||p.model
    const models=p.editModel?[p.editModel]:[p.model,...(p.modelOptions||[]).map(o=>o.value)]
    return [...new Set(models)].filter(Boolean).map(model=>({
      source:JSON.stringify([p.provider,p.channel||'',model]),
      name:(p.label||p.provider)+' · '+model,model,primary:model===primary,active,profile:p
    }))
  }).sort((a,b)=>Number(b.active)-Number(a.active))
}

export async function studioCatalog(){
  try{
    const res=await hostRequest(path('studio'),{headers:{accept:'application/json'},redirect:'error'})
    return res.ok?studioChoices(await res.json()):[]
  }catch{return []}
}

export async function studioPhoto(scene,reference,signal){
  const choices=await studioCatalog()
  const choice=choices.find(c=>c.source===scene.prefs.source)
  if(!choice || signal.aborted)return null
  const {model,profile:p}=choice
  const post=(part,body)=>window.fetch(path(part),{signal,method:'POST',redirect:'error',
    headers:{'content-type':'application/json'},body:JSON.stringify(body)})
  const res=await post('studio',{mode:'edit',provider:p.provider,channel:p.channel,
    model,prompt:photoPrompt(scene),ratio:p.defaultRatio,quality:p.defaultQuality,
    resolution:p.defaultResolution,generationQuality:p.defaultGenerationQuality,count:1,
    reference:{mediaType:'image/png',data:reference,name:'companion.png'}})
  if(!res.ok)return null
  const result=await res.json()
  if(result.error || !result.attachment)return null
  const image=await post('image',{attachment:result.attachment})
  if(!image.ok || Number(image.headers.get('content-length'))>12582912)return null
  const blob=await image.blob()
  if(blob.size>12582912 || !['image/png','image/jpeg','image/webp'].includes(blob.type))return null
  const bitmap=await createImageBitmap(blob)
  try{
    if(signal.aborted || bitmap.width>4096 || bitmap.height>4096)return null
    const canvas=document.createElement('canvas')
    canvas.width=bitmap.width
    canvas.height=bitmap.height
    canvas.getContext('2d').drawImage(bitmap,0,0)
    return canvas.toDataURL('image/png')
  }finally{bitmap.close()}
}
