import { isAICompanion } from '../../actions.js'
import { appearance } from './skins.js'
import { RigArt } from './rig-art.js'
import { personality,customLines,preset } from './personality.js'
import { timing,playback,availableReactions,sequenceParts } from './sequence.js'
import { prefersReducedMotion } from './motion.js'
import { movement, motionStyle, behavior, store, localPose, writeSettings } from './state.js'
import { idleActivities,rotateChoice,petEffects, poseKeys, actions, resolvePose } from '../../actions.js'
import { React, h, services } from './runtime.js'
import { PetArt, WhaleArt } from './artwork.js'

const tourEvents=['idle-calm','thinking','reading','executing','waiting','celebrating','idle-full','petted','grabbed','falling','landing','error']

// Local controls only. Never dispatch a session event or change the active skin.
export function PosePreview({ skins, current, t, profile }) {
  const [undo,setUndo]=React.useState(null)
  const [compare, setCompare] = React.useState(false)
  const [frame, setFrame] = React.useState(null)
  const [paused, setPaused] = React.useState(false)
  const [opened, setOpened] = React.useState(false)
  const stage=React.useRef(null)
  const [offscreen,setOffscreen]=React.useState(false)
  React.useEffect(()=>{
    if(!opened || !stage.current)return
    let outside=false
    const sync=()=>setOffscreen(outside || !!document.hidden)
    const observer=window.IntersectionObserver && new window.IntersectionObserver(([entry])=>{
      outside=!entry.isIntersecting
      sync()
    })
    observer?.observe(stage.current)
    document.addEventListener('visibilitychange',sync)
    sync()
    return ()=>{
      observer?.disconnect()
      document.removeEventListener('visibilitychange',sync)
    }
  },[opened])
  const [pose, setPose] = React.useState('idle-calm')
  const skin = skins.find(item => item.id === current)
  const [step,setStep]=React.useState(-1)
  const settings = store.get().settings
  const standard = settings.defaultActions[skin?.id] === true
  const selected = localPose(settings, skin, pose)
  const sequence = !standard && !selected && settings.routines && skin?.motion?.sequences?.[pose]
  const groups=!standard && !selected && settings.routines ? availableReactions(skin,pose) : []
  const recent=React.useRef({})
  function pickReaction(event,list){
    return rotateChoice(list,recent.current[event]??=[])
  }
  const animated = behavior(settings,'animations') && !prefersReducedMotion()
  const [timeline,setTimeline]=React.useState([])
  const [run,setRun]=React.useState(0)
  const last = React.useRef({})
  function tour(){
    const frames=[]
    for(const event of tourEvents){
      const custom=localPose(settings,skin,event)
      const bundle=!idleActivities.includes(event) && !standard && !custom && settings.routines && pickReaction(event,availableReactions(skin,event))
      const seq=bundle || (!standard && !custom && settings.routines && skin.motion?.sequences?.[event])
      const {intro,loop,pick,end}=sequenceParts(skin,seq,false)
      const clock=timing(event,seq,skin.motion)
      for(const frame of playback({intro,loop,pick,end},clock))frames.push({...frame,event,bundle,key:frame.key||custom})
    }
    frames.push({rest:true,key:'idle-calm'})
    setFrame(null);setPaused(false);setTimeline(frames);setRun(n=>n+1);setStep(0)
  }
  function replay(repeat,explicit) {
    const bundle=repeat?null:explicit||pickReaction(pose,groups)
    const seq=bundle||sequence
    const {intro,loop,pick,end} = sequenceParts(skin,seq,repeat,last.current[pose])
    if (pick) last.current[pose]=pick
    const clock=timing(pose,seq,skin.motion,bundle && idleActivities.includes(pose)?personality(skin).duration:null,{intro,loop})
    const frames=playback({intro,loop,pick,end},clock).map(frame=>({...frame,bundle}))
    frames.push({key:'idle-calm',rest:true})
    setFrame(null)
    setPaused(false)
    setTimeline(frames)
    setRun(n=>n+1)
    setStep(0)
  }
  React.useEffect(()=>setStep(-1),[skin?.id,pose,opened,standard,selected,animated,sequence])
  const sample=timeline[step]
  const scene=tourEvents.indexOf(sample?.event)
  const remaining=React.useRef(null)
  React.useEffect(()=>{
    if(!sample?.ms || !opened || paused || offscreen || !window.setTimeout)return
    const ms=remaining.current?.sample===sample?remaining.current.ms:sample.ms
    const started=Date.now()
    const timer=window.setTimeout(()=>setStep(step+1),ms)
    return ()=>{
      window.clearTimeout(timer)
      remaining.current={sample,ms:Math.max(1,ms-(Date.now()-started))}
    }
  },[step,sample,opened,paused,offscreen])
  function jumpTo(index){
    const start=timeline.findIndex(item=>item.event===tourEvents[index])
    if(start>=0)setStep(start)
  }
  if (!skin) return null
  const layerSkin = skin.kind !== 'slime'
  const defined = key => !layerSkin || !!skin.poses?.[key]?.body
  const alternatives = animated && !sequence?.loop?.some(defined)
    ? (sequence?.variants || []).filter(defined) : []
  const weights = new Map()
  for (const key of alternatives) weights.set(key,(weights.get(key)||0)+1)
  const count = poseKeys.filter(defined).length
  const fallbackName = key => {
    const alternative = actions[key].fallback
    if (alternative && defined(alternative)) return t('pose.' + alternative)
    return defined('idle-calm') ? t('pose.idle-calm') : t('skin.slime')
  }
  const actual = selected || resolvePose(skin, pose, standard)
  const saved = settings.poseOverrides[skin.id] || {}
  const missing = !standard && saved[pose] && !selected
  const custom = standard || skin.motion?.bindings || skin.motion?.pastimes || skin.motion?.reactions || skin.motion?.sequences || Object.keys(saved).length
  function assign(target) {
    setUndo(null)
    const map = { ...saved }
    if (target) map[pose] = target
    else delete map[pose]
    const poseOverrides = { ...settings.poseOverrides }
    if (Object.keys(map).length) poseOverrides[skin.id] = map
    else delete poseOverrides[skin.id]
    selectPose(pose)
    writeSettings({ poseOverrides })
  }
  const clip = !appearance(skin,settings,skins).rig && skin.motion?.strips?.[actual]
  const frameIndex = frame?.skin === skin.id && frame.pose === pose && clip && frame.index < clip.frames ? frame.index : null
  function scrub(index) {
    setStep(-1)
    setFrame({ skin: skin.id, pose, index })
    setPaused(true)
  }
  function picture(key, size) {
    const playing = size === 128 && sample
    if (playing?.event) key=playing.event
    if (playing?.rest) key='idle-calm'
    const literal = playing?.key || localPose(settings, skin, key)
    const level = actions[key].level || 'calm'
    const visualPose = isAICompanion(skin) && literal ? literal : key
    const art=appearance(skin,settings,skins)
    if(art.rig && size===128)return h('div',{key:skin.id,style:{position:'relative',width:size,height:size}},
      h(RigArt,{key:art.id+':'+art.revision+':'+settings.recordedOnly,recordedOnly:settings.recordedOnly,meta:art,size,level,pose:literal||key,event:key,decorations:settings.decorations,quality:settings.rigQuality,effect:settings.effectOverrides[skin.id]?.[key] ?? playing?.bundle?.effect,animated,suspended:offscreen,frozen:paused,replay:run}))
    return h('div', { key: skin.id + key + (size === 128 ? run : ''), 'data-pet-pose': visualPose, 'data-pet-skin':skin.id,
      'data-pet-motion': settings.motionStyle, 'data-pet-fx-enabled':String(settings.decorations && animated),
      'data-pet-frame': literal || key, 'data-pet-skin-kind': skin.kind,
      'data-pet-animated': String(size === 128 && animated),
      'data-flight-preview': animated && size === 128 ? key : undefined, 'data-pet-paused': paused || offscreen ? 'true' : 'false', 'data-pet': level,
      style: { ...motionStyle(skin), width: size, height: size, position: 'relative', flexShrink: 0 } },
      h(layerSkin ? WhaleArt : PetArt, { level, reactionEffect:playing?.bundle?.effect, event:key, pose: literal || key, literal:!!literal, size, skin: art.id, preview: key, frame: size === 128 ? frameIndex : null }))
  }
  const control = { minWidth: 0, maxWidth: '100%', border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 6,
    padding: '5px 8px', font: 'inherit', background: 'var(--dsw-alias-bg-layer-1)', color: 'inherit' }
  const button = { minWidth: 0, maxWidth: '100%' }
  function selectPose(next) {
    setFrame(null)
    setPaused(false)
    setStep(-1)
    setPose(next)
  }
  const move = step => selectPose(poseKeys[(poseKeys.indexOf(pose) + step + poseKeys.length) % poseKeys.length])
  const fx=settings.effectOverrides[skin.id] || {}
  function setFx(value){
    const next={...fx}, effectOverrides={...settings.effectOverrides}
    if(value)next[pose]=value
    else delete next[pose]
    if(Object.keys(next).length) effectOverrides[skin.id]=next
    else delete effectOverrides[skin.id]
    selectPose(pose)
    writeSettings({effectOverrides})
  }
  function applyStyle(style){
    const personalities={...settings.personalities}
    const map={...settings.movement}
    const values={...map[skin.id]}
    if(style==='auto'){
      delete personalities[skin.id]
      delete values.sway
    }else{
      personalities[skin.id]=style
      values.sway=style==='quiet'?0.4:style==='playful'?1.3:1
    }
    if(values.sway!=null||values.seat!=null)map[skin.id]=values
    else delete map[skin.id]
    writeSettings({movement:map,personalities})
  }
  const tuning=movement(skin)
  function setMovement(key,value){
    const next={...settings.movement}
    if(key)next[skin.id]={...next[skin.id],[key]:value}
    else delete next[skin.id]
    writeSettings({movement:next})
  }
  function slider(key,min,max,step,scale){
    return h('label',{className:'dp-size'},t('motion.'+key),
      h('input',{type:'range',min,max,step,value:tuning[key],'data-action':'motion-'+key,onChange:e=>setMovement(key,Number(e.target.value))}),
      h('span',null,Math.round(tuning[key]*scale)+'%'))
  }
  function restoreActions(){
    setUndo({saved,paused:standard})
    const overrides={...settings.poseOverrides},defaults={...settings.defaultActions}
    delete overrides[skin.id]
    delete defaults[skin.id]
    selectPose(pose)
    writeSettings({poseOverrides:overrides,defaultActions:defaults})
  }
  function undoReset(){
    const poseOverrides={...settings.poseOverrides,[skin.id]:undo.saved}
    const defaultActions={...settings.defaultActions,[skin.id]:undo.paused}
    setUndo(null)
    selectPose(pose)
    writeSettings({poseOverrides,defaultActions})
  }
  function pauseActions(value){
    setUndo(null)
    selectPose(pose)
    writeSettings({defaultActions:{...settings.defaultActions,[skin.id]:value}})
  }
  const lang=services.language()
  const displayed=sample?.event||pose
  const local=localPose(settings,skin,displayed)
  const activeSet=sample?.bundle
  const candidates=sample?.event||sample?.rest||!animated?[]:groups
  const customText=customLines(settings.lines[skin.id+':'+lang+':'+displayed])
  const canSpeak=!sample?.event || !idleActivities.includes(displayed)
  const text=canSpeak && (customText[0]||activeSet?.[lang]||preset(skin,displayed,lang))
  const effect=fx[displayed]||activeSet?.effect||skin.motion?.effects?.[displayed]||'auto'
  const drawing=(!sample?.rest && sample?.key)||local||resolvePose(skin,displayed,standard)||displayed
  const motionSource=local?'hub.local':activeSet||candidates.length||animated && !standard && settings.routines && skin.motion?.sequences?.[displayed]?'bind.sequence':'bind.auto'
  const effectLabel=!animated||!settings.decorations?t('hub.disabled'):
    fx[displayed]?t('hub.local')+' · '+t('fx.'+effect):
    !activeSet && candidates.some(g=>g.effect)?t('hub.bySet'):t('fx.'+effect)
  const lineLabel=!behavior(settings,'chatter')?t('hub.disabled'):
    customText.length?t('hub.local')+' · '+text:
    !activeSet && candidates.some(g=>g[lang])?t('hub.bySet'):text
  return h('details', { name:'dp-installed',style:{fontSize:'13px'},onToggle:e=>setOpened(e.currentTarget.open) },
    h('summary', { 'data-action': 'preview-toggle', 'aria-expanded': opened,
      onClick: () => { selectPose(pose); setOpened(!opened) } }, t('preview.open')),
    h('div',{hidden:!opened},profile,
      layerSkin && h('div',{className:'dp-actions'},
        h('span',{className:'dp-note'},t('hub.style')),
        ['quiet','focused','playful','auto'].map(style=>h('button',{key:style,type:'button','data-style':style,onClick:()=>applyStyle(style)},
          t(style==='focused'?'hub.natural':'profile.'+style))))),
    opened && h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center', alignItems: 'center', padding: '0 0 14px' } },
      h('div',{ref:stage,'data-pet-paused':offscreen?'true':undefined},picture(pose, 128)),
      h('div', { style: { display: 'grid', gap: 8, flex: '1 1 234px', minWidth: 0 } },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
          h('span', { style:{flexShrink:0} },t('bind.event')),
          h('button', { type: 'button', style: button, 'aria-label': t('preview.prev'), onClick: () => move(-1) }, '‹'),
          h('select', { 'aria-label': t('bind.event'), 'data-action': 'preview-pose', value: pose,
            style: { ...control, flex: 1 }, onChange: event => selectPose(event.target.value) },
            poseKeys.map(key => h('option', { key, value: key }, t('pose.' + key)+(saved[key] || fx[key] ? ' · '+t('bind.edited') : '')))),
          h('button', { type: 'button', style: button, 'aria-label': t('preview.next'), onClick: () => move(1) }, '›')),
        h('div', { className: 'dp-note', role: 'status' },
          h('span', { style: { color: 'var(--accent)', marginRight: 8 } }, (poseKeys.indexOf(pose) + 1) + ' / ' + poseKeys.length),
          h('span', { 'data-action': 'trigger-hint' }, t('trigger.' + pose))),

          h('div', { style:{ display:'grid', gap:6 } },
            h('div',{className:'dp-note dp-effective','data-action':'effective'},
              h('div',null,t('hub.drawing')+' · '+t(motionSource)+' · '+t('pose.'+drawing)),
              layerSkin && h('div',null,t('fx.title')+' · '+effectLabel),
              text && h('div',null,t('lines.title')+' · '+lineLabel)),
            missing && h('div', { className:'dp-head', role:'status' },
              h('span', { className:'dp-note' }, t('bind.missing',{pose:t('pose.'+saved[pose])})),
              h('button', { type:'button', 'data-action':'forget-pose', onClick:()=>assign('') }, t('bind.forget'))),
            !standard && poseKeys.some(defined) && h('label', { className:'dp-head' },
              t('bind.show'),
              h('select', { style:control, 'data-action':'pose-override', value:selected || '',
                onChange:e => assign(e.target.value) },
                h('option', { value:'' }, t('bind.auto') + (sequence||groups.length?' · '+t('bind.sequence'):!selected && actual && pose!==actual ? ' · ' + t('pose.'+actual) : '')),
                poseKeys.filter(defined).map(k => h('option',{ key:k, value:k },t('pose.'+k))))),
            animated && groups.length>0 && h('div',null,
              h('span',{className:'dp-note','data-action':'preview-choices'},t(idleActivities.includes(pose)?'hub.idlePreview':'hub.auto')),
              h('div',{className:'dp-actions'},groups.map((group,n)=>h('button',{type:'button',key:n,
                'data-reaction':n,'aria-pressed':sample?.bundle===group,
                onClick:()=>replay(false,group)},t('hub.route',{n:n+1})+' ×'+group.weight))),
              sample?.bundle?.[services.language()] && h('div',{className:'dp-example','data-action':'reaction-line'},
                t('hub.original')+' · '+sample.bundle[services.language()])),
            !groups.length && weights.size>1 && h('div',{className:'dp-note','data-action':'preview-choices'},
              t(weights.size===alternatives.length?'hub.rotate':'hub.weighted')+' · '+
              [...weights].map(([key,n])=>t('pose.'+key)+(n>1?' ×'+n:'')).join(' / ')),
            selected && h('div',{className:'dp-edited',role:'status'},
              t('bind.result',{event:t('pose.'+pose),pose:t('pose.'+selected)})),
            selected && (skin.motion?.sequences?.[pose]||skin.motion?.reactions?.[pose]) && settings.routines && h('span',{className:'dp-note'},t('bind.manual')),
            !selected && !undo && h('span',{className:'dp-note'},t(standard?'bind.paused':'bind.autoSave')),
            standard && h('button',{type:'button',onClick:()=>pauseActions(false)},t('bind.resume')),
            undo && h('div',{className:'dp-actions',role:'status'},h('span',{className:'dp-note'},t('bind.resetDone')),
              h('button',{type:'button','data-action':'undo-actions',onClick:undoReset},t('bind.undo'))),
            !!Object.keys(saved).length && h('div',{className:'dp-actions'},
              !!saved[pose] && h('button',{type:'button','data-action':'reset-one-action',onClick:()=>assign('')},t('bind.resetOne')),
              h('button',{type:'button','data-action':'reset-actions',onClick:restoreActions},t('bind.resetAll')))),
            layerSkin && h('label',{className:'dp-head'},t('fx.title')+' · '+t('pose.'+pose),
              h('select',{style:control,'data-action':'pose-effect',value:fx[pose]||'',onChange:e=>setFx(e.target.value)},
                ['',...petEffects].map(k=>h('option',{key:k,value:k},k?t('fx.'+k):t('bind.auto')+' · '+t('fx.'+(skin.motion?.effects?.[pose]||'auto')))))),
            !!fx[pose] && h('button',{type:'button','data-action':'reset-effect',onClick:()=>setFx('')},t('fx.reset')),
            layerSkin && (!animated || !settings.decorations) && h('span',{className:'dp-note'},t('fx.disabled')),
        clip && h('details',{className:'dp-frames'},
          h('summary',{className:'dp-note',style:{cursor:'pointer',display:'list-item'}},t('bind.frame')+' · '+t('preview.strip',clip)),
          h('label', { className: 'dp-size' },
          h('span', null, frameIndex === null ? t('preview.strip', clip) :
            t('preview.frame') + ' ' + (frameIndex + 1) + '/' + clip.frames),
          h('input', { type: 'range', min: 1, max: clip.frames, step: 1, value: (frameIndex ?? 0) + 1,
            'data-action': 'preview-frame', 'aria-label': t('preview.frame'),
            onChange: e => scrub(Number(e.target.value) - 1),
            // A click on the first tick does not fire change when already at 1.
            onClick: e => scrub(Number(e.currentTarget.value) - 1),
            onKeyDown: e => { if (e.key === 'Home') scrub(0) } }))),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 5 } },
          animated && h('button',{type:'button','data-action':'preview-sequence',title:t('bind.testing'),onClick:()=>replay(false)},t('preview.try')),
          animated && h('button',{type:'button','data-action':'preview-tour',onClick:scene>=0?()=>selectPose(pose):tour},t(scene>=0?'hub.endTour':'hub.tour')),
          animated && pose==='petted' && sequence?.repeat?.length>0 && h('button',{type:'button','data-action':'preview-repeat',onClick:()=>replay(true)},t('preview.again')),
          (animated || frame) && !sample?.rest && h('button', { type: 'button', style: button, 'data-action': 'preview-pause', 'aria-pressed': paused,
            onClick: () => { setFrame(null); setPaused(!paused) } }, t(paused ? 'preview.play' : 'preview.pause')),
          h('button', { type: 'button', style: button, 'data-action': 'preview-all', 'aria-expanded': compare,
            onClick: () => setCompare(!compare) }, t('preview.all'))),
        scene>=0 && h('div',{className:'dp-tour','data-action':'tour-progress'},
          h('button',{type:'button','data-action':'tour-prev',disabled:scene===0,'aria-label':t('preview.prev'),onClick:()=>jumpTo(scene-1)},'‹'),
          h('div',null,h('span',null,(scene+1)+' / '+tourEvents.length+' · '+t('pose.'+sample.event)),
            h('progress',{max:tourEvents.length,value:scene+1,'aria-label':t('hub.tour')})),
          h('button',{type:'button','data-action':'tour-next',disabled:scene===tourEvents.length-1,'aria-label':t('preview.next'),onClick:()=>jumpTo(scene+1)},'›'),
          h('button',{type:'button','data-action':'tour-edit',onClick:()=>selectPose(sample.event)},t('hub.editScene'))),
        (layerSkin || !!custom) && h('details',{className:'dp-action-options'},
          h('summary',null,layerSkin?t('bind.advancedTitle'):t('bind.advanced')),
          h('div',{style:{display:'grid',gap:8,paddingBlock:8}},
            layerSkin && slider('seat',50,100,1,1),
            layerSkin && slider('sway',0,2,.05,100),
            settings.movement[skin.id] && h('button',{type:'button',onClick:()=>setMovement()},t('motion.reset')),
            !!custom && h('label',{className:'dp-toggle'},t('bind.useDefault'),
              h('input',{type:'checkbox',role:'switch','data-action':'default-actions',checked:standard,
                onChange:e=>pauseActions(e.target.checked)})))),
        sample && scene<0 && h('span',{className:'dp-note'},t('pose.'+(sample.rest?'idle-calm':sample.event || sample.key || actual || pose))),
        layerSkin && !selected && !sequence && !defined(pose) && actual !== skin.motion?.bindings?.[pose] && h('span', null, t('preview.fallback') + ' ' +
          fallbackName(pose))),
      compare && h('div', { style: { flexBasis: '100%' } },
        h('div', { style: { marginBottom: 8 } }, t('preview.coverage', { n: count, total: poseKeys.length })),
        count<poseKeys.length && h('p',{className:'dp-note'},poseKeys.filter(key=>!defined(key)).map(key=>
          t('pose.'+key)+' → '+t('pose.'+(localPose(settings,skin,key)||resolvePose(skin,key,standard)))).join(' · ')),
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(103px,1fr))', gap: 6 } },
          poseKeys.map(key => {
            const assigned = localPose(settings,skin,key) || (!standard && skin.motion?.bindings?.[key])
            const body = skin.poses?.[key]?.body
            const shared = body && poseKeys.find(other => skin.poses?.[other]?.body === body)
            return h('button', { key, type: 'button', 'data-compare': key, 'aria-pressed': pose === key,
              title: t('trigger.' + key), onClick: () => selectPose(key),
              style: { ...button, padding: 4, display: 'flex', alignItems: 'center', flexDirection: 'column',
                boxShadow: pose === key ? '0 0 0 2px var(--dsw-alias-brand-primary, #4d6bfe)' : undefined } },
              picture(key, 88), t('pose.' + key),
              assigned && defined(assigned) ? h('small',null,t('bind.show')+' · '+t('pose.'+assigned)) : !defined(key) ? h('small', null, t('preview.fallback') + ' ' + fallbackName(key)) :
                shared && shared!==key ? h('small', null, t('preview.reuseFrom',{name:t('pose.'+shared)})) : null)
          })))))
}
