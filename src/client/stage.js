import {VoiceSetup} from './voice-setup.js'
import {useStageVoice} from './stage-voice.js'
import {React,h,services} from './runtime.js'
import {store,useSnapshot,behavior,motionStyle} from './state.js'
import {appearance,skinMeta,skinKindOf} from './skins.js'
import {RigArt} from './rig-art.js'
import {WhaleArt,PetArt} from './artwork.js'
import {ModeButton} from './mode-switch.js'
import {companionName,companionSession} from './pet-chat.js'
import {sessionEvents} from './sessions.js'
import {bounded} from './deadline.js'
import {replyText} from '../../actions.js'

// Keep unsent text in this window only, isolated by companion and conversation.
const drafts=new Map()
function valid({id,skin}){
  const state=store.get()
  return !!id && state.sessionId===id && state.settings.skin===skin && !state.desktopId && companionSession(skin)===id
}
export function StageButton({id}){
  const {settings}=useSnapshot(['settings','sessionId','desktopId','chatRevision'])
  const stage={id,skin:settings.skin}
  if(!valid(stage) || typeof window.HTMLDialogElement?.prototype?.showModal!=='function')return null
  return h(ModeButton,{action:'enter-stage',settings,skin:stage.skin,t:services.t,name:companionName(stage.skin),
    onClick:()=>{if(valid(stage))store.put({stage})}})
}
export function transcript(entries){
  const rows=[]
  for(let i=(entries?.length||0)-1;i>=0 && rows.length<40;i--){
    const event=entries[i]?.event||entries[i]
    if(!['user/message','assistant/message'].includes(event?.type))continue
    const text=replyText(event.data?.message?.content||event.data?.content)
    if(text)rows.push({mine:event.type==='user/message',text})
  }
  return rows.reverse()
}
const css=`
.dpet-stage{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:96vw;height:94vh;max-width:none;max-height:none;border:1px solid #8394bb44;border-radius:20px;padding:0;background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--dsw-alias-label-primary,CanvasText);font:14px/1.55 system-ui;overflow:hidden;pointer-events:auto}
.dpet-stage[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}
.dpet-stage::backdrop{background:#10183180}
.dpet-stage *{box-sizing:border-box;min-width:0}
.dpet-stage header,.dpet-stage footer,.dpet-stage nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 16px}
.dpet-stage header{border-bottom:1px solid #8394bb44}
.dpet-stage strong{margin-right:auto;overflow-wrap:anywhere}
.dpet-stage button,.dpet-stage textarea{font:inherit;color:inherit;background:transparent;border:1px solid #8394bb66;padding:6px 12px;border-radius:10px}
.dpet-stage button{cursor:pointer}
.dpet-stage button:disabled{opacity:.45;cursor:default}
.dpet-stage button:hover,.dpet-stage button[aria-pressed=true]{background:#798eff25}
.dpet-stage .dp-send:enabled{background:#405bce;color:white}
.dpet-stage main{display:grid;grid-template-columns:48% minmax(0,1fr);min-height:0}
.dpet-stage figure{margin:0;position:relative;min-height:0;display:grid;place-items:center;background:radial-gradient(ellipse,#86c8ff36,transparent),linear-gradient(145deg,#7589ff22,#ba94fc18)}
.dpet-stage article{display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:0}
.dpet-stage section{overflow:auto;padding:16px;overscroll-behavior:contain}
.dpet-stage p{white-space:pre-wrap;overflow-wrap:anywhere;background:#8997b51a;padding:10px 14px;border-radius:14px;width:fit-content;max-width:94%;margin:0 0 14px}
.dpet-stage p[data-mine=true]{margin-left:auto;background:#688bff27}
.dpet-stage footer{border-top:1px solid #8394bb44}
.dpet-stage textarea{width:100%;resize:none}
.dpet-stage .dp-stop{color:inherit;background:#df434320;border-color:#df434395}
.dpet-stage footer details{width:100%;font-size:13px}
.dpet-stage summary{cursor:pointer}
.dpet-stage footer label{display:flex;align-items:center;gap:10px;justify-content:space-between;margin:8px 0}
.dpet-stage select,.dpet-stage input{max-width:65%;font:inherit}
.dpet-stage small{width:100%;opacity:.8}
.dpet-stage footer{max-height:42vh;overflow:auto}
.dpet-stage figure{overflow:hidden}
.dpet-stage figure span{position:absolute;bottom:4%;left:50%;transform:translateX(-50%);background:var(--dsw-alias-bg-layer-1,Canvas);border-radius:20px;padding:4px 12px}
.dpet-stage[data-large=true]{width:100vw;height:100vh;border:0;border-radius:0}
.dpet-stage[data-large=true] main{grid-template-columns: minmax(0,1fr) min(34vw,440px)}
@media(max-width:700px){.dpet-stage main,.dpet-stage[data-large=true] main{grid-template-columns:1fr;grid-template-rows:32% minmax(0,1fr)}.dpet-stage[data-large=true] main{grid-template-rows:45% minmax(0,1fr)}.dpet-stage footer,.dpet-stage header{padding:7px;gap:5px}.dpet-stage button{padding:5px 8px}}
`

