// All frames share a square canvas. Keep a standalone cover for store thumbnails.
function png(canvas) {
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob ?
    resolve(new File([blob],'frames.png',{type:'image/png'})):reject(Error('maker.canvas')),'image/png'))
}

export async function framesFrom(files,bounds) {
  if(!files.length || files.length>32)throw Error('maker.canvas')
  const canvas=document.createElement('canvas')
  let size,count,first,still,shift=false
  for(const [i,file] of files.entries()){
    if(!/\.(png|gif|webp)$/i.test(file.name)||file.size>4194304)throw Error('skin.limits')
    const url=URL.createObjectURL(file)
    try {
      const img=new Image()
      img.src=url
      await img.decode()
      const n=img.naturalWidth/img.naturalHeight
      if(!Number.isInteger(n)||n<1||n>32||files.length>1 && n!==1||i && img.naturalHeight!==size)throw Error('maker.canvas')
      size=img.naturalHeight
      count=Math.max(n,files.length)
      if(count===1) {
        const box=bounds(img)
        if(box?.height<=0)throw Error('maker.canvas')
        return {file,size,box}
      }
      if(count*size>32767 || count*size*size>32000000)throw Error('skin.limits')
      if(!i){canvas.width=size*count;canvas.height=size}
      const frame=document.createElement('canvas')
      frame.width=frame.height=size
      for(let j=0;j<n;j++){
        const ctx=frame.getContext('2d')
        ctx.clearRect(0,0,size,size)
        ctx.drawImage(img,j*size,0,size,size,0,0,size,size)
        const box=bounds(frame)
        if(!box || box.height<=0)throw Error('maker.canvas')
        if(!first){first=box;still=await png(frame)}
        if(box.edge || Math.abs(box.bottom-first.bottom)>13 || Math.abs(box.center-first.center)>13 || Math.abs(box.height-first.height)>first.height*.2)shift=true
        canvas.getContext('2d').drawImage(frame,(i+j)*size,0)
      }
    } finally {URL.revokeObjectURL(url)}
  }
  const file=await png(canvas)
  if(file.size>4194304)throw Error('skin.limits')
  return {file,size,still,box:{...first,shift},clip:{layer:'body',frames:count,fps:8}}
}

export async function fromInstalled(skin,bounds) {
  const art={},cache=new Map(),decoded=new Map()
  async function load(src) {
    if(!cache.has(src)){
      const res=await window.fetch(src)
      if(!res.ok)throw Error()
      cache.set(src,new File([await res.blob()],src.split('?')[0].split('/').pop()))
    }
    return cache.get(src)
  }
  for(const [key,{body,...rest}] of Object.entries(skin.poses)){
    const file=await load(body)
    if(!decoded.has(file))decoded.set(file,await framesFrom([file],bounds))
    const item={...decoded.get(file)}
    item.file=file
    item.clip=skin.motion?.strips?.[key]
    item.layers={}
    for(const [layer,src] of Object.entries(rest))item.layers[layer]=await load(src)
    art[key]=item
  }
  const motion=skin.motion||{}
  return {art,draft:skin.speech||{},meta:{id:'',zh:skin.name?.zh||'',en:skin.name?.en||'',
    reactions:motion.reactions,pastimes:motion.pastimes,personality:motion.personality||'playful',effects:motion.effects,sequences:motion.sequences,bindings:motion.bindings,
    persona:skin.persona,overhang:skin.overhang,motion,preview:skin.thumbUrl?await load(skin.thumbUrl):undefined}}
}
