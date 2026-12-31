import {capture,inputSettings,micError} from './voice-input.js'
import {offlineUtterance} from './model-voice.js'
import {voiceProfile} from './voice-profile.js'
import {React} from './runtime.js'
import {replyText} from '../../actions.js'

// Dictation is draft-only. Push-to-send and confirmed voice chat may submit.
export function useStageVoice(options){
  const latest=React.useRef(options)
  latest.current=options
  const owner=React.useRef(null)
  const pulse=React.useRef(0)
  const meter=React.useRef(null)
  const [partial,setPartial]=React.useState('')
  const [config,configure]=React.useState(inputSettings)
  React.useEffect(()=>{
    const reload=()=>configure(inputSettings())
    const storage=e=>{if(e.key==='dsh-desk-pet.input.v1')reload()}
    window.addEventListener('dpet-input',reload)
    window.addEventListener('storage',storage)
    return ()=>{window.removeEventListener('dpet-input',reload);window.removeEventListener('storage',storage)}
  },[])
  const [phase,setPhase]=React.useState('')
  const [loop,setLoop]=React.useState(false)
  const [voices,setVoices]=React.useState([])
  const {choice,rate,volume,language,remote,model}=voiceProfile(options.profile)
  const synth=window.speechSynthesis
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
  const lang=language||(options.lang==='zh'?'zh-CN':'en-US')
  function refresh(){
    if(!synth)return
    try{setVoices(synth.getVoices())}catch{setVoices([])}
  }
  const available=React.useMemo(()=>voices.filter(v=>v.localService===!remote &&
    v.lang?.replaceAll('_','-').toLowerCase()===lang.toLowerCase()),[voices,lang,remote])
  const voice=model?{lang}:available.find(v=>v.voiceURI===choice)||available[0]
  React.useEffect(()=>{
    if(!synth)return
    refresh()
    synth.addEventListener?.('voiceschanged',refresh)
    return ()=>synth.removeEventListener?.('voiceschanged',refresh)
  },[synth,options.source ? options.profile : null])

  function cancel(utter){
    if(utter.cancel)utter.cancel()
    else synth.cancel()
  }
  function stop(reason=''){
    const job=owner.current
    owner.current=null
    pulse.current=0
    if(job){
      clearTimeout(job.timer)
      job.off?.()
      if(job.input)try{job.input.abort()}catch{}
      if(job.utter)cancel(job.utter)
    }
    setPartial('')
    setLoop(false)
    setPhase('')
    if(reason)latest.current.warn(reason)
  }
  React.useEffect(()=>{
    const pause=()=>{if(owner.current)stop('stage.paused')}
    const visibility=()=>{if(document.hidden)pause()}
    window.addEventListener('blur',pause)
    document.addEventListener('visibilitychange',visibility)
    return ()=>{
      window.removeEventListener('blur',pause)
      document.removeEventListener('visibilitychange',visibility)
      stop()
    }
  },[])
  function active(job){
    if(owner.current!==job)return false
    if(document.hidden || !latest.current.valid()){stop('stage.paused');return false}
    return true
  }
  function later(job,ms,run){
    clearTimeout(job.timer)
    job.timer=setTimeout(()=>{if(active(job))run()},ms)
  }
  function resume(job){
    if(!active(job))return
    job.input?.abort()
    job.input=null
    job.echo=''
    job.stream=null
    if(!job.loop)return stop()
    setPhase('resume')
    later(job,400,()=>listen(job))
  }
  // Queue only complete spoken sentences. Wait for the turn boundary before
  // reopening the mic, including when playback catches up to the text stream.
  function pump(job){
    if(!active(job)||job.utter)return
    const stream=job.stream
    const part=stream.queue.shift()
    if(!part){
      if(stream.done)return resume(job)
      setPhase('waiting')
      later(job,120000,()=>stop('stage.noReply'))
      return
    }
    if(!job.voice||synth?.speaking||synth?.pending)return stop('stage.noVoice')
    try{
      const utter=model?offlineUtterance(part):new window.SpeechSynthesisUtterance(part)
      job.utter=utter
      utter.voice=job.voice
      utter.lang=job.voice.lang
      utter.rate=rate
      utter.volume=volume
      utter.onpause=()=>{if(active(job)&&job.utter===utter)pulse.current=0}
      utter.onstart=utter.onresume=utter.onboundary=()=>{
        if(!active(job)||job.utter!==utter)return
        pulse.current={at:performance.now(),rate}
        if(stream.done&&job.barge&&!job.input)listen(job,true)
      }
      utter.onend=()=>{
        if(!active(job)||job.utter!==utter)return
        clearTimeout(job.timer)
        pulse.current=0
        job.utter=null
        pump(job)
      }
      utter.onerror=()=>{if(active(job)&&job.utter===utter)stop('stage.noVoice')}
      setPhase('speaking')
      later(job,90000,()=>stop('stage.noVoice'))
      if(model)utter.speak()
      else synth.speak(utter)
    }catch{stop('stage.noVoice')}
  }
  function enqueue(job,text,done){
    const stream=job.stream
    if(!stream||!active(job))return
    stream.done=done
    // A tool turn may replace provisional text with a separate final answer.
    if(done&&!text.startsWith(stream.queued)&&stream.queued){
      if(!stream.queued.includes(text))stream.queue=[]
      else text=stream.queued
      if(text!==stream.queued)stream.queued=''
    }
    if(text.startsWith(stream.queued)){
      const rest=text.slice(stream.queued.length)
      const end=done?rest.length:Math.max(0,rest.search(/(?:[\u3002\uff01\uff1f!?\n]|\.(?=\s))[^\u3002\uff01\uff1f!?\n]*$/u)+1)
      if(end){
        const extra=rest.slice(0,end)
        stream.queued+=extra
        stream.queue.push(...(extra.match(/[^\u3002\uff01\uff1f!?\n]{1,150}[\u3002\uff01\uff1f!?\n]?|[\u3002\uff01\uff1f!?\n]+/gu)||[]).filter(x=>x.trim()))
      }
    }
    if(done&&job.barge&&job.utter&&!job.input)listen(job,true)
    pump(job)
  }
  async function submit(job,text){
    const api=latest.current
    setPhase('waiting')
    try{
      const source=api.source()
      if(!source?.subscribe||api.running())return stop('stage.unavailable')
      // Subscribe before sending, but never speak before the host acknowledges.
      let seen=source.getSnapshot()?.change,matched=false,answer='',live='',done=false,accepted=false
      const stream=job.stream={queue:[],queued:'',done:false}
      function update(){
        if(!accepted||!active(job)||job.stream!==stream)return
        if(done){
          job.off?.()
          job.off=null
          if(stream.skip)return resume(job)
          if(!answer)return stop('stage.noReply')
          enqueue(job,answer,true)
        }else if(live&&!remote&&!stream.skip)enqueue(job,live,false)
      }
      job.off=source.subscribe(()=>{
        if(!active(job)||done||job.stream!==stream)return
        const change=source.getSnapshot()?.change
        if(!change||change===seen||change.kind!=='append')return
        seen=change
        for(const item of change.entries){
          const ev=item.event||item
          if(ev.type==='user/message'){
            if(matched||replyText(ev.data?.message?.content||ev.data?.content)!==text)return stop('stage.paused')
            matched=true
          }else if(matched&&ev.type==='assistant/live-chunk'){
            const c=ev.data?.chunk
            if(c?.type==='text-delta'&&(!c.blockType||c.blockType==='text')){
              const chunk=c.text??c.delta
              if(typeof chunk==='string')live+=chunk
            }
          }else if(matched&&ev.type==='assistant/message'){
            answer=replyText(ev.data?.message?.content||ev.data?.content)||answer
          }else if(matched&&ev.type==='turn/end'){
            if(ev.data?.reason?.kind!=='completed')return stop('stage.noReply')
            done=true
            break
          }
        }
        update()
      })
      later(job,120000,()=>stop('stage.noReply'))
      accepted=await api.send(text,()=>active(job))
      if(!active(job))return
      if(!accepted)return stop('stage.sendFailed')
      update()
    }catch{if(active(job))stop('stage.sendFailed')}
  }
  function listen(job,monitor=false){
    if(!active(job))return
    if(!monitor&&job.loop&&(latest.current.running()||latest.current.draft()||synth?.speaking||synth?.pending))return stop('stage.paused')
    const cfg=job.settings
    let input,text='',preview=''
    const valid=()=>active(job)&&input===job.input
    function progress(value){
      if(!valid()||monitor)return
      preview=value
      setPartial(value)
    }
    function failed(reason){
      if(!valid())return
      if(!monitor&&(text||preview)&&!job.loop&&!job.hold)latest.current.edit(latest.current.draft()+(text||preview))
      stop(reason)
    }
    function finish(value){
      if(!valid()||monitor)return
      clearTimeout(job.timer)
      job.input=null
      setPartial('')
      if(!value)return stop('stage.silence')
      const api=latest.current
      const draft=api.draft()
      const normalized=s=>s.replace(/[\s\p{P}]/gu,'').toLowerCase()
      const words=normalized(value)
      if(job.echo&&(!words||normalized(job.echo).includes(words)))return stop('mic.echo')
      job.echo=''
      api.edit(draft+value)
      if(draft||(!job.loop&&!job.hold))return stop()
      if(job.hold){
        const send=async()=>{
          if(!active(job))return
          setPhase('waiting')
          const ok=await api.send(value,()=>active(job))
          if(active(job))stop(ok?'':'stage.sendFailed')
        }
        if(job.released)send()
        else{
          job.deferred=send
          later(job,10000,()=>stop('mic.timeout'))
        }
        return
      }
      submit(job,value)
    }
    function arm(){
      setPhase('listening')
      later(job,45000,()=>failed('mic.timeout'))
    }
    try{
      if(!monitor)arm()
      job.flush=()=>{
        if(!valid())return
        setPhase('processing')
        later(job,22000,()=>failed('mic.timeout'))
        try{input.stop()}catch{finish(text||(!job.loop&&!job.hold?preview:''))}
      }
      if(cfg.local){
        input=job.input=capture(cfg,{
          level:n=>{if(valid()&&meter.current)meter.current.value=n},
          failed,complete:finish,partial:progress,manual:job.hold,
          processing:()=>{
            if(!valid()||monitor)return
            setPhase('processing')
            later(job,24000,()=>failed('mic.timeout'))
          },
          onSpeech:monitor?()=>{
            if(!valid()||!job.utter)return
            monitor=false
            job.echo=job.stream.queued
            job.stream=null
            const utter=job.utter
            job.utter=null
            pulse.current=0
            cancel(utter)
            arm()
          }:null
        })
      }else{
        input=job.input=new Recognition()
        input.lang=cfg.language||lang
        input.continuous=job.hold
        input.interimResults=true
        input.onresult=e=>{
          if(!valid())return
          const results=Array.from(e.results)
          const join=rows=>rows.map(r=>r[0]?.transcript||'').join('').trim()
          text=join(results.filter(r=>r.isFinal!==false))
          progress(join(results))
        }
        input.onerror=e=>failed(micError(e))
        input.onend=()=>finish(text||(!job.loop&&!job.hold?preview:''))
        input.start()
      }
    }catch(e){if(owner.current===job)stop(micError(e))}
  }
  function begin(mode,text){
    if(owner.current||!latest.current.valid()||document.hidden)return
    const continuous=mode==='loop',hold=mode==='hold',read=mode==='read'
    const settings=inputSettings()
    const barge=continuous&&settings.local&&settings.barge
    if(hold&&!settings.hold)return
    if((read||continuous)&&!voice)return options.warn('stage.noVoice')
    if(read&&remote&&!window.confirm(options.t('stage.cloudConsent')))return
    if((continuous||hold)&&(options.draft()||options.running()))return options.warn('stage.finishDraft')
    if(!read&&!hold){
      const consent=continuous?(settings.local?'mic.loopConsent':'stage.loopConsent'):settings.local?'mic.consent':'stage.consent'
      if(!window.confirm(options.t(consent)+(barge?'\n'+options.t('mic.bargeHint'):'')+
        (continuous&&remote?'\n'+options.t('stage.cloudConsent'):'')))return
    }
    const job={loop:continuous,voice,hold,settings,barge}
    owner.current=job
    setLoop(continuous)
    options.warn('')
    if(read){
      job.stream={queue:[],queued:'',done:true}
      enqueue(job,text,true)
    }else listen(job)
  }
  function finishInput(){
    const job=owner.current
    if(!job||job.loop)return
    job.released=true
    if(job.deferred){
      const submit=job.deferred
      job.deferred=null
      submit()
    }else job.flush?.()
  }
  function interrupt(){
    const job=owner.current
    if(!job?.utter)return
    const utter=job.utter
    job.utter=null
    pulse.current=0
    cancel(utter)
    if(!job.stream.done){
      job.stream.skip=true
      job.stream.queue=[]
      setPhase('waiting')
      later(job,120000,()=>stop('stage.noReply'))
    }else resume(job)
  }
  return {phase,loop,pulse,meter,local:config.local,streaming:!!owner.current?.stream&&!owner.current.stream.done,partial,hold:config.hold,holding:!!owner.current?.hold,
    monitoring:!!owner.current?.barge&&phase==='speaking',finishInput,allVoices:voices,voices:available,voice,lang,refresh,begin,interrupt,
    stop:()=>stop(),mic:config.local?!!window.navigator?.mediaDevices?.getUserMedia:!!Recognition,tts:!!model||!!synth&&!!window.SpeechSynthesisUtterance}
}
