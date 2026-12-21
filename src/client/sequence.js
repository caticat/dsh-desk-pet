import { personality } from './personality.js'
import { localPose } from './state.js'
import { React,h } from './runtime.js'
import { actions,poseKeys,chooseLine,normalizeMotion,rotateChoice,idleActivities } from '../../actions.js'

// A repeat replaces the loop. A variant is only used when there is no loop.
function playable(skin, list) {
  return (list||[]).filter(k=>skin.kind==='slime'||skin.poses?.[k]?.body)
}

export function sequenceParts(skin,seq,repeat,last) {
  const repeats = repeat ? playable(skin,seq?.repeat) : []
  const loop = repeats.length ? repeats : playable(skin,seq?.loop)
  const variants=playable(skin,seq?.variants)
  // Duplicate entries are explicit weights. Unique lists avoid immediate repeats.
  const weighted=new Set(variants).size<variants.length
  return {
    intro: playable(skin,seq?.start), loop,
    pick: loop.length ? null : chooseLine(variants,weighted?null:last),
    end: playable(skin,seq?.end)
  }
}

export function availableReactions(skin,event){
  return (skin?.motion?.reactions?.[event]||[]).filter(item=>playable(skin,item.loop).length)
}

// Fit a complete opening and at least one loop into short-lived events.
export function timing(event,seq,motion,idleMs,parts){
  const tick=1000/(seq?.fps||4)
  const count=(parts?.intro?.length??seq?.start?.length??0)+Math.max(1,parts?.loop?.length??seq?.loop?.length??0)
  const duration=idleMs || motion?.durations?.[event] || actions[event]?.duration || Math.max(1800,count*tick)
  return {duration,ms:Math.min(tick,duration/count),endMs:Math.min(tick,800/(seq?.end?.length||1)),compressed:count*tick>duration}
}

export function playback(parts,clock){
  const {intro,loop,pick,end}=parts
  const frames=[]
  for(let i=0;i*clock.ms<clock.duration-.001;i++){
    const key=intro[i] || (loop.length?loop[(i-intro.length)%loop.length]:pick)
    const ms=Math.min(clock.ms,clock.duration-i*clock.ms)
    if(frames.length && frames.at(-1).key===key)frames.at(-1).ms+=ms
    else frames.push({key,ms})
  }
  for(const key of end||[])frames.push({key,ms:clock.endMs})
  return frames
}

export function inspectMotion(motion,art,defaults){
  const activities=motion.pastimes?.length?motion.pastimes:defaults
  const routes=Object.entries(motion.reactions||{}).flatMap(([key,items])=>items.map(item=>[key,item]))
  const allSequences=[...Object.entries(motion.sequences||{}),...routes]
  const broken=allSequences.filter(([,seq])=>Object.values(seq).some(list=>Array.isArray(list)&&list.some(key=>!art[key])))
  const inactive=[...new Set(routes.map(([key])=>key).filter(key=>idleActivities.includes(key)&&!activities.includes(key)))]
  return {allSequences,broken,inactive}
}

// Event selection stays with the session state machine. Only the drawing changes.
export function useSequence(skin,pose,snapshot,enabled,pastime) {
  const [frame,setFrame]=React.useState(null)
  const prior=React.useRef(null)
  const last=React.useRef({})
  const {settings,sessionId}=snapshot
  const history=React.useRef(new Map())
  const pat=snapshot.reaction?.pose===pose?snapshot.reaction:null
  const selected = localPose(settings, skin, pose)
  const active=!selected && enabled && settings.routines && settings.defaultActions[skin?.id] !== true
  const event=idleActivities.includes(pose) ? (pastime===pose?pose:null) : pose
  const base=skin?.motion?.sequences?.[pose]
  const options=active && event && !(pat?.repeat && base?.repeat?.length) ? availableReactions(skin,event) : []
  React.useEffect(()=>{
    const old=prior.current
    prior.current=null
    setFrame(null)
    if(!active || !skin || !window.setTimeout)return
    const slot=skin.id+':'+pose
    const recent=history.current.get(slot)||[]
    const bundle=rotateChoice(options,recent)
    if(bundle){
      if(history.current.size>=64)history.current.delete(history.current.keys().next().value)
      history.current.set(slot,recent)
    }
    const seq=bundle||base
    const ending=old && old.skin===skin && old.sessionId===sessionId && pose.startsWith('idle-') &&
      old.pose!==pose ? playable(skin,old.seq.end) : []
    if(seq)prior.current={skin,sessionId,seq,pose}
    if(!seq && !ending.length)return
    const historyKey=skin.id+':'+pose
    const {intro,loop,pick}=sequenceParts(skin,seq,pat?.repeat,last.current[historyKey])
    if(pick)last.current[historyKey]=pick
    const clock=timing(pose,seq,skin.motion,pastime===pose?personality(skin).duration:null,{intro,loop})
    let timer,i=0
    function step(){
      let key,ms=clock.ms
      if(i<ending.length) {
        key=ending[i]
        ms=Math.min(1000/old.seq.fps,800/ending.length)
      } else if(i<ending.length+intro.length)key=intro[i-ending.length]
      else if(loop.length)key=loop[(i-ending.length-intro.length)%loop.length]
      else key=pick
      setFrame(key ? {pose,sessionId,skin,key,bundle,pat,event} : null)
      i++
      if(i<=ending.length+intro.length || loop.length>1)timer=window.setTimeout(step,ms)
    }
    step()
    return ()=>window.clearTimeout(timer)
  },[skin,sessionId,active,pose,pat,event])
  const live=active && frame?.pose===pose && frame.skin===skin && frame.sessionId===sessionId &&
    frame.pat===pat && frame.event===event ? frame : null
  return {frame:selected||live?.key,bundle:live?.bundle,pending:options.length>0 && !live}
}

