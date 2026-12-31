import {InputSettings} from './input-settings.js'
import {voiceStatus,voiceUsers,saveVoicePatch} from './voice-links.js'
import {companionName} from './pet-chat.js'
import {appearance,skinMeta} from './skins.js'
import {voiceApi,modelId} from './model-voice.js'
import {React,h,services} from './runtime.js'
import {store} from './state.js'
import {voiceProfile,languages} from './voice-profile.js'
import {useStageVoice} from './stage-voice.js'

const css=`
dialog.dp-voice{
 --dv-line:color-mix(in srgb,currentColor 13%,transparent);
 --dv-accent:light-dark(#4256c8,#b0bdff);
 --dv-soft:color-mix(in srgb,#8096ed 12%,transparent);
 --dv-muted:color-mix(in srgb,currentColor 69%,transparent);
 box-sizing:border-box;width:min(464px,95vw);max-width:none;max-height:94dvh;
 padding:0;overflow:hidden;border:1px solid var(--dv-line);border-radius:22px;
 background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--dsw-alias-label-primary,CanvasText);
 box-shadow:0 24px 80px #0d153739;font:14px/1.5 system-ui;pointer-events:auto;text-align:left;
}
dialog.dp-voice[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
dialog.dp-voice *{min-width:0;box-sizing:border-box}
.dp-voice::backdrop{background:#111b3980;backdrop-filter:blur(3px)}
dialog.dp-voice .dv-head{display:flex;align-items:center;gap:14px;padding:20px 22px;background:linear-gradient(118deg,#768ffc26,#a8cff620 60%,#a298fb23)}
.dp-voice .dv-avatar{flex:none;display:grid;place-items:center;width:62px;height:62px;border-radius:21px;border:1px solid #ffffff70;background:#ffffff71;color:#4652bb;font-size:23px;font-weight:700;overflow:hidden}
.dp-voice .dv-avatar img{width:100%;height:100%;object-fit:contain}
.dp-voice .dv-title{font-size:19px;font-weight:680;letter-spacing:-.35px}
.dp-voice .dv-title,.dp-voice .dv-sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dp-voice .dv-sub{color:var(--dv-muted);margin-top:4px;font-size:12px}
.dp-voice .dv-wave{display:flex;gap:3px;align-items:center;margin-left:auto;flex:none;color:var(--dv-accent);opacity:.65}
.dp-voice .dv-wave i{background:currentColor;width:3px;border-radius:4px}
.dp-voice .dv-body{overflow:auto;padding:17px 22px 12px;overscroll-behavior:contain}
dialog.dp-voice button,dialog.dp-voice select,dialog.dp-voice textarea{font:inherit;font-size:13px;line-height:1.45;color:inherit;background:transparent;border:1px solid var(--dv-line);border-radius:10px;padding:8px 11px;height:auto;cursor:pointer;white-space:normal}
dialog.dp-voice button{display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:background .15s ease}
dialog.dp-voice button:hover:enabled{background:var(--dv-soft)}
dialog.dp-voice button:disabled{opacity:.52;cursor:default}
dialog.dp-voice :focus-visible{outline:2px solid var(--dv-accent);outline-offset:2px}
dialog.dp-voice .dv-rec{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:13px 14px;border:1px solid #9983f943;background:linear-gradient(112deg,#ad8aff19,#8ba4fc16);border-radius:15px;margin-bottom:16px}
.dp-voice .dv-tag{display:flex;align-items:center;gap:6px;color:light-dark(#6745b8,#d1bbff);font-weight:650}
dialog.dp-voice .dv-rec button{color:var(--dv-accent);font-weight:600;border-color:#7583db47;background:var(--dsw-alias-bg-layer-1,Canvas);font-size:12px}
.dp-voice .dv-note{font-size:12px;color:var(--dv-muted);overflow-wrap:anywhere;margin:5px 0}
.dp-voice .dv-rec .dv-note{margin:4px 0 0}
.dp-voice .dv-tabs+.dv-rec{margin:12px 0}
.dp-voice .dv-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:color-mix(in srgb,currentColor 6%,transparent);padding:4px;gap:3px;border-radius:12px}
dialog.dp-voice .dv-tabs button{border:0;font-weight:550;padding:7px 2px;border-radius:9px;color:var(--dv-muted)}
dialog.dp-voice .dv-tabs button[aria-pressed=true]{background:var(--dsw-alias-bg-layer-1,Canvas);box-shadow:0 1px 5px #12174521;color:var(--dv-accent)}
dialog.dp-voice .dv-field{display:grid;align-items:center;grid-template-columns:28% 1fr;gap:6px;margin:13px 0;font-size:13px;font-weight:550}
dialog.dp-voice select,dialog.dp-voice input{width:100%;max-width:none;accent-color:var(--dv-accent)}
dialog.dp-voice select{padding:7px 9px;font-weight:400;text-overflow:ellipsis}
.dp-voice option{background:Canvas;color:CanvasText}
.dp-voice .dv-mixer{border-block:1px solid var(--dv-line);margin-top:14px;padding:2px 0}
.dp-voice .dv-slide{display:flex;align-items:center;gap:14px}
dialog.dp-voice .dv-slide input{margin:0;cursor:pointer}
.dp-voice .dv-value{flex:none;min-width:44px;text-align:center;color:var(--dv-accent);background:var(--dv-soft);font:600 12px/24px system-ui;font-variant-numeric:tabular-nums;border-radius:8px}
.dp-voice .dv-links,.dp-voice .dv-actions,.dp-voice .dv-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dp-voice .dv-links{justify-content:space-between;margin-top:6px}
dialog.dp-voice .dv-links button{border:0;color:var(--dv-accent);padding:6px 0;font-size:12px}
.dp-voice .dv-guide{background:var(--dv-soft);border-radius:12px;padding:12px;margin-top:8px;overflow-wrap:anywhere}
.dp-voice .dv-guide .dv-row{margin-top:9px}
dialog.dp-voice textarea{width:100%;cursor:text;resize:vertical}
.dp-voice .dv-alert{background:#ffaf3026;padding:9px;border-radius:9px;font-size:13px;margin-top:8px}
.dp-voice .dv-actions{padding:14px 22px;border-top:1px solid var(--dv-line)}
dialog.dp-voice .dv-actions button{min-width:75px;font-weight:550}
dialog.dp-voice .dv-play{margin-right:auto;color:var(--dv-accent);border-color:#768ae166}
dialog.dp-voice .dv-primary{background:#445bd4;color:#fff;border-color:transparent}
dialog.dp-voice .dv-primary:hover:enabled{background:#354abe}
@media(max-width:440px){
 dialog.dp-voice .dv-head{padding:14px;gap:10px}
 .dp-voice .dv-avatar{width:48px;height:48px;border-radius:15px}
 .dp-voice .dv-wave{gap:2px}
 .dp-voice .dv-title{font-size:17px}
 .dp-voice .dv-body{padding:12px 14px 8px}
 dialog.dp-voice .dv-rec{padding:10px;gap:6px;margin-bottom:12px}
 .dp-voice .dv-actions{padding:10px 14px}
 dialog.dp-voice .dv-tabs button{font-size:12px;gap:4px}
}
`

