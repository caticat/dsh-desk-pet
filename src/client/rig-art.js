import {recordedPlayer} from './recorded.js'
import {React,h} from './runtime.js'
import {clipFor,frameRate,reactionFrames,recordedSize,resolution} from './rig-motion.js'
import {store} from './state.js'
import {WhaleArt,WorkingFx} from './artwork.js'
import {routeBase} from './skins.js'

// Share immutable bundled bytes between the overlay and preview, never WebGL
// contexts. Drop the last reference after a short resize/remount grace period.
const bundledBytes=new Map()
function modelBytes(url,signal,shared){
  async function read(signal){
    const response=await fetch(url,{signal,redirect:'error',mode:'same-origin'})
    if(!response.ok)throw Error('Model unavailable')
    return response.arrayBuffer()
  }
  if(!shared)return read(signal)
  const key=url.href
  let item=bundledBytes.get(key)
  if(!item){
    const controller=new AbortController()
    item={controller,refs:0}
    bundledBytes.set(key,item)
    item.ready=read(controller.signal).catch(error=>{
      if(bundledBytes.get(key)===item)bundledBytes.delete(key)
      throw error
    })
  }
  clearTimeout(item.timer)
  item.refs++
  signal.addEventListener('abort',()=>{
    if(--item.refs)return
    item.timer=setTimeout(()=>{
      if(bundledBytes.get(key)!==item)return
      bundledBytes.delete(key)
      item.controller.abort()
    },500)
  },{once:true})
  return item.ready
}

