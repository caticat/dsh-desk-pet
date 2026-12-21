import {timing,playback} from './sequence.js'
import {idleDuration,idleDefaults} from './personality.js'
import {WhaleArt} from './artwork.js'
import {React,h,services} from './runtime.js'
import {actions,idleActivities,reactionEvents,petEffects,poseKeys} from '../../actions.js'

// Play the authored route once without changing the live companion or its history.
function RoutePreview({event,current,art,meta,t,locked}){
  const [step,setStep]=React.useState(-1)
  const loop=current.loop||[]
  const clock=timing(event,current,meta.motion,idleActivities.includes(event)?idleDuration(meta.personality):null)
  const frames=playback({intro:current.start||[],loop,end:current.end},clock)
  const missing=!loop.length || frames.some(f=>!art[f.key])
  const key=frames[step]?.key
  const [draft,setDraft]=React.useState(null)
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  React.useEffect(()=>{
    const urls=new Map(),poses={},strips={}
    function url(file){
      if(!urls.has(file))urls.set(file,URL.createObjectURL(file))
      return urls.get(file)
    }
    for(const [id,item] of Object.entries(art)){
      poses[id]={body:url(item.file)}
      for(const [layer,file] of Object.entries(item.layers||{}))poses[id][layer]=url(file)
      if(item.clip)strips[id]=item.clip
    }
    setDraft({poses,motion:{...meta.motion,effects:meta.effects,strips}})
    return ()=>{for(const src of urls.values())URL.revokeObjectURL(src)}
  },[art,meta.motion,meta.effects])
  React.useEffect(()=>setStep(-1),[current,event,art,locked])
  const delay=frames[step]?.ms
  React.useEffect(()=>{
    if(!delay)return
    const timer=window.setTimeout(()=>setStep(step+1<frames.length?step+1:-1),delay)
    return ()=>window.clearTimeout(timer)
  },[step,current,frames.length,delay])
  return h('div',null,
    h('div',{className:'dp-actions'},
      h('button',{type:'button','data-action':'reaction-preview',disabled:locked||missing,
        onClick:()=>setStep(step<0?0:-1)},t(step<0?'hub.trySet':'hub.stopSet')),
      h('span',{className:'dp-note'},t(missing?'maker.missingFrame':clock.compressed?'hub.fit':'hub.quickHint'))),
    key && draft?.poses[key] && h('div',{className:'dp-actions','data-action':'reaction-sample'},
      h('div',{'data-pet-pose':event,'data-pet-animated':String(!reduced),'data-pet-fx-enabled':String(!reduced),style:{position:'relative',width:104,height:104}},
        h(WhaleArt,{draft,pose:key,event,size:104,level:actions[event]?.level,reactionEffect:current.effect,frame:reduced?0:null})),
      h('span',{style:{overflowWrap:'anywhere',flex:1}},current[services.language()]||current.zh||current.en)))
}