const paths={
  local:'M3 4h18v12H3z M8 20h8m-4-4v4',
  cloud:'M6 18a4 4 0 0 1 0-8 6 6 0 0 1 12-1 4.5 4.5 0 0 1 0 9Z',
  offline:'M4 10v4m4-8v12m4-15v18m4-14v10m4-7v4',
  star:'M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3ZM19 2v6m-3-3h6',
  preview:'M6 4l13 8-13 8Z',stop:'M5 5h14v14H5z',
  refresh:'M20 11a8 8 0 1 0-2 6M20 4v7h-7'
}
function icon(key){
  return h('svg',{width:16,height:16,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[key]}))
}
function shortName(name){
  return name.replace(/^(Microsoft .+?) - .+$/,'$1')
}

function voiceOwner(skin){
  const label=companionName(skin)
  return skin==='deepseek'&&label==='Deepseek'?'DeepSeek':label
}

export function VoiceSetup({skin,t,disabled,preferences}){
  const [open,show]=React.useState(false)
  return h(React.Fragment,null,
    h('button',{type:'button',className:'dp-button','data-action':'voice-setup',disabled,onClick:()=>show(true)},t('stage.voice')+(preferences?' · '+voiceOwner(skin):'')),
    open && h(Setup,{key:skin,skin,t,close:()=>show(false)}))
}