export function Stage({stage}){
  const {skin,id}=stage,t=services.t
  const {settings,running,activity,chatRevision}=useSnapshot(['settings','running','activity','chatRevision'])
  const modal=React.useRef(),figure=React.useRef(),log=React.useRef(),gaze=React.useRef(null)
  const sending=React.useRef(false)
  const held=React.useRef(null)
  const [size,resize]=React.useState(192),[large,enlarge]=React.useState(false)
  const draftKey=JSON.stringify([skin,id])
  const [rows,setRows]=React.useState([]),[draft,setDraft]=React.useState(()=>drafts.get(draftKey)||''),[error,warn]=React.useState('')
  function edit(text){
    if(text)drafts.set(draftKey,text)
    else drafts.delete(draftKey)
    setDraft(text)
  }
  const [busy,lock]=React.useState(false)
  const close=()=>{if(store.get().stage===stage)store.put({stage:null})}
  const meta=skinMeta(skin),art=appearance(meta,settings)
  const label=companionName(skin)
  const name=skin==='deepseek'&&label==='Deepseek'?'DeepSeek':label
  const voice=useStageVoice({
    t,profile:settings.voices?.[skin],lang:services.language(),warn,edit,send,source:()=>sessionEvents(id),
    draft:()=>drafts.get(draftKey)||'',running:()=>store.get().running || sending.current,
    valid:()=>store.get().stage===stage && valid(stage)
  })
  const listen=voice.phase==='listening',talk=voice.phase==='speaking'
  const last=rows.slice().reverse().find(row=>!row.mine)?.text
  React.useEffect(()=>{
    if(!valid(stage))return close()
    const element=modal.current
    element.showModal()
    const observer=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect
      resize(Math.max(32,Math.floor(Math.min(width,height)*.93)))
    })
    observer.observe(figure.current)
    return ()=>{
      observer.disconnect()
      element.close()
    }
  },[])
  React.useEffect(()=>{
    if(!valid(stage))return close()
    const source=sessionEvents(id)
    if(!source?.getSnapshot){warn('stage.unavailable');return}
    let raf
    function read(){
      raf=0
      const node=log.current
      const follow=node && node.scrollHeight-node.clientHeight-node.scrollTop<48
      setRows(transcript(source.getSnapshot()?.entries))
      if(follow)requestAnimationFrame(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight})
    }
    read()
    const off=source.subscribe?.(()=>{if(!raf)raf=requestAnimationFrame(read)})
    return ()=>{if(raf)cancelAnimationFrame(raf);off?.()}
  },[chatRevision,id])
  async function send(raw=draft,allowed=()=>!voice.phase){
    const text=raw.trim()
    if(!text||store.get().running||!sessionEvents(id)?.getSnapshot||sending.current||!allowed()||!valid(stage))return false
    sending.current=true
    lock(true);warn('')
    let expired=false
    try{
      const api=services.sessions
      const result=await bounded(api.using(id,{source:'workspaceOperation'},ref=>{
        if(expired||!allowed()||store.get().stage!==stage||!valid(stage)||api!==services.sessions)throw Error()
        return ref.binding.session.prompt([{type:'text',text}],'queue')
      }))
      if(!result?.ok)throw Error()
      if(drafts.get(draftKey)===raw)edit('')
      return true
    }catch{warn('stage.sendFailed');return false}finally{expired=true;sending.current=false;lock(false)}
  }
  const pose=listen?'waiting':talk?'idle-calm':(running||voice.phase==='waiting')?(activity==='reading'?'reading':'thinking'):'idle-calm'
  const button=(key,onClick,props={})=>h('button',{type:'button',onClick,...props},t('stage.'+key))
  function press(e){
    if(held.current!==null||voice.phase||e.repeat)return
    if(e.type==='pointerdown'){
      if(e.button!==0||!e.isPrimary)return
      e.currentTarget.setPointerCapture(e.pointerId)
    }else if(![' ','Enter'].includes(e.key))return
    e.preventDefault()
    held.current=e.pointerId??e.key
    voice.begin('hold')
  }
  function release(e){
    if(held.current!==(e.pointerId??e.key))return
    held.current=null
    if(e.type==='pointercancel'||e.type==='lostpointercapture')voice.stop()
    else voice.finishInput()
  }
  React.useEffect(()=>{if(!voice.holding)held.current=null},[voice.holding])
  const animated=behavior(settings,'animations')
  return h('dialog',{className:'dpet-stage',ref:modal,'data-large':large,'aria-label':t('stage.open'),
    onCancel:e=>{e.preventDefault();close()},onKeyDown:e=>e.stopPropagation(),
    onPointerMove:e=>{
      const b=figure.current.getBoundingClientRect()
      const clamp=v=>Math.min(1,Math.max(-1,v))
      gaze.current={x:clamp((e.clientX-b.left-b.width/2)*2/size),y:clamp((e.clientY-b.top-b.height/2)*2/size)}
    },onPointerLeave:()=>{gaze.current=null}},
    h('style',null,css),
    h('header',null,h('strong',null,name),button(large?'split':'large',()=>enlarge(!large)),h(ModeButton,{action:'stage-close',back:true,skin,settings,t,name,onClick:close})),
    h('main',null,h('figure',{ref:figure},
      h('div',{className:'dsh-desk-pet','data-pet':'calm','data-pet-pose':pose,'data-pet-skin-kind':skinKindOf(skin),
        'data-pet-animated':String(animated),'data-pet-motion':settings.motionStyle,style:{position:'relative',width:size,height:size,...motionStyle(meta)}},
        art?.rig?h(RigArt,{key:art.id,meta:art,size,pose,animated,recordedOnly:settings.recordedOnly,quality:settings.rigQuality,
          stage:true,voice:voice.pulse,attentive:behavior(settings,'pointerReaction'),gaze,autonomous:behavior(settings,'autonomous'),decorations:settings.decorations}):
          h(skinKindOf(skin)==='layers'?WhaleArt:PetArt,{skin,pose,size,level:'calm'})),
      h('span',{role:'status'},t(voice.phase?'stage.'+voice.phase:'pose.'+pose))),
      h('article',null,h('section',{ref:log,role:'log'},rows.length?rows.map((row,i)=>h('p',{key:i,'data-mine':row.mine},row.text)):t('stage.start')),
        h('footer',null,h('textarea',{value:draft+voice.partial,rows:2,disabled:busy||!!voice.phase,placeholder:t('stage.input'),'aria-label':t('stage.input'),
          onChange:e=>edit(e.target.value),onKeyDown:e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}}}),
          voice.mic&&voice.hold&&(!voice.phase||voice.holding)&&h('button',{type:'button',key:'hold','data-action':'voice-hold',
            disabled:!voice.holding&&(busy||running||!!draft),style:{touchAction:'none',userSelect:'none'},
            onPointerDown:press,onPointerUp:release,onPointerCancel:release,onLostPointerCapture:release,
            onKeyDown:press,onKeyUp:release,onBlur:()=>{
              if(typeof held.current==='string'){held.current=null;voice.stop()}
            },onContextMenu:e=>e.preventDefault()},
            t(voice.holding?(voice.phase==='listening'?'mic.release':'stage.processing'):'mic.press')),
          voice.phase ? h(React.Fragment,null,
            voice.local&&(listen||voice.monitoring)&&h('meter',{ref:voice.meter,min:0,max:100,'aria-label':t('mic.level'),style:{width:70}}),
            listen&&!voice.loop&&!voice.holding&&button('finishInput',voice.finishInput,{'data-action':'voice-finish'}),
            button(voice.loop?'hangup':voice.holding||listen||voice.phase==='processing'?'cancel':'stop',voice.stop,{'data-action':'voice-stop',className:'dp-stop'}),
            voice.loop && talk && button(voice.streaming?'skip':'interrupt',voice.interrupt,{'data-action':'voice-interrupt'}))
          : h(React.Fragment,null,
            voice.mic && button('mic',()=>voice.begin('mic'),{disabled:busy}),
            voice.tts && button('read',()=>voice.begin('read',last),{disabled:!last||busy}),
            voice.mic && voice.tts && button('loop',()=>voice.begin('loop'),{'data-action':'voice-loop',disabled:busy||running}),
            button('send',()=>send(),{disabled:busy||running||!draft.trim()||!sessionEvents(id)?.getSnapshot,className:'dp-send'})),
          !voice.phase && h(VoiceSetup,{key:skin,skin,t,disabled:busy}),
          h('small',{role:'status'},t(error||(voice.monitoring?'mic.monitor':voice.loop?'stage.autoHint':voice.holding?'mic.holdHint':'stage.hint')))))))
}
