import {normalizeModeLabels} from '../../actions.js'
import {React,h,services} from './runtime.js'
import {skinMeta} from './skins.js'
import {store,writeSettings} from './state.js'

function captions(skin,t,lang,custom){
  return {enter:t('mode.enter'),exit:t('mode.exit'),...skinMeta(skin)?.modeLabels?.[lang],...custom?.[lang]}
}

function symbol(enter){
  return h('svg',{width:16,height:16,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
    strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true,style:{flex:'none'}},
    enter?h('path',{d:'M20.6 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.6 14Z M17 3v6m-3-3h6'}):
      h('path',{d:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5'}))
}

export function ModeButton({skin,settings,t,name,action,onClick,back=false}){
  const label=captions(skin,t,services.language(),settings.modeLabels?.[skin])[back?'exit':'enter']
  const hint=(back?t('mode.back'):t('mode.start'))+' · '+name+(back?' (Esc)':'')
  return h('button',{type:'button','data-action':action,onClick,title:hint,'aria-label':label+' · '+hint,
    style:{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:6,maxWidth:'100%',padding:'6px 12px',
      color:'inherit',background:back?'#eba5281a':'#8071ed1c',border:'1px solid '+(back?'#cf8c284d':'#8773de50'),
      borderRadius:14,fontSize:13,fontWeight:550,cursor:'pointer'}},
    symbol(!back),h('span',{style:{overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}},label))
}

export function ModeSettings({skin,settings,t}){
  const lang=services.language()
  const custom=settings.modeLabels?.[skin]
  const defaults=captions(skin,t,lang)
  const current=captions(skin,t,lang,custom)
  const [draft,set]=React.useState(null)
  const values=draft||custom?.[lang]||{}
  const [feedback,notify]=React.useState('')
  React.useEffect(()=>{set(null);notify('')},[lang])
  function save(reset){
    const state=store.get().settings
    if(state.skin!==skin)return
    const modeLabels={...state.modeLabels}
    const next=normalizeModeLabels({...modeLabels[skin],[lang]:reset?{}:values})
    if(!reset && ['enter','exit'].some(key=>values[key]?.trim()&&!next[lang]?.[key]))return notify('mode.invalid')
    if(Object.keys(next).length)modeLabels[skin]=next
    else delete modeLabels[skin]
    const ok=writeSettings({modeLabels})
    set(null)
    notify(ok?'v.done':'v.temporary')
  }
  return h('details',{className:'dp-mode-labels',name:'dp-installed'},
    h('summary',null,t('mode.title'),h('span',{className:'dp-note',style:{marginLeft:'auto'}},current.enter+' / '+current.exit)),
    h('div',{style:{display:'grid',gap:10}},
      h('span',{className:'dp-note'},t('mode.help')),
      ['enter','exit'].map(key=>h('label',{key,style:{display:'grid',gridTemplateColumns:'16px 1fr minmax(0,48%)',alignItems:'center',gap:8}},
        symbol(key==='enter'),t(key==='enter'?'mode.start':'mode.back'),
        h('input',{type:'text',maxLength:16,'data-mode-label':key,placeholder:defaults[key],value:values[key]||'',
          style:{width:'100%',minWidth:0},onChange:e=>{notify('');set({...values,[key]:e.target.value})}}))),
      h('div',{className:'dp-actions'},
        h('button',{type:'button','data-action':'save-mode',disabled:!draft,onClick:()=>save(false)},t('stage.apply')),
        h('button',{type:'button','data-action':'reset-mode',disabled:!custom?.[lang]&&!draft,onClick:()=>save(true)},t('mode.reset')),
        feedback&&h('span',{className:'dp-note',role:'status'},t(feedback)))))
}