function Setup({skin,t,close}){
  const modal=React.useRef()
  const [input,showInput]=React.useState(false)
  const [failed,setFailed]=React.useState(false)
  const saved=voiceProfile(store.get().settings.voices?.[skin])
  const [profile,set]=React.useState(saved)
  const drafts=React.useRef({})
  const [error,warn]=React.useState('')
  const [guide,expand]=React.useState(false)
  const [copy,copied]=React.useState('')
  const voice=useStageVoice({profile,t,warn,lang:services.language(),valid:()=>store.get().settings.skin===skin})
  const playing=!!voice.phase
  const download=React.useRef()
  const [pack,status]=React.useState(null)
  const [pending,wait]=React.useState('')
  const recommended=skinMeta(skin)?.recommendedVoice===modelId
  const offline=!!profile.model
  const installed=pack?.installed
  const users=[...new Set([...(pack?.users||[]),...voiceUsers(store.get().settings.voices)])]
  const using=users.map(voiceOwner).join('、')
  const blocked=!!(users.length||pack?.other||offline||playing)
  async function releaseMissing(id){
    if(pending||skinMeta(id)||!window.confirm(t('stage.unlink')+' · '+id+'?'))return
    wait('save')
    try{
      const ok=await saveVoicePatch(previous=>{
        const voices={...previous}
        if(voices[id]?.model===modelId){
          const {model,...settings}=voices[id]
          voices[id]=settings
        }
        return {voices}
      })
      if(ok)status(await voiceStatus())
      else warn('v.temporary')
    }catch{warn('stage.unverified')}finally{wait('')}
  }
  function remember(){
    if(!offline)drafts.current[profile.remote?'cloud':'local']={language:profile.language,choice:profile.choice}
  }
  function choose(){
    remember()
    change({model:modelId,language:'zh-CN',remote:false,choice:''})
    expand(false)
  }
  async function manage(op){
    if(pending)return
    if(op==='install' && !window.confirm(t('stage.packConsent')))return
    if(op==='remove' && (blocked||!window.confirm(t('stage.removeConsent'))))return
    voice.stop()
    warn('')
    wait(op)
    try{
      if(op==='install')download.current=new AbortController()
      const state=op==='install'?await voiceApi(op,{},download.current.signal):await voiceStatus(op==='remove')
      status(state)
      if(op==='install' && state.installed)choose()
      if(op==='remove')expand(false)
    }catch(e){
      if(download.current?.signal.aborted)return
      if(e.message==='inUse'){
        try{status(await voiceStatus())}catch{status(null)}
        return warn('stage.inUse')
      }
      if(op!=='status'||offline||e.message==='busy')warn(e.message==='busy'?'stage.packBusy':'stage.packFailed')
    }finally{download.current=null;wait('')}
  }
  React.useEffect(()=>{
    const node=modal.current
    node.showModal()
    manage('status')
    return ()=>{download.current?.abort();node.close()}
  },[])
  function change(patch){
    voice.stop()
    set({...profile,...patch})
    warn('')
    copied('')
  }
  const locked=pending==='install'||pending==='remove'||pending==='save'
  async function save(){
    if(pending)return
    wait('save')
    voice.stop()
    try{
      if(await saveVoicePatch(previous=>{
        if(store.get().settings.skin!==skin||!modal.current?.open)throw Error()
        return {voices:{...previous,[skin]:profile}}
      },offline))close()
      else warn('v.temporary')
    }catch{warn('stage.unverified')}finally{wait('')}
  }
  const button=(key,onClick,props={},glyph)=>h('button',{type:'button',onClick,...props},glyph&&icon(glyph),t(key))
  const note=text=>h('div',{className:'dv-note'},text)
  const field=(key,control)=>h('label',{className:'dv-field'},t('stage.'+key),control)
  const range=(key,label,min,max)=>field(key,h('span',{className:'dv-slide'},
    h('input',{type:'range',min,max,step:.1,value:profile[key],disabled:locked,onChange:e=>change({[key]:Number(e.target.value)})}),
    h('span',{className:'dv-value'},label)))
  const prompt=t('stage.installPrompt').replace('%LANG%',voice.lang)
  const ready=offline?installed:voice.tts && !!voice.voice
  const name=voiceOwner(skin)
  const meta=skinMeta(skin)
  const thumb=meta && appearance(meta,store.get().settings)?.thumbUrl
  const source=offline?'offline':profile.remote?'cloud':'local'
  const savedLanguage=saved.language||(services.language()==='zh'?'zh-CN':'en-US')
  const candidates=voice.allVoices.filter(v=>v.lang?.replaceAll('_','-').toLowerCase()===savedLanguage.toLowerCase()&&v.localService===!saved.remote)
  const savedVoice=saved.model?t('stage.xiao'):(candidates.find(v=>v.voiceURI===saved.choice)||candidates[0])?.name||t(saved.remote?'stage.cloud':'stage.default')
  const caption=t('stage.currentVoice')+shortName(savedVoice)
  const action=pack&&!pending&&!pack.broken&&button(offline&&installed?'stage.selected':installed?'stage.choosePack':'stage.getPack',
    installed?choose:()=>manage('install'),{disabled:offline&&installed})
  const packCard=(isRecommendation)=>h('div',{className:'dv-rec','data-role':isRecommendation?'recommended':'shared'},
    h('div',null,h('div',{className:'dv-tag'},icon(isRecommendation?'star':'offline'),t(isRecommendation?'stage.recommended':'stage.packName')),
      note(t('stage.packInfo'))),action,
    !pack&&!pending&&note(t('stage.packUnavailable')),
    pack?.broken&&note(t('stage.broken')),
    pending==='install'&&h('div',{role:'status'},t('stage.downloading')),
    pending==='install'&&button('stage.cancelDownload',()=>download.current?.abort()))
  function selectSource(next){
    if(next===source)return
    if(next==='offline')return choose()
    remember()
    const previous=drafts.current[next]
    change({remote:next==='cloud',choice:previous?.choice||'',model:undefined,
      language:offline?(previous?.language||''):profile.language})
    if(guide!=='library')expand(false)
  }
  const toggleGuide=key=>expand(guide===key?false:key)
  return h('dialog',{ref:modal,className:'dp-voice','aria-label':name+' · '+t('stage.voice'),'data-owner':skin,
    onCancel:e=>{e.preventDefault();e.stopPropagation();if(!locked)close()},onKeyDown:e=>e.stopPropagation()},
    h('style',null,css),
    input?h(InputSettings,{t,back:()=>showInput(false),close,language:voice.lang,voice,error,warn}):h(React.Fragment,null,
    h('div',{className:'dv-head'},
      h('div',{className:'dv-avatar','aria-hidden':true},thumb&&!failed?h('img',{alt:'',src:thumb,onError:()=>setFailed(true)}):Array.from(name)[0]),
      h('div',null,h('div',{className:'dv-title',title:name},name+' · '+t('stage.voice')),
        h('div',{className:'dv-sub',title:t('stage.currentVoice')+savedVoice},caption)),
      h('div',{className:'dv-wave','aria-hidden':true},[6,16,10,26,38,20,12,24,14,6].map((height,i)=>h('i',{key:i,style:{height}})))),
    h('div',{className:'dv-body'},
      h('div',{className:'dv-links',style:{margin:'0 0 10px'}},
        h('b',null,t('mic.output')),
        button('mic.title',()=>{voice.stop();warn('');showInput(true)},{disabled:!!pending,'data-action':'input-settings'})),
      recommended&&packCard(true),
      h('div',{className:'dv-tabs',role:'group','aria-label':t('stage.voiceName')},['local','offline','cloud'].map(key=>
        button('stage.'+key,()=>selectSource(key),{key,disabled:locked,'aria-pressed':source===key},key))),
      !recommended&&(offline||pending==='install')&&packCard(false),
      offline&&note(t('stage.offlineNote')),
      !offline&&note(t(profile.remote?'stage.cloudNote':'stage.localNote')),
      field('language',h('select',{'data-field':'language',value:profile.language,disabled:locked,
        onChange:e=>change({language:e.target.value,choice:'',model:undefined})},
        h('option',{value:''},t('stage.follow')+' · '+(services.language()==='zh'?'普通话':'English')),
        Object.entries(languages).map(([code,[label]])=>h('option',{key:code,value:code},label)))),
      !offline&&!ready&&h('div',{className:'dv-alert',role:'status'},t(!voice.tts?'stage.noHost':profile.remote?'stage.noRemote':'stage.noLocal')),
      ready&&h(React.Fragment,null,
        !offline&&field('voiceName',h('select',{'data-field':'voice',disabled:locked,value:voice.voices.some(v=>v.voiceURI===profile.choice)?profile.choice:'',
          onChange:e=>change({choice:e.target.value})},
          h('option',{value:'',title:voice.voices[0].name},t('stage.default')+' · '+shortName(voice.voices[0].name||voice.lang)),
          voice.voices.map((v,i)=>h('option',{key:i,value:v.voiceURI,title:v.name},shortName(v.name||v.lang))))),
        h('div',{className:'dv-mixer'},range('rate',profile.rate.toFixed(1)+'×',.6,1.6),
          range('volume',Math.round(profile.volume*100)+'%',.1,1))),
      h('div',{className:'dv-links'},
        !offline&&voice.tts&&!profile.remote&&button('stage.install',()=>toggleGuide('install'),{'aria-expanded':guide==='install',disabled:locked}),
        (installed||pack?.broken||users.length>0)&&button('stage.library',()=>toggleGuide('library'),{'aria-expanded':guide==='library',disabled:locked}),
        button('stage.refresh',()=>{voice.refresh();manage('status')},{disabled:!!pending},'refresh')),
      guide==='library'&&(installed||pack?.broken||users.length>0)&&h('div',{className:'dv-guide'},
        h('b',null,t('stage.packName')),
        note(using?t('stage.shared')+using:t('stage.noUsers')),
        users.filter(id=>!skinMeta(id)).map(id=>h('button',{key:id,type:'button',disabled:!!pending,
          onClick:()=>releaseMissing(id)},t('stage.unlink')+' · '+id)),
        pack?.other&&note(t('stage.otherProfile')),
        (users.length>0||offline)&&note(t('stage.inUse')),
        pending==='remove'&&note(t('stage.removing')),
        (installed||pack?.broken)&&h('div',{className:'dv-row'},button('stage.removePack',()=>manage('remove'),{disabled:blocked||!!pending}))),
      guide==='install'&&h('div',{className:'dv-guide'},
        note(t('stage.installHelp')),
        h('textarea',{rows:4,readOnly:true,value:prompt,'aria-label':t('stage.install'),onFocus:e=>e.target.select()}),
        button('stage.copy',async()=>{
          try{await navigator.clipboard.writeText(prompt);copied('stage.copied')}catch{copied('stage.manual')}
        }),copy&&note(t(copy))),
      !voice.mic&&note(t('stage.noRecognition')),
      error&&h('div',{role:'alert',className:'dv-alert'},t(error))),
    h('div',{className:'dv-actions'},
      button(playing?'stage.stop':'stage.preview',playing?voice.stop:()=>voice.begin('read',languages[voice.lang][1]),
        {disabled:locked||!ready&&!playing,className:'dv-play'},playing?'stop':'preview'),
      button('stage.cancel',close,{disabled:locked}),
      button('stage.apply',save,{className:'dv-primary',disabled:!!pending||(offline||profile.remote)&&!ready}))))
}