export function Timeline({meta,setMeta,art,t,locked,expanded}) {
  const [event,setEvent]=React.useState('reading')
  const [phase,setPhase]=React.useState('start')
  const [playing,setPlaying]=React.useState(false)
  const [index,setIndex]=React.useState(0)
  const source=meta.sequences?.[event] || {fps:4}
  const frames=source[phase] || []
  const current=frames[index]||frames[0]
  const url=art[current]?.url
  React.useEffect(()=>{
    if(!playing || !frames.length)return
    const timer=window.setTimeout(()=>setIndex((index+1)%frames.length),1000/source.fps)
    return ()=>window.clearTimeout(timer)
  },[index,playing,frames,source.fps])
  React.useEffect(()=>{reset()},[locked,expanded,art,meta.sequences])
  function reset(){setIndex(0);setPlaying(false)}
  function change(patch){
    reset()
    setMeta({...meta,sequences:{...meta.sequences,[event]:{...source,...patch}}})
  }
  function shift(i,j){
    const items=frames.slice()
    items.splice(j,0,items.splice(i,1)[0])
    change({[phase]:items})
  }
  function select(label,list,value,update,title) {
    return h('select',{'aria-label':label,value,onChange:e=>{reset();update(e.target.value)}},
      list.map(k=>h('option',{key:k,value:k},title(k))))
  }
  const pose=k=>t('pose.'+k)
  const phaseTitle=k=>t('seq.'+k)
  const phases=['start','loop','end','variants',...(event==='petted'?['repeat']:[])]
  const valid=normalizeMotion({sequences:meta.sequences}).sequences
  return h('details',{name:'dp-making',className:'dp-community',onToggle:e=>{if(!e.currentTarget.open)reset()}},h('summary',null,t('seq.title')+' · '+Object.keys(valid||{}).length),
    h('fieldset',{disabled:locked,style:{border:0,minWidth:0,padding:0,margin:0}},
    meta.reactions?.[event]?.length>0 && h('p',{className:'dp-note'},t('hub.routeWins')),
    phase==='variants' && source.loop?.length>0 && h('p',{className:'dp-warning'},t('hub.loopWins')),
    h('p',{className:'dp-note'},t(phase==='variants'?'seq.weights':'seq.hint')),
    h('div',{className:'dp-actions'},
      select(t('bind.title'),poseKeys,event,v=>{setEvent(v);setPhase('start')},pose),
      select(t('seq.title'),phases,phase,setPhase,phaseTitle),
      select(t('seq.add'),['',...poseKeys.filter(k=>art[k])],'',k=>{if(k && frames.length<24)change({[phase]:[...frames,k]})},k=>k?pose(k):t('seq.add')),
      h('label',null,source.fps+' fps ',h('input',{type:'range',min:1,max:12,value:source.fps,onChange:e=>change({fps:Number(e.target.value)})}))),
    frames.map((key,i)=>h('div',{key:i,className:'dp-actions'},
      h('span',{style:{flex:1}},(i+1)+' · '+pose(key)+(art[key]?'':' ⚠')),
      ...[-1,1].map(dir=>h('button',{key:dir,type:'button',disabled:i+dir<0||i+dir>=frames.length,onClick:()=>shift(i,i+dir)},dir<0?'↑':'↓')),
      h('button',{type:'button',onClick:()=>change({[phase]:frames.filter((_,n)=>i!==n)})},'×'))),
    frames.length>0 && h('div',{className:'dp-actions'},url && h('img',{src:url,width:88,height:88,alt:pose(current)}),
      h('button',{type:'button',onClick:()=>setPlaying(!playing)},t(playing?'preview.pause':'preview.play')),
      h('button',{type:'button',onClick:()=>change({[phase]:[]})},t('seq.clear')))))
}