export function ReactionEditor({meta,setMeta,art,t,locked,expanded}){
  const [event,setEvent]=React.useState('petted')
  const [index,setIndex]=React.useState(0)
  const [undo,setUndo]=React.useState(null)
  const [open,setOpen]=React.useState(false)
  const groups=meta.reactions||{}
  const options=groups[event]||[]
  const i=Math.min(index,options.length-1)
  const current=options[i]
  const available=poseKeys.filter(key=>art[key])
  const idle=meta.pastimes||[]
  const activeIdle=idle.length?idle:idleDefaults(meta.personality)
  const name=k=>t(['stretch','peek'].includes(k)?'hub.'+k:'pose.'+k)
  const button=(text,onClick,action,disabled)=>h('button',{type:'button',disabled:locked||disabled,onClick,'data-action':action},text)
  function save(items,removing=false){
    setUndo(removing?{items,event,options,i}:null)
    setMeta({...meta,reactions:{...groups,[event]:items}})
  }
  function update(patch){
    save(options.map((row,n)=>n===i?{...row,...patch}:row))
  }
  function select(title,values,value,change,label,action){
    return h('label',null,title,h('select',{'aria-label':title||t('seq.add'),value,'data-action':action,disabled:locked,onChange:e=>change(e.target.value)},
      values.map(key=>h('option',{key,value:key},label(key)))))
  }
  return h('details',{name:'dp-making',className:'dp-community dp-reactions',onToggle:e=>setOpen(e.currentTarget.open)},
    h('summary',null,t('hub.reactions')),
    h('p',{className:'dp-note'},t('hub.idleHint')),
    h('div',{className:'dp-actions'},idleActivities.map(key=>
      h('label',{key},h('input',{type:'checkbox',checked:idle.includes(key),'data-idle':key,disabled:locked,
        onChange:e=>setMeta({...meta,pastimes:e.target.checked?[...idle,key]:idle.filter(k=>k!==key)})}),name(key)))),
    h('p',{className:'dp-note'},t('hub.reactionHint')),
    h('div',{className:'dp-maker-meta'},
      select(t('bind.event'),reactionEvents,event,key=>{setEvent(key);setIndex(0);setUndo(null)},key=>(idleActivities.includes(key)?t('hub.idleOnly')+' · ':'')+name(key),'reaction-event'),
      current && select(t('hub.reactions'),options.map((_,n)=>String(n)),String(i),v=>setIndex(Number(v)),v=>t('hub.route',{n:Number(v)+1}),'reaction-choice')),
    h('div',{className:'dp-actions'},
      button(t('hub.add'),()=>{
        save([...options,{fps:3,weight:1,loop:[art[event]?event:available[0]]}])
        setIndex(options.length)
      },'reaction-add',!available.length||options.length>=6),
      current && button(t('hub.remove'),()=>{save(options.filter((_,n)=>n!==i),true);setIndex(Math.max(0,i-1))},'reaction-remove'),
      undo && undo.event===event && undo.items===options && button(t('hub.undoSet'),()=>{
        save(undo.options);setIndex(undo.i)
      },'reaction-undo')),
    !available.length && h('p',{className:'dp-note'},t('hub.needImage')),
    current && idleActivities.includes(event) && !activeIdle.includes(event) && h('div',{className:'dp-warning'},
      t('hub.inactiveIdle'),button(t('hub.enableIdle'),()=>setMeta({...meta,pastimes:[...activeIdle,event]}),'reaction-enable-idle')),
    current && h('div',null,
      ['start','loop','end'].map(phase=>{
        const list=current[phase]||[]
        return h('div',{className:'dp-actions',key:phase},
          h('span',null,t('seq.'+phase)),
          list.map((key,n)=>h('button',{type:'button',key:n,disabled:locked || phase==='loop'&&list.length===1,
            title:t('hub.removeFrame'),onClick:()=>update({[phase]:list.filter((_,j)=>j!==n)})},name(key)+(art[key]?'':' ⚠')+' ×')),
          list.length<24 && select('', ['',...available],'',v=>v&&update({[phase]:list.concat(v)}),k=>k?name(k):t('seq.add'),'reaction-'+phase))
      }),
      h('div',{className:'dp-maker-meta'},
        select(t('fx.title'),['',...petEffects],current.effect||'',effect=>update({effect}),k=>t('fx.'+(k||'auto')),'reaction-effect'),
        select(t('hub.weight'),Array.from({length:10},(_,n)=>String(n+1)),String(current.weight),v=>update({weight:Number(v)}),v=>v,'reaction-weight'),
        ...['zh','en'].map(lang=>h('label',{key:lang},t('hub.'+lang),
          h('input',{type:'text',maxLength:32,disabled:locked,value:current[lang]||'','data-reaction-line':lang,onChange:e=>update({[lang]:e.target.value})})))),
      expanded && open && h(RoutePreview,{event,current,art,meta,t,locked}),
      h('label',{className:'dp-head'},current.fps+' fps',h('input',{type:'range',min:1,max:12,value:current.fps,disabled:locked,onChange:e=>update({fps:Number(e.target.value)})}))))
}
