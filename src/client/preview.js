import { availableReactions,sequenceParts } from './sequence.js'
import { prefersReducedMotion } from './motion.js'
import { movement, motionStyle, behavior, store, localPose, writeSettings } from './state.js'
import { idleActivities,rotateChoice,petEffects, poseKeys, actions, resolvePose } from '../../actions.js'
import { React, h, services } from './runtime.js'
import { PetArt, WhaleArt } from './artwork.js'

// Local controls only. Never dispatch a session event or change the active skin.
export function PosePreview({ skins, current, t, profile }) {
  const [undo,setUndo]=React.useState(null)
  const [compare, setCompare] = React.useState(false)
  const [frame, setFrame] = React.useState(null)
  const [paused, setPaused] = React.useState(false)
  const [opened, setOpened] = React.useState(false)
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
    for(const event of ['idle-calm','thinking','reading','executing','celebrating','idle-full','petted']){
      const custom=localPose(settings,skin,event)
      const bundle=!idleActivities.includes(event) && !standard && !custom && settings.routines && pickReaction(event,availableReactions(skin,event))
      const seq=bundle || (!standard && !custom && settings.routines && skin.motion?.sequences?.[event])
      const {intro,loop,pick}=sequenceParts(skin,seq,false)
      const ms=1000/(seq?.fps||4)
      const length=skin.motion?.durations?.[event] || (event==='celebrating'?2000:1350)
      for(let i=0;i*ms<length;i++){
        const key=intro[i] || (loop.length?loop[(i-intro.length)%loop.length]:pick) || custom
        const span=Math.min(ms,length-i*ms)
        const prev=frames.at(-1)
        if(prev?.event===event && prev.key===key)prev.ms+=span
        else frames.push({event,bundle,key,ms:span})
      }
    }
    frames.push({rest:true,key:'idle-calm'})
    setFrame(null);setPaused(false);setTimeline(frames);setRun(n=>n+1);setStep(0)
  }
  function replay(repeat,explicit) {
    const bundle=repeat?null:explicit||pickReaction(pose,groups)
    const seq=bundle||sequence
    const {intro,loop,pick,end} = sequenceParts(skin,seq,repeat,last.current[pose])
    if (pick) last.current[pose]=pick
    const ms = 1000 / (seq?.fps || 4)
    const duration = skin.motion?.durations?.[pose] || actions[pose].duration ||
      Math.max(1800,(intro.length + loop.length)*ms)
    const frames = []
    for (let i=0; i*ms<duration; i++) {
      const key = i<intro.length ? intro[i] : loop.length ? loop[(i-intro.length)%loop.length] : pick
      const span = Math.min(ms,duration-i*ms)
      if (frames.length && frames.at(-1).key === key) frames.at(-1).ms += span
      else frames.push({key,bundle,ms:span})
    }
    for (const key of end) frames.push({key,bundle,ms:Math.min(ms,800/end.length)})
    frames.push({key:'idle-calm',rest:true})
    setFrame(null)
    setPaused(false)
    setTimeline(frames)
    setRun(n=>n+1)
    setStep(0)
  }
  React.useEffect(()=>setStep(-1),[skin?.id,pose,opened,standard,selected,animated,sequence])
  const sample=timeline[step]
  React.useEffect(()=>{
    if(!sample?.ms || !opened || paused || !window.setTimeout)return
    const timer=window.setTimeout(()=>setStep(step+1),sample.ms)
    return ()=>window.clearTimeout(timer)
  },[step,sample,opened,paused])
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
  const clip = skin.motion?.strips?.[actual]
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
    return h('div', { key: skin.id + key + (size === 128 ? run : ''), 'data-pet-pose': key,
      'data-pet-motion': settings.motionStyle, 'data-pet-fx-enabled':String(settings.decorations && animated),
      'data-pet-frame': literal || key, 'data-pet-skin-kind': skin.kind,
      'data-pet-animated': String(size === 128 && animated),
      'data-flight-preview': animated && size === 128 ? key : undefined, 'data-pet-paused': paused ? 'true' : 'false', 'data-pet': level,
      style: { ...motionStyle(skin), width: size, height: size, position: 'relative', flexShrink: 0 } },
      h(layerSkin ? WhaleArt : PetArt, { level, reactionEffect:playing?.bundle?.effect, event:key, pose: literal || key, literal:!!literal, size, skin: skin.id, preview: key, frame: size === 128 ? frameIndex : null }))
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
  return h('details', { name:'dp-installed',style:{fontSize:'13px'},onToggle:e=>setOpened(e.currentTarget.open) },
    h('summary', { 'data-action': 'preview-toggle', 'aria-expanded': opened,
      onClick: () => { selectPose(pose); setOpened(!opened) } }, t('preview.open')),
    h('div',{hidden:!opened},profile),
    opened && h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center', alignItems: 'center', padding: '0 0 14px' } },
      picture(pose, 128),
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
          animated && h('button',{type:'button','data-action':'preview-tour',onClick:tour},t('hub.tour')),
          animated && pose==='petted' && sequence?.repeat?.length>0 && h('button',{type:'button','data-action':'preview-repeat',onClick:()=>replay(true)},t('preview.again')),
          (animated || frame) && !sample?.rest && h('button', { type: 'button', style: button, 'data-action': 'preview-pause', 'aria-pressed': paused,
            onClick: () => { setFrame(null); setPaused(!paused) } }, t(paused ? 'preview.play' : 'preview.pause')),
          h('button', { type: 'button', style: button, 'data-action': 'preview-all', 'aria-expanded': compare,
            onClick: () => setCompare(!compare) }, t('preview.all'))),
        (layerSkin || !!custom) && h('details',{className:'dp-action-options'},
          h('summary',null,layerSkin?t('bind.advancedTitle'):t('bind.advanced')),
          h('div',{style:{display:'grid',gap:8,paddingBlock:8}},
            layerSkin && slider('seat',50,100,1,1),
            layerSkin && slider('sway',0,2,.05,100),
            settings.movement[skin.id] && h('button',{type:'button',onClick:()=>setMovement()},t('motion.reset')),
            !!custom && h('label',{className:'dp-toggle'},t('bind.useDefault'),
              h('input',{type:'checkbox',role:'switch','data-action':'default-actions',checked:standard,
                onChange:e=>pauseActions(e.target.checked)})))),
        sample && h('span',{className:'dp-note'},t('pose.'+(sample.rest?'idle-calm':sample.event || sample.key || actual || pose))),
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
