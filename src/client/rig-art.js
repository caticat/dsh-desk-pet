import {React,h} from './runtime.js'
import {routeBase} from './skins.js'

export function mountRig(canvas,meta,current,base=routeBase()){
  const rig=meta.rig
  const abort=new AbortController()
  const {signal}=abort
  let player,raf,last=0,disposed=false,started=false
  let nextFrame=0,lastClip
  function show(live){
    canvas.style.opacity=live?'1':'0'
    if(canvas.previousElementSibling)canvas.previousElementSibling.style.visibility=live?'hidden':'visible'
  }
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  function dispose(){
    if(disposed)return
    disposed=true
    abort.abort()
    cancelAnimationFrame(raf)
    document.removeEventListener('visibilitychange',schedule)
    reduced?.removeEventListener?.('change',schedule)
    canvas.removeEventListener('webglcontextlost',failed)
    show(false)
    player?.dispose()
  }
  function failed(){
    canvas.dataset.state='poster'
    dispose()
  }
  function schedule(){
    cancelAnimationFrame(raf)
    last=0
    nextFrame=0
    if(disposed || document.hidden || reduced?.matches || !current.current.animated){
      show(false)
      return
    }
    if(!started){
      started=true
      init().catch(()=>{if(!disposed)failed()})
    }
    if(!player)return
    raf=requestAnimationFrame(tick)
  }
  function tick(now){
    if(disposed)return
    const pose=current.current.pose
    const clip=rig.clips[pose]||rig.clips['idle-calm']
    const changed=clip!==lastClip
    if(changed || now>=nextFrame-1){
      try{
        const blending=player.frame(clip,last?Math.min(.1,(now-last)/1000):0)
        const resting=pose.startsWith('idle-') || pose==='sleeping'
        const fps=rig.recorded ? 30 : (blending===true || !resting ? 60 : 30)
        const interval=1000/fps
        // Preserve cadence on high refresh displays without replaying missed frames.
        nextFrame=(changed || now-nextFrame>=interval?now:nextFrame)+interval
        lastClip=clip
        last=now
        canvas.dataset.state='ready'
        show(true)
      }catch{failed();return}
    }
    raf=requestAnimationFrame(tick)
  }
  async function recordedPlayer(root){
    canvas.width=canvas.height=192
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    const sheets=new Map()
    let previous,elapsed=0,lastIndex=-1
    async function load(clip){
      const name=clip.split(':')[0]
      if(!/^(Idle|Think|Read|Rush|Type|Sleep)$/.test(name))throw Error('Unknown animation')
      const image=new Image()
      // Keep only the current and most recently used animation decoded.
      if(sheets.size===2){
        const oldest=sheets.keys().next().value
        sheets.get(oldest).close?.()
        sheets.delete(oldest)
      }
      sheets.set(clip,image)
      image.src=new URL('recorded/'+name+'.webp',root).href
      await image.decode()
      if(image.width!==2880 || image.height!==2304)throw Error('Invalid animation sheet')
      const pixels=await createImageBitmap(image)
      if(sheets.get(clip)===image)sheets.set(clip,pixels)
      else pixels.close()
    }
    await load(rig.clips['idle-calm'])
    return {
      frame(clip,dt){
        if(!sheets.has(clip))load(clip).catch(()=>{if(!disposed && sheets.has(clip))failed()})
        const sheet=sheets.get(clip)
        if(!sheet || sheet instanceof Image)return
        if(previous!==clip){sheets.delete(clip);sheets.set(clip,sheet)}
        elapsed=previous===clip?(elapsed+dt)%6:0
        const index=Math.round(elapsed*30)%180
        if(index===lastIndex && previous===clip)return
        previous=clip
        lastIndex=index
        ctx.clearRect(0,0,canvas.width,canvas.height)
        ctx.drawImage(sheet,index%15*192,Math.floor(index/15)*192,192,192,0,0,canvas.width,canvas.height)
      },
      dispose(){for(const sheet of sheets.values())sheet.close?.();sheets.clear()}
    }
  }
  async function init(){
    if(!['live2d','glb'].includes(rig.type))throw Error('Unknown renderer')
    const root=new URL(base+'/',location.origin)
    if(root.origin!==location.origin)throw Error('Unexpected mount')
    if(meta.id==='deepseek-live2d' && rig.recorded){
      player=await recordedPlayer(root)
      if(disposed)player.dispose()
      else schedule()
      return
    }
    const runtime=await import(new URL('runtime/'+rig.type+'.mjs',root).href)
    const files=new Map()
    for(const file of rig.files){
      const url=new URL('model/'+meta.id+'/'+file,root)
      url.searchParams.set('v',meta.revision)
      const response=await fetch(url,{signal,redirect:'error',mode:'same-origin'})
      if(!response.ok)throw Error('Model unavailable')
      files.set(file,await response.arrayBuffer())
    }
    if(disposed)return
    player=await runtime.create(canvas,rig,files)
    if(disposed){player.dispose();return}
    schedule()
  }
  show(false)
  canvas.dataset.state='loading'
  canvas.addEventListener('webglcontextlost',failed)
  document.addEventListener('visibilitychange',schedule)
  reduced?.addEventListener?.('change',schedule)
  schedule()
  return {schedule,dispose}
}

export function RigArt({meta,pose,animated}){
  const ref=React.useRef(null),owner=React.useRef(null),current=React.useRef()
  current.current={pose,animated}
  React.useEffect(()=>{
    const instance=mountRig(ref.current,meta,current)
    owner.current=instance
    return instance.dispose
  },[meta.id,meta.revision])
  React.useEffect(()=>owner.current?.schedule(),[animated])
  const style={position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}
  return h('div',{style:{position:'relative',width:'100%',height:'100%'},'data-rig':meta.rig.type},
    h('img',{src:meta.thumbUrl,alt:'',draggable:false,style}),
    h('canvas',{ref,width:512,height:512,style:{...style,opacity:0},'aria-hidden':true}))
}
