import {recordedPlayer} from './recorded.js'
import {React,h} from './runtime.js'
import {clipFor,frameRate,reactionFrames,resolution} from './rig-motion.js'
import {store} from './state.js'
import {WhaleArt,WorkingFx} from './artwork.js'
import {routeBase} from './skins.js'

export function mountRig(canvas,meta,current,base=routeBase()){
  const rig=meta.rig
  const abort=new AbortController()
  const {signal}=abort
  let player,raf,timer,last=0,disposed=false,started=false
  let nextFrame=0,lastClip,lastPose,shown=false,deadline
  let gazeX=0,gazeY=0,nextGlance=0,glanceUntil=0,look=0
  let moodUntil=0,mood=''
  function report(mode){
    if(canvas.dataset.mode===mode)return
    canvas.dataset.mode=mode
    current.current.status?.(mode)
  }
  function show(live){
    if(shown===live && canvas.style.opacity)return
    shown=live
    canvas.style.opacity=live?'1':'0'
    if(canvas.previousElementSibling)canvas.previousElementSibling.style.visibility=live?'hidden':'visible'
  }
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  function stopClock(){
    clearTimeout(timer)
    cancelAnimationFrame(raf)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    clearTimeout(deadline)
    abort.abort()
    stopClock()
    document.removeEventListener('visibilitychange',schedule)
    reduced?.removeEventListener?.('change',schedule)
    canvas.removeEventListener('webglcontextlost',failed)
    show(false)
    player?.dispose()
  }
  function failed(event){
    if(disposed)return
    event?.preventDefault?.()
    current.current.failed?.(event?.type==='webglcontextlost'?'context':'fallback')
    canvas.dataset.state='poster'
    dispose()
  }
  function schedule(){
    stopClock()
    last=0
    nextFrame=0
    if(disposed || document.hidden || reduced?.matches || !current.current.animated){
      show(false)
      if(rig.recorded && player){
        player.dispose()
        player=null
        started=false
      }
      if(!disposed)report('static')
      return
    }
    if(!started){
      started=true
      report('loading')
      deadline=setTimeout(failed,15000)
      init().then(()=>clearTimeout(deadline),()=>{if(!disposed)failed()})
    }
    if(!player)return
    raf=requestAnimationFrame(tick)
  }
  function tick(now){
    if(disposed)return
    const pose=current.current.pose
    const clip=clipFor(rig.clips,pose)
    const changed=clip!==lastClip || pose!==lastPose
    if(changed || now>=nextFrame-1){
      try{
        const {quality,attentive,gaze,autonomous}=current.current
        const dt=last?Math.min(.25,(now-last)/1000):0
        const target=attentive && pose==='idle-calm' ? gaze?.current : null
        if(!nextGlance)nextGlance=now+12000+Math.random()*12000
        if(now>=nextGlance){
          look=Math.random()>.5 ? .6 : -.6
          glanceUntil=now+1200+Math.random()*900
          nextGlance=now+18000+Math.random()*18000
        }
        if(changed && ['error','celebrating'].includes(lastPose)){
          mood=lastPose
          moodUntil=now+2300
        }
        const idle=pose==='idle-calm'
        const residual=idle && now<moodUntil?(mood==='error' ? .45 : -.35)*(moodUntil-now)/2300:0
        const glance=autonomous && idle && !target && now<glanceUntil
        const ease=1-Math.exp(-dt*7)
        gazeX+=((target?.x ?? (glance ? look : 0))-gazeX)*ease
        gazeY+=((target?.y ?? (['reading','working-calm','executing'].includes(pose) ? .5 : residual))-gazeY)*ease
        const blending=player.frame(clip,dt,{x:gazeX,y:gazeY,pose,quality,main:current.current.main,zone:current.current.reaction?.zone})
        const fps=frameRate(quality,pose,rig.recorded,blending===true)
        if(rig.recorded){
          if(blending!==null && canvas.dataset.clip!==clip)canvas.dataset.clip=clip
          const transform='rotate('+(gazeX*2).toFixed(2)+'deg) translateY('+(gazeY*.9).toFixed(2)+'%)'
          if(canvas.style.transform!==transform)canvas.style.transform=transform
        }
        const interval=1000/fps
        // Preserve cadence on high refresh displays without replaying missed frames.
        nextFrame=(changed || now-nextFrame>=interval?now:nextFrame)+interval
        lastPose=pose
        lastClip=clip
        last=now
        if(blending!==null){
          if(canvas.dataset.state!=='ready')canvas.dataset.state='ready'
          show(true)
          report(rig.recorded?'recorded':rig.type)
        }
      }catch{failed();return}
    }
    // Sleep between low-rate frames instead of waking on every display refresh.
    const delay=nextFrame-performance.now()-12
    if(delay>10)timer=setTimeout(()=>{raf=requestAnimationFrame(tick)},delay)
    else raf=requestAnimationFrame(tick)
  }
  async function init(){
    if(!['live2d','glb'].includes(rig.type))throw Error('Unknown renderer')
    const root=new URL(base+'/',location.origin)
    if(root.origin!==location.origin)throw Error('Unexpected mount')
    if(meta.id==='deepseek-live2d' && rig.recorded){
      player=recordedPlayer(canvas,root,meta.revision,failed)
      return
    }
    const runtime=await import(new URL('runtime/'+rig.type+'.mjs',root).href)
    const files=new Map()
    const queue=rig.files.slice()
    async function worker(){
      while(queue.length && !disposed){
        const file=queue.shift()
        const url=new URL('model/'+meta.id+'/'+file,root)
        url.searchParams.set('v',meta.revision)
        const response=await fetch(url,{signal,redirect:'error',mode:'same-origin'})
        if(!response.ok)throw Error('Model unavailable')
        files.set(file,await response.arrayBuffer())
      }
    }
    await Promise.all(Array.from({length:Math.min(4,queue.length)},worker))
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

const marks={waiting:'?',executing:'›_',compacting:'⇥⇤',celebrating:'✦',error:'!', 'idle-full':'♪'}
function RigEffects({event,level,effect}){
  const mark=!effect && marks[event]
  return h('div',{style:{position:'absolute',inset:0,pointerEvents:'none'}},
    h(WorkingFx,{pose:event,level,effect}),
    mark && h('svg',{viewBox:'0 0 100 100',style:{position:'absolute',inset:0,width:'100%',height:'100%'}},
      h('text',{x:85,y:22,textAnchor:'middle',fill:event==='error'?'#dc4860':'#4065ba',stroke:'#fff',
        strokeWidth:3,paintOrder:'stroke',fontSize:16,fontWeight:900},mark)))
}

// Remount the canvas on backend changes. A WebGL canvas cannot become a 2D canvas.
export function RigArt(props){
  const {meta,pose,event=pose,size=128,quality='balanced',animated,main,reaction}=props
  const ref=React.useRef(null),owner=React.useRef(null),current=React.useRef()
  const shell=React.useRef(null)
  const [fallback,setFallback]=React.useState(null)
  const [retry,setRetry]=React.useState(0)
  const [paused,setPaused]=React.useState(()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
  const local=meta.builtin && ['deepseek-live2d','deepseek-3d'].includes(meta.id)
  const forced=local && meta.rig.type==='live2d' && props.recordedOnly && !meta.rig.recorded
  const recorded=!!(forced || meta.rig.recorded || fallback?.mode==='recorded')
  const layers=fallback?.mode==='layers'
  const pixels=recorded?192:resolution(size,quality,window.devicePixelRatio||1)
  const active=animated && !paused
  const status=mode=>{
    if(main)store.put({rigStatus:{id:meta.id,mode,reason:fallback?.reason || (meta.rig.recorded && mode==='recorded'?'missing':null)}})
  }
  current.current={...props,status,failed:reason=>{
    const mode=!local?'poster':meta.rig.type==='live2d' && !recorded?'recorded':'layers'
    setFallback({mode,reason})
  }}
  React.useEffect(()=>{
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const update=()=>setPaused(!!reduced?.matches)
    update()
    reduced?.addEventListener?.('change',update)
    return ()=>reduced?.removeEventListener?.('change',update)
  },[])
  React.useEffect(()=>{
    if(fallback?.reason!=='context' || retry || !active)return
    const timer=setTimeout(()=>{setRetry(1);setFallback(null)},2000)
    return ()=>clearTimeout(timer)
  },[fallback,retry,active])
  React.useEffect(()=>{
    if(layers || fallback?.mode==='poster'){
      status(active?fallback.mode:'static')
      return
    }
    const instance=mountRig(ref.current,{...meta,rig:{...meta.rig,recorded}},current)
    owner.current=instance
    return ()=>{owner.current=null;instance.dispose()}
  },[meta.id,meta.revision,recorded,pixels,fallback,retry,layers && active])
  React.useEffect(()=>owner.current?.schedule(),[animated,pose,quality])
  React.useEffect(()=>{
    if(!active || !shell.current?.animate || fallback?.mode==='poster' || layers)return
    const moves=reactionFrames(event,reaction?.zone,reaction?.repeat)
    if(!moves)return
    const animation=shell.current.animate([{transform:'none'},...moves,{transform:'none'}],{
      duration:event==='landing'?260:event==='celebrating'?650:480,
      easing:'ease-in-out',iterations:event==='celebrating'||event==='idle-critical'||reaction?.repeat && event==='petted'?2:1})
    return ()=>animation.cancel()
  },[event,active,layers,event==='petted'?reaction:null])
  const style={position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}
  if(layers && active)return h(WhaleArt,{skin:'deepseek',pose,event,size,level:props.level,reactionEffect:props.effect})
  return h('div',{ref:shell,style:{position:'relative',width:'100%',height:'100%',transformOrigin:'50% 88%'},'data-rig':meta.rig.type},
    h('img',{src:meta.thumbUrl,alt:'',draggable:false,style}),
    !layers && fallback?.mode!=='poster' && h('canvas',{ref,key:[meta.id,meta.revision,recorded,pixels,retry].join('/'),
      width:pixels,height:pixels,style:{...style,opacity:0,transformOrigin:'50% 88%'},'aria-hidden':true}),
    active && fallback?.mode!=='poster' && props.decorations && h(RigEffects,{event,level:props.level,effect:props.effect}))
}
