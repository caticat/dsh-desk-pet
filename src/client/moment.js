import {interests,takeMoment} from './photo-activities.js'
import {drawActivity} from './photo-props.js'
import {profileName} from './personality.js'
import {sessionEvents} from './sessions.js'
import {studioPhoto} from './photo-studio.js'
import {photoSettings} from './photo-settings.js'
import {spriteLayers,replyText} from '../../actions.js'
import {React,h,services} from './runtime.js'
import {routeBase,skinMeta,layersOf} from './skins.js'
import {readRole,companionName,openMomentChat,companionSession} from './pet-chat.js'
import {publishMoment} from './moment-dock.js'
import {store} from './state.js'
import {PetArt} from './artwork.js'

const moments={
  shells:['thinking','在给海边捡来的贝壳排队。','Sorting seashells from the beach.'],
  plants:['idle-calm','在照料窗台上的小花。','Tending flowers on the windowsill.'],
  code:['executing','在调试一个小程序。','Debugging a little program.'],
  bubbles:['idle-calm','在追一串彩色泡泡。','Chasing rainbow bubbles.'],
  score:['reading','在灯下悄悄标记明天要练的乐谱。','Marking tomorrow’s piano score by lamplight.'],
  music:['working-calm','在练习喜欢的旋律。','Practicing a favorite melody.'],
  tea:['idle-full','刚好到了喝茶的时间。','Taking a tea break.'],
  sketch:['thinking','正在构思一幅小画。','Planning a little drawing.'],
  snack:['idle-full','想来一份甜点。','Thinking about a pastry.'],
  morning:['idle-calm','在窗边晒一会儿太阳。','Catching some morning sun.'],
  book:['reading','刚翻到故事最精彩的地方。','Just got to the best part of the story.'],
  work:['working-calm','正在整理今天的灵感。','Putting today’s ideas in order.'],
  rest:['sleeping','眯一会儿，等下见。','Just a little nap. See you soon.'],
  clouds:['thinking','在猜那朵云会飘去哪儿。','Wondering where that cloud is going.'],
  stars:['idle-calm','在窗边数星星。','Counting stars by the window.'],
  dream:['thinking','想一想明天要做的事。','Thinking about tomorrow.']
}
// Map a few recent messages to fixed tokens. Never interpolate raw conversation
// text, the user's role prompt or a downloaded companion's text into an API call.
export function recentTopic(entries){
  let seen=0
  for(let i=(entries?.length||0)-1;i>=0 && seen<6 && i>=entries.length-60;i--){
    const ev=entries[i]?.event||entries[i]
    if(!['user/message','assistant/message'].includes(ev?.type))continue
    seen++
    const text=replyText(ev.data?.message?.content||ev.data?.content).slice(0,1200)
    const [match]=interests(text)
    if(match)return match
  }
}

const recent=new Map()
function remember(id,key){
  recent.set(id,[key,...(recent.get(id)||[]).filter(k=>k!==key)].slice(0,2))
}

function newScene(id,previous,native=false){
  const prefs=photoSettings(id)
  if(prefs.mode==='auto')prefs.mode='local'
  const sessionId=companionSession(id)
  const meta=skinMeta(id)
  const profile=profileName(meta)
  let topic
  if((native || prefs.context) && sessionId){
    try{topic=recentTopic(sessionEvents(sessionId)?.getSnapshot()?.entries)}catch{}
  }
  const last=recent.get(id)||[]
  const history=previous && !last.includes(previous)?[previous,...last].slice(0,2):last
  const role=readRole(id,services.t).prompt
  const moment=takeMoment(history,new Date(),Math.random,profile,topic,id,role,meta?.motion?.pastimes)
  return {...moment,profile,prefs,sessionId,origin:store.get().speechScope,lang:services.language()}
}

export function chatPhotoPrompt(id,t){
  const scene=newScene(id,null,true)
  remember(id,scene.key)
  const activity=moments[scene.key][scene.lang==='zh'?1:2]
  const light=t('photo.light'+scene.period)
  const detail=t('photo.detail'+Math.floor(Math.random()*3))
  return t(Math.random()<0.5?'photo.request':'photo.candid',{time:scene.time,activity,light,detail,mood:t('profile.'+scene.profile)})
}

