// A decoded sheet is about 25 MiB. Share it across the overlay and preview,
// retaining only the active clip per player. Frame transitions use a 192px copy.
const sheets=new Map()
export function acquireSheet(url){
  let entry=sheets.get(url)
  if(!entry){
    const image=new Image()
    entry={image,refs:0,bitmap:null}
    sheets.set(url,entry)
    image.src=url
    entry.ready=(async()=>{
      await image.decode()
      if(!entry.refs)return
      if(image.naturalWidth!==2880 || image.naturalHeight!==2304)throw Error('Invalid animation sheet')
      const bitmap=window.createImageBitmap?await window.createImageBitmap(image):image
      entry.image=null
      if(!entry.refs){bitmap.close?.();return}
      entry.bitmap=bitmap
    })()
  }
  entry.refs++
  let released=false
  return {
    ready:entry.ready,
    get bitmap(){return entry.bitmap},
    release(){
      if(released)return
      released=true
      if(--entry.refs)return
      sheets.delete(url)
      entry.image?.removeAttribute('src')
      entry.bitmap?.close?.()
      entry.bitmap=null
    }
  }
}

export function recordedPlayer(canvas,root,revision,failed){
  canvas.width=canvas.height=192
  const ctx=canvas.getContext('2d')
  const previousFrame=document.createElement('canvas')
  previousFrame.width=previousFrame.height=192
  const copy=previousFrame.getContext('2d')
  let clip,lease,timeout,previous,elapsed=0,lastIndex=-1,patTime=0,lastPat,fade=0,fading=false
  function select(key){
    const name=key.split(':')[0]
    if(!/^(Idle|Think|Read|Rush|Type|Sleep)$/.test(name))throw Error('Unknown animation')
    const url=new URL('recorded/'+name+'.webp',root)
    url.searchParams.set('v',revision)
    clearTimeout(timeout)
    lease?.release()
    clip=key
    const active=lease=acquireSheet(url.href)
    timeout=setTimeout(failed,15000)
    active.ready.then(()=>{
      if(lease===active)clearTimeout(timeout)
    },()=>{if(lease===active)failed()})
  }
  return {
    frame(key,dt,{pose,reaction}){
      if(clip!==key)select(key)
      const sheet=lease.bitmap
      if(!sheet)return null
      const changed=previous!==key
      if(previous && changed){
        copy.clearRect(0,0,192,192)
        copy.drawImage(canvas,0,0)
        fade=.12
      }else fade=Math.max(0,fade-dt)
      elapsed=changed?0:(elapsed+dt)%6
      if(lastPat!==reaction)patTime=0
      lastPat=reaction
      patTime=pose==='petted'?patTime+dt:0
      // Idle closes its eyes at 1.65–1.75s.
      const index=pose==='petted' && key==='Idle:0' && patTime<.58 ? 51 : Math.round(elapsed*30)%180
      if(!changed && index===lastIndex && !fade && !fading)return
      previous=key
      lastIndex=index
      fading=fade>0
      ctx.clearRect(0,0,192,192)
      ctx.globalAlpha=1-fade/.12
      ctx.drawImage(sheet,index%15*192,Math.floor(index/15)*192,192,192,0,0,192,192)
      if(fade){
        ctx.globalCompositeOperation='lighter'
        ctx.globalAlpha=fade/.12
        ctx.drawImage(previousFrame,0,0)
        ctx.globalCompositeOperation='source-over'
      }
      ctx.globalAlpha=1
      return fade>0
    },
    dispose(){
      clearTimeout(timeout)
      lease?.release()
      lease=null
    }
  }
}
