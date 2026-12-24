import {poseKeys} from './actions.js'

export const isRig = m => m?.renderer==='glb' || m?.renderer==='live2d'
const valid = (ok,what) => { if(!ok)throw Error('Invalid model: '+what) }
const pathOK = file => typeof file==='string' && file.length<=160 &&
  file.split('/').every(s=>/^[\w-][\w.-]*$/.test(s) && !s.includes('..') && !s.endsWith('.') &&
    !/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(s))
export function rigPlan(m){
  const {entry,files,clips,scale=1,offset=0}=m.model||{}
  const glb=m.renderer==='glb'
  valid(isRig(m) && pathOK(entry) && (glb?/\.glb$/:/\.model3\.json$/).test(entry),'entry')
  valid(pathOK(m.preview) && /\.png$/.test(m.preview),'preview')
  valid(Array.isArray(files) && files.length<=128 && files.includes(entry) &&
    files.every(f=>pathOK(f) && (glb?f===entry:/\.(moc3|png|[a-z]+3\.json)$/.test(f))),'file list')
  valid(new Set([...files,m.preview].map(s=>s.toLowerCase())).size===files.length+1,'duplicate')
  valid(Number.isFinite(scale) && scale>=0.25 && scale<=3 && Number.isFinite(offset) && Math.abs(offset)<=1,'framing')
  valid(clips && Object.hasOwn(clips,'idle-calm') && Object.entries(clips).every(([pose,id])=>poseKeys.includes(pose) &&
    typeof id==='string' && id.length<=96 && (glb?/^[\p{L}\d_ .-]+$/u:/^[\p{L}\d_ .-]+:\d{1,3}$/u).test(id)),'clips')
  return {entry,files,clips,scale,offset}
}

export function withPoster(m){
  if(!isRig(m))return m
  const model=rigPlan(m)
  return {...m,model,poses:Object.fromEntries(poseKeys.map(key=>[key,{body:m.preview}]))}
}

// Only a single embedded binary buffer. Reject references before any browser loader sees them.
function validateGLB(bytes,model){
  const u=i=>bytes.readUInt32LE(i)
  valid(bytes.length>=32 && u(0)===0x46546c67 && u(4)===2 && u(8)===bytes.length && u(16)===0x4e4f534a,'GLB header')
  const end=20+u(12)
  valid(end<=1048576 && end+8<=bytes.length && u(end+4)===0x004e4942 && end+8+u(end)===bytes.length,'GLB chunks')
  const doc=JSON.parse(bytes.toString('utf8',20,end),(key,v)=>{
    valid(!['uri','extensions','__proto__','constructor','prototype','sparse'].includes(key),'external or unsupported data')
    return v
  })
  valid(doc.asset?.version==='2.0' && doc.buffers?.length===1 && doc.buffers[0].byteLength<=u(end),'buffer')
  valid(doc.nodes?.length<=512 && doc.meshes?.length<=128 && (doc.animations||[]).length<=64 && (doc.skins||[]).every(s=>s.joints.length<=128),'complexity')
  let count=0
  for(const a of doc.accessors||[]){
    valid(Number.isSafeInteger(a.count) && a.count>0 && Number.isInteger(a.bufferView),'accessor')
    count+=a.count
  }
  valid(count<=1500000,'accessor budget')
  const seen=new Set()
  function node(i,depth){
    valid(depth<80 && Number.isInteger(i) && doc.nodes[i] && !seen.has(i),'node hierarchy')
    seen.add(i)
    for(const child of doc.nodes[i].children||[])node(child,depth+1)
  }
  valid(doc.scenes?.length===1,'single scene')
  for(const i of doc.scenes[0].nodes)node(i,0)
  for(const view of doc.bufferViews||[])valid(view.buffer===0 && Number.isInteger(view.byteLength) &&
    view.byteLength>0 && Number.isSafeInteger(view.byteOffset??0) && (view.byteOffset??0)>=0 &&
    (view.byteOffset??0)+view.byteLength<=u(end),'buffer view')
  let pixels=0
  for(const image of doc.images||[]){
    const view=doc.bufferViews[image.bufferView]
    valid(view && image.mimeType==='image/png','embedded PNG')
    pixels+=pngPixels(bytes.subarray(end+8+(view.byteOffset||0),end+8+(view.byteOffset||0)+view.byteLength))
  }
  valid(pixels<=8388608,'textures')
  for(const name of Object.values(model.clips))valid(doc.animations?.some(a=>a.name===name),'missing clip '+name)
}
function pngPixels(bytes){
  valid(bytes.length>=24 && bytes.readUInt32BE(0)===0x89504e47 && bytes.readUInt32BE(4)===0x0d0a1a0a,'PNG')
  const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20)
  valid(w>0 && h>0 && w<=4096 && h<=4096,'dimensions')
  return w*h
}
export function validateRig(m,read){
  const model=rigPlan(m)
  pngPixels(read(m.preview))
  if(m.renderer==='glb')return validateGLB(read(model.entry),model)
  const root=model.entry.slice(0,model.entry.lastIndexOf('/')+1)
  const json=f=>JSON.parse(read(f).toString('utf8'))
  const entry=json(model.entry),refs=entry.FileReferences
  valid(entry.Version===3 && refs && refs.Textures?.length>0,'Cubism 3+')
  const check=(f,suffix)=>{
    valid(pathOK(f) && f.endsWith(suffix) && model.files.includes(root+f),'missing '+f)
    return read(root+f)
  }
  valid(check(refs.Moc,'.moc3').toString('ascii',0,4)==='MOC3','moc3')
  let pixels=0
  for(const t of refs.Textures)pixels+=pngPixels(check(t,'.png'))
  valid(pixels<=16777216,'textures')
  for(const k of ['Physics','Pose','UserData','DisplayInfo'])if(refs[k])check(refs[k],'.json')
  for(const e of refs.Expressions||[])check(e.File,'.exp3.json')
  for(const list of Object.values(refs.Motions||{}))for(const motion of list){
    valid(!motion.Sound,'audio')
    check(motion.File,'.motion3.json')
  }
  for(const value of Object.values(model.clips)){
    const [group,i]=value.split(':')
    valid(refs.Motions?.[group]?.[Number(i)],'missing motion '+value)
  }
  for(const f of model.files){
    valid(f===model.entry || !f.endsWith('.model3.json'),'extra entry')
    if(f.endsWith('.json'))json(f)
  }
}
