import {recordedSheet} from '../../actions.js'

// One row is half a second at 30 fps. The overlay and previews share decoded pixels.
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
      if(image.naturalWidth!==2880 || image.naturalHeight%192 || image.naturalHeight<192 || image.naturalHeight>2304)throw Error('Invalid animation sheet')
      entry.frames=image.naturalHeight/192*15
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
    get frames(){return entry.frames},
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
  let clip,lease,timeout,previous,elapsed=0,lastIndex=-1,fade=0,transition=.12,fading=false
  let spare,expiry,prefetch
  function acquire(key){
    const name=recordedSheet(key)
    if(!name)throw Error('Unknown animation')
    const url=new URL('recorded/'+name,root)
    url.searchParams.set('v',revision)
    return acquireSheet(url.href)
  }
  function evict(){
    clearTimeout(expiry)
    clearTimeout(prefetch)
    prefetch=null
    spare?.lease.release()
    spare=null
  }
  function keep(key,entry){
    spare={key,lease:entry}
    expiry=setTimeout(evict,4000)
  }
  function select(key,quality,main){
    // Take a warm lease before dropping the old one. Never keep a third clip.
    const hit=spare?.key===key?spare.lease:null
    if(hit)spare=null
    evict()
    clearTimeout(timeout)
    if(main && quality!=='eco' && lease?.bitmap)keep(clip,lease)
    else lease?.release()
    clip=key
    const active=lease=hit||acquire(key)
    timeout=setTimeout(failed,15000)
    active.ready.then(()=>{
      if(lease!==active)return
      clearTimeout(timeout)
      // Only predict the paired work action after a sustained high-quality session.
      const next=key==='Read:0'?'Type:0':key==='Type:0'?'Read:0':null
      if(main && quality==='high' && next && spare?.key!==next){
        prefetch=setTimeout(()=>{
          evict()
          const predicted=acquire(next)
          keep(next,predicted)
          predicted.ready.catch(()=>{if(spare?.lease===predicted)evict()})
        },650)
      }
    },()=>{if(lease===active)failed()})
  }
  return {
    frame(key,dt,{quality,main}){
      if(clip!==key)select(key,quality,main)
      if(quality==='eco' && (spare || prefetch))evict()
      const sheet=lease.bitmap
      if(!sheet)return null
      const changed=previous!==key
      if(previous && changed){
        copy.clearRect(0,0,192,192)
        copy.drawImage(canvas,0,0)
        transition=Math.min(.12,lease.frames/300)
        fade=Math.max(0,transition-Math.min(dt,1/30))
      }else fade=Math.max(0,fade-dt)
      elapsed=changed?0:(elapsed+dt*30)%lease.frames
      const index=Math.floor(elapsed)
      if(!changed && index===lastIndex && !fade && !fading)return
      previous=key
      lastIndex=index
      fading=fade>0
      ctx.clearRect(0,0,192,192)
      ctx.globalAlpha=1-fade/transition
      ctx.drawImage(sheet,index%15*192,Math.floor(index/15)*192,192,192,0,0,192,192)
      if(fade){
        ctx.globalCompositeOperation='lighter'
        ctx.globalAlpha=fade/transition
        ctx.drawImage(previousFrame,0,0)
        ctx.globalCompositeOperation='source-over'
      }
      ctx.globalAlpha=1
      return fade>0
    },
    dispose(){
      evict()
      clearTimeout(timeout)
      lease?.release()
      lease=null
    }
  }
}