export function mountRig(canvas,meta,current,base=routeBase()){
  const rig=meta.rig
  const abort=new AbortController()
  const {signal}=abort
  let player,raf,timer,last=0,disposed=false,started=false
  let steadySince=0,nextFrame=0,lastClip,lastPose,lastPat,lastReplay,shown=false,deadline
  let tilt,offset,grace,expiry,problem
  let gazeX=0,gazeY=0,nextGlance=0,glanceUntil=0,look=0
  let moodUntil=0,mood=''
  function report(mode,reason){
    if(canvas.dataset.mode===mode && problem===reason)return
    problem=reason
    canvas.dataset.mode=mode
    current.current.status?.(mode,reason)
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
    clearTimeout(grace)
    abort.abort()
    stopClock()
    document.removeEventListener('visibilitychange',schedule)
    reduced?.removeEventListener?.('change',schedule)
    canvas.removeEventListener('webglcontextlost',failed)
    show(false)
    player?.dispose()
    if(rig.recorded && !canvas.isConnected)canvas.width=canvas.height=0
    if(!rig.recorded && player && !canvas.isConnected){
      // A retired canvas will never be reused. Release its GPU allocation now
      // instead of waiting for a GC pass in a background window.
      const gl=canvas.getContext('webgl2') || canvas.getContext('webgl')
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
  function failed(event){
    if(disposed)return
    event?.preventDefault?.()
    current.current.failed?.(event?.type==='webglcontextlost'?'context':event?.type==='sheet'?'sheet':'fallback')
    canvas.dataset.state='poster'
    dispose()
  }
  function releaseSheet(){
    if(rig.recorded && player){
      player.dispose()
      player=null
      started=false
    }
  }
  function schedule(){
    stopClock()
    last=0
    nextFrame=0
    steadySince=0
    clearTimeout(grace)
    if(disposed)return
    if(document.hidden || reduced?.matches || !current.current.animated){
      expiry=0
      show(false)
      releaseSheet()
      report('static')
      return
    }
    if(current.current.suspended){
      player?.pause?.()
      if(rig.recorded && player){
        expiry ||= performance.now()+1500
        grace=setTimeout(releaseSheet,Math.max(0,expiry-performance.now()))
      }
      return
    }
    expiry=0
    if(current.current.frozen && shown)return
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
    const pat=pose==='petted'?current.current.reaction:null
    const replay=current.current.replay
    const restart=lastPose===pose && ((!!pat && pat!==lastPat) || replay!==lastReplay)
    const changed=restart || clip!==lastClip || pose!==lastPose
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
        const {stage,voice}=current.current
        const beat=voice?.current
        const since=beat?(now-beat.at)*beat.rate:-1
        const opening=since>=0?Math.max(.42,1-since/650)*(.22+.78*Math.pow(Math.cos(since/76),2)):0
        const blending=player.frame(clip,dt,{stage,opening,x:gazeX,y:gazeY,pose,quality,restart,main:current.current.main,zone:pat?.zone})
        // Decoding owns the next wake-up. Pose and visibility changes still reschedule.
        if(rig.recorded && blending===null)return
        lastPat=pat
        lastReplay=replay
        if(!steadySince || changed || blending || glance ||
          (target && (Math.abs(target.x-gazeX)>.03 || Math.abs(target.y-gazeY)>.03)))steadySince=now
        const fps=frameRate(quality,pose,rig.recorded,blending===true,
          current.current.main ? now-steadySince : 0,
          !!current.current.lastInput && now-current.current.lastInput.current>=30000)
        if(rig.recorded){
          if(canvas.dataset.clip!==player.currentClip)canvas.dataset.clip=player.currentClip
          // CSSOM normalizes decimals. Compare numeric values before formatting.
          const x=Math.round(gazeX*200),y=Math.round(gazeY*90)
          if(tilt!==x || offset!==y){
            tilt=x
            offset=y
            canvas.style.transform='rotate('+x/100+'deg) translateY('+y/100+'%)'
          }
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
          if(current.current.frozen)return
          report(rig.recorded?'recorded':rig.type,player.degraded?'sheet':undefined)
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
      player=recordedPlayer(canvas,root,meta.revision,failed,schedule,rig.sheets,canvas.width)
      return
    }
    const module=import(new URL('runtime/'+rig.type+'.mjs',root).href)
    const files=new Map()
    const queue=rig.files.slice()
    async function worker(){
      while(queue.length && !disposed){
        const file=queue.shift()
        const url=new URL('model/'+meta.id+'/'+file,root)
        url.searchParams.set('v',meta.revision)
        files.set(file,await modelBytes(url,signal,meta.builtin && meta.id==='deepseek-live2d'))
      }
    }
    const [runtime]=await Promise.all([module,...Array.from({length:Math.min(4,queue.length)},worker)])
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
  const shell=React.useRef(null),gesture=React.useRef(null)
  const [fallback,setFallback]=React.useState(null)
  const [retry,setRetry]=React.useState(0)
  const [paused,setPaused]=React.useState(()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
  const local=meta.builtin && ['deepseek-live2d','deepseek-3d'].includes(meta.id)
  const forced=local && meta.rig.type==='live2d' && props.recordedOnly && !meta.rig.recorded
  const recorded=!!(forced || meta.rig.recorded || fallback?.mode==='recorded')
  const layers=fallback?.mode==='layers'
  const dpr=window.devicePixelRatio||1
  const hd=recorded && main && quality==='high' && size*dpr>192 && meta.rig.sheets?.hd?.length
  const target=recorded?recordedSize(size,dpr,quality,hd):resolution(size,quality,dpr)
  const [stable,setStable]=React.useState(target)
  React.useEffect(()=>{
    if(recorded || stable===target)return
    const timer=setTimeout(()=>setStable(target),160)
    return ()=>clearTimeout(timer)
  },[target,recorded,stable])
  const pixels=recorded?target:stable
  const active=animated && !paused
  // Pausing the render loop alone keeps WebGL textures, the model and its
  // shared source buffers alive. Retire the canvas only on prolonged hide.
  const [dormant,setDormant]=React.useState(false)
  // A short minimize should not pay for another Cubism load and GPU upload.
  const warm=main && local && meta.rig.type==='live2d' && !recorded && quality!=='eco'
  React.useEffect(()=>{
    if(layers || fallback?.mode==='poster')return
    let timer
    const sync=()=>{
      clearTimeout(timer)
      if(!document.hidden && !props.suspended)setDormant(false)
      else timer=setTimeout(()=>{
        if(document.hidden || props.suspended)setDormant(true)
      },warm?60000:15000)
    }
    document.addEventListener('visibilitychange',sync)
    sync()
    return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',sync)}
  },[recorded,layers,fallback?.mode,warm,props.suspended])
  const retired=dormant || (!recorded && !active)
  const status=(mode,reason)=>{
    if(main)store.put({rigStatus:{id:meta.id,mode,reason:reason || fallback?.reason || (meta.rig.recorded && mode==='recorded'?'missing':null)}})
  }
  const isolated=fallback?.reason==='sheet' && fallback.pose!==pose
  React.useEffect(()=>{if(isolated)setFallback(null)},[isolated])
  current.current={...props,status,failed:reason=>{
    const mode=!local?'poster':meta.rig.type==='live2d' && !recorded?'recorded':'layers'
    setFallback({mode,reason,pose})
  }}
  React.useEffect(()=>{
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const update=()=>setPaused(!!reduced?.matches)
    update()
    reduced?.addEventListener?.('change',update)
    return ()=>reduced?.removeEventListener?.('change',update)
  },[])
  React.useEffect(()=>{
    if(!['context','sheet'].includes(fallback?.reason) || retry || !active || props.suspended)return
    const timer=setTimeout(()=>{setRetry(1);setFallback(null)},fallback.reason==='sheet'?30000:2000)
    return ()=>clearTimeout(timer)
  },[fallback,retry,active,props.suspended])
  React.useEffect(()=>{
    if(layers || fallback?.mode==='poster'){
      status(active?fallback.mode:'static')
      return
    }
    if(retired){status('static');return}
    const instance=mountRig(ref.current,{...meta,rig:{...meta.rig,recorded}},current)
    owner.current=instance
    return ()=>{owner.current=null;instance.dispose()}
  },[meta.id,meta.revision,recorded,pixels,fallback,retry,retired,layers && active])
  React.useEffect(()=>owner.current?.schedule(),[animated,props.suspended,pose,quality,props.frozen,props.replay,pose==='petted'?reaction:null])
  React.useEffect(()=>{
    if(!active || !shell.current?.animate || fallback?.mode==='poster' || layers)return
    const moves=reactionFrames(event,reaction?.zone,reaction?.repeat)
    if(!moves)return
    const animation=shell.current.animate([{transform:'none'},...moves,{transform:'none'}],{
      duration:event==='landing'?260:event==='celebrating'?650:480,
      easing:'ease-in-out',iterations:event==='celebrating'||event==='idle-critical'||reaction?.repeat && event==='petted'?2:1})
    gesture.current=animation
    return ()=>{animation.cancel();gesture.current=null}
  },[event,active,layers,props.replay,event==='petted'?reaction:null])
  React.useEffect(()=>{
    const motion=gesture.current
    if(!motion)return
    if(props.frozen || props.suspended)motion.pause()
    else if(motion.playState==='paused')motion.play()
  },[props.frozen,props.suspended,event,props.replay,active,layers])
  const style={position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}
  if(layers && active)return h(WhaleArt,{skin:'deepseek',pose,event,size,level:props.level,reactionEffect:props.effect})
  return h('div',{ref:shell,'data-pet-paused':props.frozen?'true':undefined,style:{position:'relative',width:'100%',height:'100%',transformOrigin:'50% 88%'},'data-rig':meta.rig.type},
    h('img',{src:meta.thumbUrl,alt:'',draggable:false,style}),
    !retired && !layers && fallback?.mode!=='poster' && h('canvas',{ref,key:[meta.id,meta.revision,recorded,pixels,retry].join('/'),
      width:pixels,height:pixels,style:{...style,opacity:0,transformOrigin:'50% 88%'},'aria-hidden':true}),
    active && !props.suspended && fallback?.mode!=='poster' && props.decorations && h(RigEffects,{event,level:props.level,effect:props.effect}))
}
