import {React,h} from './runtime.js'

// Only index translated controls. Private prompts and chat content stay out of search.
const groups={
  display:'size thresholds',
  placement:'place.title place.desktop place.free place.composer snapToSurface physicsMotion passThrough quickMenu position.reset',
  behavior:'basicMode focusMode chatter autonomous pointerReaction nap dayCycle',
  motion:'animations decorations routines',
  notifications:'notify notify.whenFocused',
  tools:'hub.stats'
}
const destinations=[
  ['installed','.dp-mode-labels','mode.title mode.enter mode.exit stage.open'],
  ['preferences','[data-action="voice-setup"]','stage.voice stage.language stage.voiceName stage.rate stage.volume stage.cloud stage.read mic.title mic.local mic.language mic.hold mic.barge'],
  ['installed','.dp-persona','role.title role.prompt role.address'],
  ['installed','.dp-models','model.title photo.mode photo.context'],
  ['installed','[data-action="preview-toggle"]','preview.open profile.title fx.title'],
  ['installed','.dp-current details.dp-lines:not(.dp-models,.dp-persona)','lines.title'],
  ['store','.dp-search','skin.store updateAlerts.label'],
  ['import','.dp-maker','skin.import'],
  ['import','.dp-create','maker.title create.quick'],
  ['import','.dp-create','create.advanced create.batch'],
  ['mine',null,'skin.mine']
]

export function SettingsSearch({t,show,openMaker,busy}){
  const [text,setText]=React.useState('')
  const root=React.useRef(null)
  const pending=React.useRef(null)
  React.useEffect(()=>{
    if(!pending.current)return
    const [tab,selector]=pending.current
    pending.current=null
    const panel=root.current?.closest('.dpet-settings')
    const item=(selector && panel?.querySelector(selector)) || panel?.querySelector('[data-action="tab-'+tab+'"]')
    if(!item)return
    const section=item.closest('details')
    if(section)section.open=true
    const target=section?.querySelector('summary') || item.querySelector('input,button') || item
    target.focus({preventScroll:true})
    target.scrollIntoView({block:'nearest'})
  })
  const query=text.trim().toLowerCase()
  const matches=[]
  if(query){
    const index=[...destinations,...Object.entries(groups).map(([key,values])=>[
      'preferences','[data-group="'+key+'"]','group.'+key+' '+values.split(' ').map(v=>v.includes('.')?v:v+'.label').join(' ')
    ])]
    for(const [tab,selector,keys] of index){
      const labels=keys.split(' ').map(key=>t(key))
      const found=labels.filter(label=>label.toLowerCase().includes(query))
      if(found.length)matches.push({tab,selector,advanced:keys.startsWith('create.advanced'),title:[...new Set([labels[0],...found])].join(' · ')})
    }
  }
  function go(row){
    if(!row || busy)return
    pending.current=[row.tab,row.selector]
    if(row.selector==='.dp-create')openMaker(row.advanced)
    else show(row.tab,false)
    setText('')
  }
  return h('div',{ref:root},
    h('div',{className:'dp-search'},h('input',{type:'search',value:text,placeholder:t('finder.search'),
      'aria-label':t('finder.search'),onChange:e=>setText(e.target.value),onKeyDown:e=>{
        if(e.nativeEvent?.isComposing)return
        if(e.key==='Escape' && text){e.stopPropagation();setText('')}
        if(e.key==='Enter' && query){e.preventDefault();go(matches[0])}
      }})),
    query && h('div',{className:'dp-detail',style:{marginTop:6,maxHeight:200,overflow:'auto'}},
      !matches.length && h('span',{className:'dp-note',role:'status'},t('finder.empty')),
      matches.map(row=>h('button',{key:row.title,type:'button',disabled:busy,style:{textAlign:'left',height:'auto',whiteSpace:'normal'},
        onClick:()=>go(row)},row.title))))
}
