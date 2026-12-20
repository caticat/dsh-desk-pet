import {React,h} from './runtime.js'
import {idleActivities,reactionEvents,petEffects,poseKeys} from '../../actions.js'

export function ReactionEditor({meta,setMeta,art,t,locked}){
  const [event,setEvent]=React.useState('petted')
  const [index,setIndex]=React.useState(0)
  const groups=meta.reactions||{}
  const options=groups[event]||[]
  const i=Math.min(index,options.length-1)
  const current=options[i]
  const available=poseKeys.filter(key=>art[key])
  const idle=meta.pastimes||[]
  const name=k=>t(['stretch','peek'].includes(k)?'hub.'+k:'pose.'+k)
  const button=(text,onClick,action,disabled)=>h('button',{type:'button',disabled:locked||disabled,onClick,'data-action':action},text)
  function save(items){
    setMeta({...meta,reactions:{...groups,[event]:items}})
  }
  function update(patch){
    save(options.map((row,n)=>n===i?{...row,...patch}:row))
  }
  function select(title,values,value,change,label,action){
    return h('label',null,title,h('select',{'aria-label':title||t('seq.add'),value,'data-action':action,disabled:locked,onChange:e=>change(e.target.value)},
      values.map(key=>h('option',{key,value:key},label(key)))))
  }
  return h('details',{name:'dp-making',className:'dp-community dp-reactions'},
    h('summary',null,t('hub.reactions')),
    h('p',{className:'dp-note'},t('hub.idleHint')),
    h('div',{className:'dp-actions'},idleActivities.map(key=>
      h('label',{key},h('input',{type:'checkbox',checked:idle.includes(key),'data-idle':key,disabled:locked,
        onChange:e=>setMeta({...meta,pastimes:e.target.checked?[...idle,key]:idle.filter(k=>k!==key)})}),name(key)))),
    h('p',{className:'dp-note'},t('hub.reactionHint')),
    h('div',{className:'dp-maker-meta'},
      select(t('bind.event'),reactionEvents,event,key=>{setEvent(key);setIndex(0)},key=>(idleActivities.includes(key)?t('hub.idleOnly')+' · ':'')+name(key),'reaction-event'),
      current && select(t('hub.reactions'),options.map((_,n)=>String(n)),String(i),v=>setIndex(Number(v)),v=>t('hub.route',{n:Number(v)+1}),'reaction-choice')),
    h('div',{className:'dp-actions'},
      button(t('hub.add'),()=>{
        save([...options,{fps:3,weight:1,loop:[art[event]?event:available[0]]}])
        setIndex(options.length)
      },'reaction-add',!available.length||options.length>=6),
      current && button(t('hub.remove'),()=>{save(options.filter((_,n)=>n!==i));setIndex(0)},'reaction-remove')),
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
      h('label',{className:'dp-head'},current.fps+' fps',h('input',{type:'range',min:1,max:12,value:current.fps,disabled:locked,onChange:e=>update({fps:Number(e.target.value)})}))))
}
