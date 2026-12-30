import {recordedSheet} from '../../actions.js'

// One row is half a second at 30 fps. The overlay and previews share decoded pixels.
const sheets=new Map()
export function acquireSheet(url,size=192,expected=0,output=size){
  const cacheKey=output+'|'+url
  let entry=sheets.get(cacheKey)
  if(!entry){
    const image=new Image()
    entry={image,refs:0,bitmap:null}
    sheets.set(cacheKey,entry)
    image.src=url
    entry.ready=(async()=>{
      await image.decode()
      if(!entry.refs)return
      if(image.naturalWidth!==15*size || image.naturalHeight%size || image.naturalHeight<size || image.naturalHeight>12*size || (expected && image.naturalHeight!==expected*size/15))throw Error('Invalid animation sheet')
      entry.frames=image.naturalHeight/size*15
      let bitmap=image
      if(window.createImageBitmap && expected!==15){
        try{
          // Scale the complete grid once, preserving integer cell boundaries.
          // The 15-frame intro remains shared at source size.
          bitmap=output<size ? await window.createImageBitmap(image,{
            resizeWidth:output*15,resizeHeight:output*entry.frames/15,resizeQuality:'medium'
          }) : await window.createImageBitmap(image)
        }catch{ /* decoded image still works */ }
      }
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
      sheets.delete(cacheKey)
      entry.image?.removeAttribute('src')
      entry.bitmap?.close?.()
      entry.bitmap=null
    }
  }
}

export function recordedPlayer(canvas,root,revision,failed,wake,variants={},size=192){
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d')
  const previousFrame=document.createElement('canvas')
  previousFrame.width=previousFrame.height=size
  const copy=previousFrame.getContext('2d')
  let clip,lease,timeout,previous,elapsed=0,lastIndex=-1,fade=0,transition=.12,fading=false
  let spare,expiry,prefetch,lastQuality,lastMain
  const failures=new Map()
  let intro,requested,disposed=false
  function acquire(key,kind=''){
    const name=recordedSheet(key)
    if(!name)throw Error('Unknown animation')
    const file=kind?name.replace('.webp','.'+kind+'.webp'):name
    const url=new URL('recorded/'+file,root)
    url.searchParams.set('v',revision)
    const source=kind==='hd'?256:192
    return acquireSheet(url.href,source,kind==='intro'?15:0,kind==='intro'?source:Math.min(size,source))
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
  function load(key,kind){
    const active=lease=acquire(key,kind)
    function reject(){
      if(disposed || lease!==active)return
      clearTimeout(timeout)
      active.release()
      lease=null
      if(kind==='hd')return load(key,'')
      failures.set(key,Date.now()+30000)
      intro?.release()
      intro=null
      clip=null
      if(key==='Idle:0')failed({type:'sheet'})
      else wake()
    }
    timeout=setTimeout(reject,5000)
    active.ready.then(()=>{
      if(lease!==active)return
      clearTimeout(timeout)
      const started=!!intro?.bitmap && !first && previous===key
      intro?.release()
      intro=null
      if(!started || stalled)wake()
    },reject)
  }
  let stalled=false,first=false
  function select(key,quality,main){
    intro?.release()
    intro=null
    stalled=false
    first=true
    clearTimeout(prefetch)
    prefetch=null
    // Take a warm lease before dropping the old one. Never keep a third clip.
    const hit=spare?.key===key?spare.lease:null
    if(hit)spare=null
    clearTimeout(timeout)
    // A cancelled load has no pixels to cache. Keep the last visible sheet instead.
    if(lease?.bitmap || hit || !main || quality==='eco')evict()
    if(main && quality!=='eco' && lease?.bitmap)keep(clip,lease)
    else lease?.release()
    clip=key
    lease=null
    if(hit){
      lease=hit
      if(!hit.bitmap){
        const retry=()=>{
          if(lease!==hit)return
          clearTimeout(timeout)
          hit.release()
          load(key,'')
        }
        timeout=setTimeout(retry,5000)
        hit.ready.then(()=>{
          if(lease!==hit)return
          clearTimeout(timeout)
          wake()
        },retry)
      }
      return
    }
    const kind=size===256 && variants.hd?.includes(key)?'hd':''
    if(!variants.intro?.includes(key))return load(key,kind)
    // Give the small first row priority over the full decode. Missing rows
    // and old installations still work with just the original sheet.
    const row=intro=acquire(key,'intro')
    const begin=()=>{
      if(intro!==row || lease || disposed)return
      clearTimeout(timeout)
      if(row.bitmap)wake()
      else {row.release();intro=null}
      load(key,kind)
    }
    timeout=setTimeout(begin,250)
    row.ready.then(begin,begin)
  }
  function predict(key,quality,main){
    const next=key==='Read:0'?'Type:0':key==='Type:0'?'Read:0':null
    if(size===192 && !prefetch && !(failures.get(next)>Date.now()) && main && quality==='high' && next && spare?.key!==next){
      prefetch=setTimeout(()=>{
        evict()
        const predicted=acquire(next)
        keep(next,predicted)
        predicted.ready.catch(()=>{if(spare?.lease===predicted)evict()})
      },650)
    }
  }
  return {
    get degraded(){return requested!==clip},
    get currentClip(){return clip},
    pause:evict,
    frame(key,dt,{quality,main,restart}){
      requested=key
      if(failures.get(key)>Date.now())key='Idle:0'
      const policyChanged=quality!==lastQuality || main!==lastMain
      if(policyChanged){
        clearTimeout(prefetch)
        prefetch=null
        if(!main || quality==='eco')evict()
      }
      if(clip!==key)select(key,quality,main)
      const sheet=lease?.bitmap || intro?.bitmap
      if(!sheet)return null
      const changed=first || previous!==key || restart
      first=false
      if(policyChanged || changed)predict(key,quality,main)
      lastQuality=quality
      lastMain=main
      if(previous && changed){
        copy.clearRect(0,0,size,size)
        copy.drawImage(canvas,0,0)
        const urgent=['Grab:0','Wait:0','Oops:0','Land:0','Fall:0','Rise:0'].includes(key)
        transition=Math.min(urgent ? .05 : .12,(lease?.frames||180)/300)
        fade=Math.max(0,transition-Math.min(dt || 1/60,1/30))
      }else fade=Math.max(0,fade-dt)
      elapsed=changed?0:elapsed+dt*30
      if(!lease?.bitmap && elapsed>=15){
        elapsed=15
        stalled=true
        return null
      }
      if(lease?.bitmap)elapsed%=lease.frames
      const index=Math.floor(elapsed)
      if(!changed && index===lastIndex && !fade && !fading)return
      previous=key
      lastIndex=index
      fading=fade>0
      ctx.clearRect(0,0,size,size)
      ctx.globalAlpha=1-fade/transition
      const tile=(sheet.width||2880)/15
      ctx.drawImage(sheet,index%15*tile,Math.floor(index/15)*tile,tile,tile,0,0,size,size)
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
      disposed=true
      intro?.release()
      intro=null
      evict()
      clearTimeout(timeout)
      lease?.release()
      lease=null
    }
  }
}
