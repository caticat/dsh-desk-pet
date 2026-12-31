import {React,h} from './runtime.js'
import {capture,micError,inputPack,inputSettings,saveInput} from './voice-input.js'
import {languages} from './voice-profile.js'

export function InputSettings({t,back,close,language,voice,error,warn}){
  const [settings,set]=React.useState(inputSettings)
  const [pack,status]=React.useState(null)
  const [devices,list]=React.useState([])
  const [pending,wait]=React.useState('')
  const [level,meter]=React.useState(0)
  const [message,note]=React.useState('')
  const [text,result]=React.useState('')
  const [permission,permissionState]=React.useState('')
  const mic=React.useRef(null),download=React.useRef(),timer=React.useRef()
  const local=settings.local
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
  const locked=!!pending||!!mic.current||!!voice.phase
  const [testing,testingNow]=React.useState(false)
  function stop(){
    const active=mic.current
    mic.current=null
    active?.abort()
    clearTimeout(timer.current)
    testingNow(false)
    meter(0)
  }
  function update(value){set({...settings,...value});note('');result('')}
  async function devicesNow(){
    try{
      const all=await navigator.mediaDevices.enumerateDevices()
      list(all.filter(d=>d.kind==='audioinput'&&d.deviceId&&d.deviceId!=='default'))
    }catch{}
    try{permissionState((await navigator.permissions.query({name:'microphone'})).state)}catch{}
  }
  React.useEffect(()=>{
    devicesNow()
    manage('status')
    function pause(){if(mic.current){stop();note('stage.paused')}}
    const hidden=()=>{if(document.hidden)pause()}
    window.addEventListener('blur',pause)
    document.addEventListener('visibilitychange',hidden)
    navigator.mediaDevices?.addEventListener?.('devicechange',devicesNow)
    return ()=>{
      stop()
      download.current?.abort()
      window.removeEventListener('blur',pause)
      document.removeEventListener('visibilitychange',hidden)
      navigator.mediaDevices?.removeEventListener?.('devicechange',devicesNow)
    }
  },[])
  async function manage(op){
    if(locked)return
    if(op==='install'&&!window.confirm(t('mic.installConfirm')))return
    if(op==='remove'&&!window.confirm(t('mic.removeConfirm')))return
    wait(op)
    note('')
    try{
      if(op==='install')download.current=new AbortController()
      const state=await inputPack(op,download.current?.signal)
      status(state)
      if(op==='install'&&state.installed)update({local:true})
    }catch(e){
      if(!download.current?.signal.aborted)note(e.message==='inUse'?'mic.linked':op==='status'?'stage.packUnavailable':'stage.packFailed')
    }finally{download.current=null;wait('')}
  }
  function test(){
    if(mic.current){stop();return}
    if(!local&&!window.confirm(t('mic.testConsent')))return
    warn('');note('mic.starting');result('');testingNow(true)
    const job=mic.current={abort:()=>{}}
    const fail=reason=>{if(mic.current===job){stop();devicesNow();note(reason)}}
    const ready=()=>{if(mic.current===job){devicesNow();note('stage.listening')}}
    const complete=value=>{if(mic.current===job){stop();note(value?'mic.testResult':'stage.silence');result(value)}}
    timer.current=setTimeout(()=>fail('stage.silence'),20000)
    if(local){
      job.abort=capture(settings,{level:meter,ready,failed:fail,complete,partial:result,processing:()=>note('stage.processing')}).abort
    }else try{
      const input=new Recognition()
      job.abort=()=>input.abort()
      input.lang=settings.language||language
      input.onstart=ready
      input.onerror=e=>fail(micError(e))
      input.onresult=e=>complete(e.results[0]?.[0]?.transcript)
      input.onend=()=>fail('stage.silence')
      input.start()
    }catch(e){fail(micError(e))}
  }
  async function save(){
    wait('save')
    try{await saveInput(settings);close()}catch{note('stage.unverified')}finally{wait('')}
  }
  const button=(key,onClick,props={})=>h('button',{type:'button',disabled:locked,onClick,...props},t(key))
  const help=key=>h('div',{className:'dv-note'},t(key))
  const select=(key,options)=>h('label',{className:'dv-field'},t('mic.'+key),
    h('select',{disabled:locked,'data-input':key,value:settings[key],onChange:e=>update({[key]:key==='sensitivity'?Number(e.target.value):e.target.value})},
      options.map(([value,label])=>h('option',{key:value,value},label))))
  const toggle=key=>h('label',{className:'dv-field'},t('mic.'+key),
    h('input',{type:'checkbox',style:{width:18,height:18},'data-input':key,disabled:locked,checked:settings[key],onChange:e=>update({[key]:e.target.checked})}))
  const available=local?pack?.installed&&!!navigator.mediaDevices?.getUserMedia:!!Recognition
  return h(React.Fragment,null,
    h('div',{className:'dv-head'},h('div',null,h('div',{className:'dv-title'},t('mic.title')),help('mic.global'))),
    h('div',{className:'dv-body'},
      h('div',{className:'dv-tabs',style:{gridTemplateColumns:'1fr 1fr'}},
        button('mic.host',()=>update({local:false}),{'aria-pressed':!local}),
        button('mic.local',()=>update({local:true}),{'aria-pressed':local})),
      help(local?'mic.localHint':'mic.hostHint'),
      (local||pack?.installed||pack?.broken)&&h('div',{className:'dv-guide'},
        h('b',null,'Zipformer · 中文 INT8'),
        pack?.installed&&help('mic.installed'),
        pending==='install'&&help('stage.downloading'),
        pending==='install'&&button('stage.cancelDownload',()=>download.current?.abort(),{disabled:false}),
        pack?.broken&&help('stage.broken'),
        pack&&!pending&&h('div',{className:'dv-row'},pack.installed||pack.broken?
          button('mic.remove',()=>manage('remove'),{disabled:locked||local||inputSettings().local||pack.other}):
          button('mic.download',()=>manage('install'))),
        (pack?.other||inputSettings().local)&&help('mic.linked')),
      local?h(React.Fragment,null,
        select('device',[['',t('mic.default')],...devices.map((d,i)=>[d.deviceId,d.label||t('mic.device')+' '+(i+1)])]),
        select('sensitivity',[[1,t('mic.low')],[2,t('mic.mid')],[3,t('mic.high')]]),
        toggle('barge'),help('mic.bargeHint')):
        select('language',[['',t('mic.follow')],...Object.entries(languages).map(([k,[name]])=>[k,name])]),
      toggle('hold'),help('mic.holdHint'),
      !local&&!Recognition&&help('stage.noRecognition'),
      permission&&help('mic.'+permission),
      local&&h('meter',{min:0,max:100,value:level,'aria-label':t('mic.level'),style:{width:'100%'}}),
      h('div',{className:'dv-row'},
        button(testing?'stage.stop':'mic.test',test,{disabled:!testing&&(locked||!available),'data-action':'test-input'}),
        button('mic.refresh',()=>{devicesNow();manage('status')})),
      error&&h('div',{role:'alert',className:'dv-alert'},t(error)),
      message&&h('div',{role:'status',className:'dv-note'},t(message)),
      text&&h('div',{className:'dv-guide'},text,
        !testing&&voice.tts&&h('div',{className:'dv-row'},button(voice.phase?'stage.stop':'mic.play',
          voice.phase?voice.stop:()=>voice.begin('read',text),{disabled:!!pending})))),
    h('div',{className:'dv-actions'},button('mic.back',back,{className:'dv-play'}),
      button('stage.cancel',close,{disabled:pending==='save'}),
      button('stage.apply',save,{className:'dv-primary',disabled:locked||(local&&!available)})))
}