async function renderPhoto(id,moment,caption,svg){
  const canvas=document.createElement('canvas')
  canvas.width=720
  canvas.height=640
  const ctx=canvas.getContext('2d')
  const {period,time,key}=moment
  const [top,bottom,roof]=[
    ['#86caeb','#ffe5ae','#928eae'],['#62b9ec','#ddf5ff','#7196b0'],
    ['#9382d5','#ffb182','#83668f'],['#192651','#655d99','#35315c']
  ][period]
  const sky=ctx.createLinearGradient(0,0,0,450)
  sky.addColorStop(0,top)
  sky.addColorStop(1,bottom)
  ctx.fillStyle=sky
  ctx.fillRect(0,0,720,500)
  function oval(x,y,w,h,c){
    ctx.fillStyle=c
    ctx.beginPath()
    ctx.ellipse(x,y,w,h,0,0,2*Math.PI)
    ctx.fill()
  }
  if(period===3){
    for(let i=1;i<=55;i++)oval(i*137%720,i*i*13%270,2,2,'#fff8df')
  }else{
    for(const [x,y] of [[40,130],[490,196],[163,70]]){
      oval(x,y,78,12,'#ffffff88')
      oval(x-13,y-12,40,16,'#ffffff88')
    }
  }
  oval(539,period===2?220:88,44,44,'#fff3c9')
  for(let i=0;i<14;i++){
    const y=260+i*73%109
    ctx.fillStyle=roof
    ctx.fillRect(i*56,y,55,210)
    ctx.fillStyle=period===3?'#ffda89':'#ffffff66'
    for(let j=0;j<4;j++)ctx.fillRect(i*56+12+(j%2)*22,y+16+Math.floor(j/2)*24,9,12)
  }
  ctx.fillStyle='#ffeedc'
  for(const x of [100,600])ctx.fillRect(x,0,18,460)
  ctx.fillRect(0,431,720,18)
  ctx.fillStyle='#d6a985'
  ctx.fillRect(0,449,720,81)
  if(!svg)oval(360,476,174,15,'#573b6238')
  const pose=moments[key][0]
  async function image(src){
    if(!src.startsWith('data:image/svg+xml;') && new URL(src,document.baseURI).origin!==location.origin)throw Error('local artwork only')
    const img=new Image()
    img.src=src
    await img.decode()
    return img
  }
  if(svg){
    const img=await image('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg)))
    ctx.drawImage(img,150,98,420,420)
  }else{
    const layers=layersOf(id,pose,true)
    if(!layers?.body)throw Error('no artwork')
    const meta=skinMeta(id)
    const actual=Object.keys(meta.poses).find(k=>meta.poses[k]===layers)
    const strip=meta.motion?.strips?.[actual]
    const parts=spriteLayers.map(([part])=>part).filter(part=>part!=='blink' && layers[part])
    const images=await Promise.all(parts.map(part=>image(layers[part])))
    images.forEach((img,i)=>{
      const frames=strip?.layer===parts[i]?strip.frames:1
      ctx.drawImage(img,0,0,img.width/frames,img.height,130,65,460,460)
    })
  }
  // The bundled executing pose already includes a laptop.
  drawActivity(ctx,key==='code' && skinMeta(id)?.builtin?'tea':key,oval)
  let reference
  if(moment.prefs.mode!=='local'){
    const crop=document.createElement('canvas')
    crop.width=720
    crop.height=530
    crop.getContext('2d').drawImage(canvas,0,0)
    reference=crop.toDataURL('image/png').split(',')[1]
  }
  ctx.fillStyle='#fffaf3'
  ctx.fillRect(0,530,720,110)
  ctx.fillStyle='#443951'
  ctx.font='bold 24px sans-serif'
  ctx.fillText(companionName(id),32,570,530)
  ctx.font='22px monospace'
  ctx.fillText(time,610,570)
  ctx.font='24px sans-serif'
  ctx.fillText(caption,32,610,656)
  return {url:canvas.toDataURL('image/png'),reference}
}

async function requestPhoto(skin,scene,reference,signal){
  const {key,profile,period,sessionId,prefs:{mode,origin,model}}=scene
  if(scene.prefs.source)return studioPhoto(scene,reference,signal)
  if(!origin)return null
  const response=await window.fetch(routeBase()+'/pet-photo',{
    method:'POST',signal,headers:{'content-type':'application/json','x-dsh-desk-pet':'photo'},
    body:JSON.stringify({skin,key,profile,period,sessionId,mode,origin,model,reference})
  })
  if(!response.ok)return null
  const {png}=await response.json()
  if(!png || typeof png!=='string' || png.length>12000000)return null
  const img=new Image()
  img.src='data:image/png;base64,'+png
  await img.decode()
  return img.src
}

export function Moment({id,t,fallback}){
  const [scene,setScene]=React.useState(()=>newScene(id))
  const [result,setResult]=React.useState(null)
  const [status,setStatus]=React.useState('')
  const ref=React.useRef(null)
  const [pose,zh,en]=moments[scene.key]
  const line=scene.lang==='zh'?zh:en
  const sent=React.useRef(null)
  const mounted=React.useRef(null)
  async function send(photo){
    const valid=()=>mounted.current===photo.scene
    setStatus('photo.sending')
    try{
      const session=await openMomentChat(id,photo.origin,valid)
      const saved=await publishMoment(session,{ai:true,skin:id,name:photo.name,line:photo.line,url:photo.url})
      if(valid())setStatus(saved?'photo.sent':'photo.temporary')
    }catch{if(valid())setStatus('photo.failed')}
  }
  React.useEffect(()=>{
    mounted.current=scene
    const origin=scene.origin
    const name=companionName(id)
    let active=true
    const controller=new AbortController()
    let timer
    setStatus('')
    renderPhoto(id,scene,line,ref.current?.querySelector('svg')).then(async({url,reference})=>{
      if(!active || sent.current===scene)return
      sent.current=scene
      remember(id,scene.key)
      const photo={scene,url,line,origin,name}
      if(reference){
        setResult({...photo,generating:true})
        timer=setTimeout(()=>controller.abort(),scene.prefs.source?300000:125000)
        try{
          const generated=await requestPhoto(id,scene,reference,controller.signal)
          if(generated){photo.url=generated;photo.ai=true}
        }catch{ /* Retain the local card. Never automatically repeat a paid request. */ }
        finally{clearTimeout(timer)}
      }
      if(!active)return
      setResult(photo)
      if(photo.ai)send(photo)
    },()=>{if(active)setResult({scene,line})})
    return ()=>{active=false;mounted.current=null;clearTimeout(timer);controller.abort()}
  },[id,scene,line])
  const ready=result?.scene===scene && result.line===line
  const url=ready && result.url
  return h('div',{className:'dp-detail'},
    skinMeta(id)?.kind==='slime' && h('div',{ref,hidden:true},h(PetArt,{preview:'moment',pose,level:'calm',size:420})),
    url?h('img',{src:url,alt:line,style:{width:'100%',borderRadius:12}}):
      h('div',{role:'status'},t(ready?'photo.error':'skin.loading')),
    fallback && h('div',{className:'dp-note',role:'status'},t('photo.chatFailed')),
    url && scene.prefs.mode!=='local' && h('div',{className:'dp-note',role:'status'},
      t(result.generating?'photo.generating':result.ai?'photo.generated':'photo.fallback')),
    url && scene.related && h('div',{className:'dp-note'},t('photo.related')),
    h('div',{className:'dp-actions'},
      h('button',{type:'button',disabled:!ready || !!result?.generating,onClick:()=>setScene(newScene(id,scene.key))},t(scene.prefs.mode==='local'?'photo.again':'photo.againAI')),
      url && h('a',{download:id+'-'+scene.time.replace(':','')+'.png',href:url},t('photo.save'))),
    url && status && h('div',{role:'status',className:'dp-note'},t(status),
      status==='photo.failed' && h('button',{type:'button',onClick:()=>send({...result,origin:store.get().speechScope})},t('photo.retry'))),
    url && !result.ai && !result.generating && h('details',null,h('summary',null,t('photo.prompt')),
      h('p',{className:'dp-note'},t('photo.hint')),
      h('textarea',{readOnly:true,rows:4,style:{width:'100%'},onFocus:e=>e.target.select(),
        value:t('photo.draw',{time:scene.time,line})})))
}
