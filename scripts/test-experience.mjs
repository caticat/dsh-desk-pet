// Source-only tests. No host, model, network, or real browser storage.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {readPng} from './png.mjs'
import {bundledNames,byCompanionOrder} from '../actions.js'
import { normalizeMotion,standingRoles,speechEvents,normalizeSpeech } from '../actions.js'
const builtins=Object.keys(bundledNames).reverse().map(id=>({id,builtin:true}))
assert.deepEqual(builtins.sort(byCompanionOrder).map(row=>row.id),['deepseek','whale','whale-hoodie','deepseek-3d','deepseek-live2d'])
const root=new URL('../assets/skins/',import.meta.url)
assert.ok(!fs.readdirSync(root).some(id=>id.startsWith('ai-')))
const drafts=new URL('../../dsh-desk-pet-skins/drafts/',import.meta.url)
const optional=Object.keys(standingRoles).filter(id=>fs.existsSync(new URL(id+'/manifest.json',drafts)))
for(const id of [...Object.keys(bundledNames),...optional]){
  const root=optional.includes(id)?drafts:new URL('../assets/skins/',import.meta.url)
  const label=bundledNames[id]??standingRoles[id].label
  const manifest=JSON.parse(fs.readFileSync(new URL(id+'/manifest.json',root)))
  assert.deepEqual(manifest.name,{zh:label,en:label})
  if(Object.hasOwn(standingRoles,id)){
    const role=standingRoles[id]
    assert.ok(manifest.persona.includes(role.prompt))
    assert.ok(role.address && role.enAddress && role.name)
    const speech=normalizeSpeech(manifest.speech)
    for(const lang of ['zh','en']) for(const event of speechEvents) assert.ok(speech[lang][event]?.length,id+' '+event)
    const {width,height,data}=readPng(new URL(id+'/body.png',root))
    assert.equal(width,512)
    assert.equal(height,512)
    const rows=[]
    for(let y=0;y<height;y++){
      let count=0
      for(let x=0;x<width;x++)if(data[(y*width+x)*4+3]>100){
        assert.ok(x>=8 && x<width-8,id+' clipped at side')
        count++
      }
      if(count>=3)rows.push(y)
    }
    assert.ok(rows[0]>=16,id+' clipped at top')
    assert.ok(Math.abs(rows.at(-1)+1-height*(1-manifest.overhang))<=2,id+' foot baseline')
    assert.equal(normalizeMotion(manifest.motion).seat,100*(1-manifest.overhang))
    const poses=manifest.poses
    for(const key of ['thinking','working-calm','working-stressed','compacting','executing']){
      assert.deepEqual(poses[key],{body:'work.png',blink:'rest-blink.png'})
    }
    assert.deepEqual(poses.sleeping,{body:'nap.png'})
    assert.deepEqual(poses.landing,poses['idle-calm'])
    assert.notEqual(poses.grabbed.body,poses.rising.body)
    assert.deepEqual(poses.rising,poses.falling)
    const files=new Set(Object.values(poses).map(p=>p.body))
    assert.equal(files.size,13,id+' distinct poses')
    const images=new Map()
    for(const file of files){
      const img=readPng(new URL(id+'/'+file,root))
      assert.equal(img.width,width)
      assert.equal(img.height,height)
      const end=img.data.findLastIndex((v,i)=>i%4===3 && v>100)
      assert.ok(Math.abs(Math.floor(end/(4*width))-495)<=2,id+' baseline '+file)
      // Measure the opaque silhouette, not the padded canvas. A curled nap may lie flat.
      if(file!==poses.sleeping.body){
        const start=img.data.findIndex((v,i)=>i%4===3 && v>100)
        const visibleHeight=Math.floor(end/(4*width))-Math.floor(start/(4*width))+1
        assert.equal(visibleHeight,416,id+' pose height '+file)
      }
      for(let i=3;i<img.data.length;i+=4)if(img.data[i]>100){
        const x=(i>>2)%width
        assert.ok(i>=16*width*4 && x>=8 && x<width-8,id+' clipped '+file)
      }
      for(const other of images.values())assert.ok(!img.data.equals(other),id+' duplicate '+file)
      images.set(file,img.data)
    }
    const seated=poses['idle-calm']
    const portrait=images.get(seated.body).subarray(0,280*512*4)
    for(const name of ['reading','thinking','working-calm','working-stressed','executing','compacting']){
      const p=poses[name]
      assert.equal(p.blink,seated.blink,id+' shared eyes '+name)
      assert.ok(portrait.equals(images.get(p.body).subarray(0,portrait.length)),id+' shared head '+name)
    }
    for(const {blink:file,body} of Object.values(poses).filter(p=>p.blink)){
      const backing=images.get(body)
      const lid=readPng(new URL(id+'/'+file,root))
      assert.equal(lid.width,width)
      assert.equal(lid.height,height)
      let pixels=0
      for(let i=3;i<lid.data.length;i+=4)if(lid.data[i]>100){
        assert.ok(backing[i]>100,id+' eyelid outside silhouette')
        pixels++
      }
      assert.ok(pixels>500 && pixels<(id==='ai-doubao'?14000:6000),id+' face layer '+file+' '+pixels)
    }
  }
  if(id!=='deepseek')continue
  assert.doesNotMatch(JSON.stringify([manifest.speech,manifest.motion.reactions]),/flower|花/i)
  const original=JSON.parse(fs.readFileSync(new URL('whale/manifest.json',root)))
  assert.deepEqual(manifest.poses,original.poses)
  for(const file of new Set(Object.values(manifest.poses).flatMap(row=>Object.values(row)))){
    const a=new URL('whale/'+file,root),b=new URL('deepseek/'+file,root)
    if(!Object.values(manifest.poses).some(row=>row.body===file)){
      assert.ok(fs.readFileSync(a).equals(fs.readFileSync(b)),file)
      continue
    }
    const left=readPng(a).data,right=readPng(b).data
    let changed=0
    for(let i=0;i<left.length;i+=4){
      const x=i/4%256,y=Math.floor(i/1024)
      if(left.readUInt32BE(i)===right.readUInt32BE(i))continue
      assert.ok(x>=135 && x<=192 && y>=60 && y<=126 && left[i+3]===right[i+3],file)
      changed++
    }
    assert.ok(changed>1000,file)
  }
}
console.log('Companion order, localized names, original silhouettes and all shared layers passed')
globalThis.window={}
globalThis.dshRequire=()=>({
  createElement:(tag,props,...children)=>({tag,props,children:children.flat(Infinity).filter(Boolean)}),
  useState:value=>[value],
})
const {WhaleArt}=await import('../src/client/artwork.js')
const rushDraft={id:'ai-claude',fromStore:false,overhang:.18,poses:{
  'idle-calm':{body:'base.png'},reading:{body:'base.png'},
  'working-calm':{body:'base.png',fxL:'keys.png'},
  'working-stressed':{body:'base.png',fxL:'rush.png'}
},motion:{strips:{'working-calm':{layer:'fxL',frames:4,fps:4},'working-stressed':{layer:'fxL',frames:6,fps:12}}}}
const stressArt=()=>WhaleArt({skin:rushDraft.id,draft:rushDraft,pose:'working-stressed',size:128})
assert.ok(stressArt().props['data-chibi'])
assert.ok(!stressArt().children.some(n=>typeof n.tag==='function'))
rushDraft.poses['working-stressed'].fxL='keys.png'
assert.ok(stressArt().children.some(n=>typeof n.tag==='function'))
const {flightVisual}=await import('../src/client/physics.js')
const {perchOverhang}=await import('../src/client/skins.js')
assert.equal(perchOverhang({id:'deepseek',builtin:true,overhang:.18},128,'sleeping'),23)
assert.equal(perchOverhang({id:'ai-custom',builtin:false,overhang:0},128,'idle-calm'),0)
for(const id of optional){
  const draft=JSON.parse(fs.readFileSync(new URL(id+'/manifest.json',drafts)))
  assert.equal(draft.builtin,false)
  draft.fromStore=true
  for(const pose of Object.keys(draft.poses)){
    const art=WhaleArt({draft,skin:id,pose,size:128})
    const hands=art.children.filter(node=>node.props?.className==='dsh-companion-hand')
    const typing=['working-calm','working-stressed','executing'].includes(pose)
    const seated=typing||['thinking','compacting','reading','idle-calm'].includes(pose)
    assert.equal(!!art.props['data-seated'],seated,id+' seated '+pose)
    if(seated){
      assert.deepEqual(art.children.slice(0,2).map(n=>n.props.key),['lap','upper'])
      assert.equal(perchOverhang(draft,128,pose),16)
    }
    assert.equal(hands.length,typing?2:0,id+' hands '+pose)
    assert.equal(!!art.props['data-at-desk'],typing||pose==='thinking'||pose==='compacting',id+' keyboard '+pose)
  }
  const airborne=vy=>flightVisual({vy,vx:180},id,4,128)
  assert.equal(airborne(-300).pose,'rising')
  assert.equal(airborne(300).pose,'falling')
  assert.notEqual(airborne(-300).transform,airborne(300).transform)
  for(const [pose,visible] of Object.entries({'idle-calm':12,petted:12,landing:12,'working-calm':12,thinking:12,reading:12,sleeping:7,celebrating:3})){
    assert.equal(perchOverhang(draft,128,pose),4+visible)
    assert.equal(perchOverhang(draft,256,pose),8+2*visible)
  }
  const contact=flightVisual({vy:-100,vx:0,contactAge:0,impact:1},id,perchOverhang(draft,128,'landing'),128)
  assert.equal(contact.pose,'landing')
  assert.equal(contact.origin,'50% 87.5%')
}
const {publishMoment}=await import('../src/client/moment-dock.js')
assert.equal(await publishMoment('chat-a',{skin:'whale',url:'data:image/png;base64,AA=='}),false)
const {takeMoment}=await import('../src/client/photo-activities.js')
for(let hour=0;hour<24;hour++){
  const now=new Date(2026,0,1,hour,15)
  const first=takeMoment(null,now,()=>0)
  assert.equal(first.period,hour<6?3:hour<11?0:hour<17?1:hour<20?2:3)
  assert.notEqual(takeMoment(first.key,now,()=>0).key,first.key)
  assert.equal(first.time,now.toTimeString().slice(0,5))
}
const { idleChoices }=await import('../src/client/personality.js')
const { timing,playback,inspectMotion }=await import('../src/client/sequence.js')
const { companionPatch,backupSections }=await import('../src/client/controls.js')
const { hostRequest }=await import('../src/client/deadline.js')
const { store,behavior }=await import('../src/client/state.js')
const poses={'idle-calm':{body:'idle.png'}}
const motion=normalizeMotion({pastimes:['reading'],bindings:{reading:'idle-calm'}})
const profile={choices:['peek','stretch']}
const skin={poses,motion}
assert.deepEqual(idleChoices(skin,profile,false,true,true),['reading'])
assert.deepEqual(idleChoices(skin,profile,true,true,true),profile.choices)
delete motion.bindings
assert.deepEqual(idleChoices(skin,profile,false,true,false),['reading'])
assert.deepEqual(idleChoices(skin,profile,true,false,false),[])
const sequence={fps:1,start:['thinking','reading'],loop:['petted'],end:['idle-calm']}
const clock=timing('petted',sequence)
assert.equal(clock.ms,500)
const frames=playback({intro:sequence.start,loop:sequence.loop,end:sequence.end},clock)
assert.deepEqual(frames.map(f=>f.key),['thinking','reading','petted','idle-calm'])
assert.equal(frames.slice(0,3).reduce((n,f)=>n+f.ms,0),1500)
assert.equal(frames.at(-1).ms,800)
assert.equal(timing('petted',sequence,{durations:{petted:4000}}).ms,1000)
const repeated={intro:[],loop:['a','b','a','c']}
assert.equal(timing('petted',{fps:1},null,null,repeated).ms,375)
const report=inspectMotion({reactions:{reading:[sequence]}},poses,profile.choices)
assert.deepEqual(report.inactive,['reading'])
assert.equal(report.broken.length,1)
{
  const {readSettings}=await import('../src/client/state.js')
  const {appearance,profileList,variants}=await import('../src/client/skins.js')
  const {basePose,clipFor,frameRate,recordedSize,resolution,reactionFrames}=await import('../src/client/rig-motion.js')
  const {poseKeys,recordedSheet}=await import('../actions.js')
  assert.equal(recordedSheet('Pat:0'),'Pat.webp')
  assert.equal(recordedSheet('Pat:1'),'Pat.1.webp')
  assert.equal(recordedSheet('../Pat:0'),null)
  const live=JSON.parse(fs.readFileSync(new URL('deepseek-live2d/manifest.json',root)))
  for(const key of new Set(Object.values(live.model.clips))){
    assert.ok(fs.existsSync(new URL('deepseek-live2d/'+recordedSheet(key),root)))
  }
  const profiles=variants.map(id=>({id,builtin:true,poses:{}}))
  const fresh=readSettings()
  assert.equal(fresh.skin,'deepseek')
  assert.equal(appearance(profiles[1],fresh,profiles).id,'deepseek-live2d')
  assert.deepEqual(profileList(profiles),[profiles[1]])
  for(const item of profiles){
    const saved=readSettings(JSON.stringify({skin:item.id,surfaceMigration:true,appearances:{deepseek:item.id}}))
    assert.equal(saved.skin,'deepseek')
    assert.equal(appearance(profiles[1],saved,profiles),item)
    assert.deepEqual(companionPatch(saved,'deepseek').appearances,saved.appearances)
  }
  assert.equal(appearance(profiles[1],fresh,[profiles[1]]),profiles[1])
  assert.equal(readSettings('{"rigQuality":"bad"}').rigQuality,'balanced')
  assert.deepEqual(Object.keys(basePose).sort(),[...poseKeys].sort())
  for(const id of ['deepseek-live2d','deepseek-3d']){
    const {model}=JSON.parse(fs.readFileSync(new URL(id+'/manifest.json',root)))
    for(const pose of poseKeys){
      assert.ok(model.clips[basePose[pose]],pose)
      assert.ok(model.clips[pose] || reactionFrames(pose),pose)
      assert.equal(clipFor(model.clips,pose),model.clips[pose] || model.clips[basePose[pose]])
    }
  }
  assert.equal(clipFor({'idle-calm':'Idle',petted:'Pat'},'petted'),'Pat')
  assert.equal(frameRate('high','reading',true,false),30)
  assert.equal(frameRate('high','reading',false,false),60)
  assert.equal(frameRate('eco','sleeping',false,false),5)
  assert.equal(frameRate('balanced','idle-calm',false,false),15)
  assert.equal(frameRate('balanced','idle-calm',false,false,12000),10)
  assert.equal(frameRate('balanced','working-calm',false,false,12000),20)
  assert.equal(frameRate('balanced','working-calm',true,false,12000),30)
  assert.equal(frameRate('balanced','working-calm',false,true,20000),30)
  assert.equal(frameRate('high','idle-calm',false,false,20000),30)
  assert.equal(frameRate('balanced','waiting',false,false,20000),30)
  assert.equal(frameRate('balanced','idle-calm',false,false,30000,true),6)
  assert.equal(frameRate('balanced','working-calm',true,false,30000,true),10)
  assert.equal(frameRate('balanced','working-calm',false,true,30000,true),30)
  assert.equal(frameRate('high','working-calm',false,false,30000,true),60)
  assert.equal(frameRate('balanced','waiting',false,false,30000,true),30)
  assert.equal(recordedSize(128,1,'balanced',false),128)
  assert.equal(recordedSize(128,1.25,'balanced',false),160)
  assert.equal(recordedSize(128,2,'balanced',false),192)
  assert.equal(recordedSize(128,1,'high',false),192)
  assert.equal(recordedSize(256,1,'high',true),256)
  assert.equal(resolution(128,'balanced',1),256)
  assert.equal(resolution(256,'high',3),512)
  assert.notDeepEqual(reactionFrames('petted','tail'),reactionFrames('petted','cheek'))
  console.log('Unified profile, appearance selection, 19 reactions and model quality passed')
}
{
  const {acquireSheet,recordedPlayer}=await import('../src/client/recorded.js')
  let decodes=0,closed=0
  const before=globalThis.Image
  globalThis.Image=class {
    naturalWidth=2880
    naturalHeight=2304
    async decode(){decodes++}
    removeAttribute(){}
  }
  window.createImageBitmap=async()=>({close(){closed++}})
  const a=acquireSheet('Idle'),b=acquireSheet('Idle')
  await Promise.all([a.ready,b.ready])
  assert.equal(decodes,1)
  assert.equal(a.bitmap,b.bitmap)
  assert.equal(a.frames,180)
  a.release()
  a.release()
  assert.equal(closed,0)
  b.release()
  assert.equal(closed,1)
  const stale=acquireSheet('Idle')
  stale.release()
  await stale.ready
  assert.equal(stale.bitmap,null)
  const oldDocument=globalThis.document
  let wakeups=0,frameX
  const ctx={clearRect(){},drawImage(...args){if(args.length===9)frameX=args[1]}}
  const canvas={getContext:()=>ctx}
  globalThis.document={createElement:()=>canvas}
  const play=recordedPlayer(canvas,'https://example.invalid/','1',assert.fail,()=>wakeups++)
  const options={quality:'balanced',main:true}
  const frame=(key,dt=0)=>play.frame(key,dt,options)
  const settle=()=>new Promise(resolve=>setImmediate(resolve))
  const start=decodes
  assert.equal(frame('Pat:0'),null)
  await settle()
  assert.equal(wakeups,1)
  frame('Pat:0')
  frame('Pat:0',.2)
  assert.equal(frameX,6*192)
  play.frame('Pat:0',0,{...options,restart:true})
  assert.equal(frameX,0)
  frame('Read:0')
  frame('Type:0')
  frame('Pat:0')
  await settle()
  assert.equal(decodes-start,3,'cancelled requests preserve last visible sheet')
  assert.equal(wakeups,1,'stale requests do not schedule frames')
  frame('Read:0')
  await settle()
  frame('Read:0')
  const prior=closed
  play.frame('Read:0',0,{...options,quality:'eco'})
  assert.equal(closed,prior+1)
  frame('Pat:0')
  play.dispose()
  await settle()
  assert.equal(wakeups,2)
  const urls=[]
  let complete
  globalThis.Image=class {
    async decode(){
      urls.push(this.src)
      if(this.src.includes('Think.hd'))throw Error('optional HD missing')
      const hd=this.src.includes('.hd.')
      this.width=this.naturalWidth=hd?3840:2880
      this.naturalHeight=this.src.includes('intro')?192:hd?3072:2304
      if(this.src.includes('Read.hd'))await new Promise(resolve=>{complete=resolve})
    }
    removeAttribute(){}
  }
  window.createImageBitmap=async image=>({width:image.width,close(){}})
  let tile,y
  ctx.drawImage=(...args)=>{if(args.length===9){tile=args[3];y=args[2]}}
  const hd=recordedPlayer(canvas,'https://example.invalid/','2',assert.fail,()=>{},
    {intro:['Read:0'],hd:['Read:0','Think:0']},256)
  const sample=(key,dt=0)=>hd.frame(key,dt,{quality:'high',main:true})
  sample('Read:0')
  await settle()
  sample('Read:0')
  assert.equal(tile,192)
  sample('Read:0',.25)
  assert.equal(sample('Read:0',.25),null,'wait at seam instead of looping the intro')
  complete()
  await settle()
  sample('Read:0')
  assert.equal(tile,256)
  assert.equal(y,256,'resume at frame 15 on the full sheet')
  sample('Think:0')
  await settle()
  sample('Think:0')
  assert.equal(tile,192)
  assert.equal(hd.degraded,false)
  assert.deepEqual(urls.map(u=>new URL(u).pathname.split('/').pop()),
    ['Read.intro.webp','Read.hd.webp','Think.hd.webp','Think.webp'])
  hd.dispose()
  let resize
  window.createImageBitmap=async(image,options)=>{resize=options;return {width:options?.resizeWidth||image.width,close(){}}}
  const full=acquireSheet('Idle',192),small=acquireSheet('Idle',192,0,128)
  await Promise.all([full.ready,small.ready])
  assert.equal(full.bitmap.width,2880)
  assert.equal(small.bitmap.width,1920)
  assert.equal(resize.resizeHeight,1536)
  full.release()
  small.release()
  if(oldDocument===undefined)delete globalThis.document
  else globalThis.document=oldDocument
  globalThis.Image=before
  delete window.createImageBitmap
  console.log('Preview and overlay share one decode, release last owner and discard stale work')
}
const backup=companionPatch({size:200,lines:{'one:zh:hello':'hi','one-a:zh:hello':'no'},personalities:{two:'quiet'}},'one')
assert.deepEqual(backup.lines,{'one:zh:hello':'hi'})
assert.deepEqual(backup.personalities,{})
assert.ok(!('size' in backup))
const merged=companionPatch(backup,'one',{lines:{'one:en:hello':'old','one-a:en:hello':'other'}})
assert.deepEqual(merged.lines,{'one:zh:hello':'hi','one-a:en:hello':'other'})
const partial={personalities:{one:'quiet'},lines:{}}
const previous={movement:{one:{seat:83}},lines:{'one:en:hello':'Keep'}}
const changes=backupSections(partial,partial,previous,'one')
assert.deepEqual(changes.map(row=>row.hasValues),[true,false])
const chosen=changes.filter(row=>row.hasValues).flatMap(row=>row.changed)
assert.deepEqual(companionPatch(partial,'one',previous,chosen),{personalities:{one:'quiet'}})
assert.deepEqual(backupSections(partial,partial,partial,'one'),[])
assert.throws(()=>backupSections({movement:{one:{sway:50}}},{},previous,'one'))
assert.deepEqual(normalizeMotion({whaleCorners:['petted','thinking','petted']}),{whaleCorners:['petted']})
store.put({pauseUntil:Date.now()+600000})
assert.equal(behavior({chatter:true},'chatter'),false)
assert.equal(behavior({animations:true},'animations'),true)
store.put({pauseUntil:null})
assert.equal(behavior({chatter:true},'chatter'),true)
let expire,signal
window.AbortController=AbortController
window.setTimeout=(fn,ms)=>{assert.equal(ms,15000);expire=fn}
window.clearTimeout=()=>{}
window.fetch=(_,options)=>{signal=options.signal;return new Promise(()=>{})}
const gallery=await import('../src/client/skins.js')
const lastList=gallery.skinState.list
const hangingRefresh=gallery.loadSkins('?refresh=1')
assert.equal(gallery.skinState.refreshing,true)
expire()
await hangingRefresh
assert.equal(gallery.skinState.refreshing,false)
assert.equal(gallery.skinState.list,lastList)
assert.ok(signal.aborted)
const stalled=hostRequest('/test',{})
expire()
await assert.rejects(stalled,/chat.timeout/)
assert.ok(signal.aborted)
window.fetch=async()=>({ok:true,json:()=>new Promise(()=>{})})
const body=(await hostRequest('/test',{})).json()
expire()
await assert.rejects(body,/chat.timeout/)
window.fetch=async()=>({ok:true,json:async()=>42})
assert.equal(await (await hostRequest('/test',{})).json(),42)
console.log('Idle reuse, playback, diagnostics, scoped restore, temporary focus and deadlines passed')

const {recentTopic}=await import('../src/client/moment.js')
const message=text=>({event:{type:'user/message',data:{content:[{type:'text',text}]}}})
assert.equal(recentTopic([message('机密内容 今天弹钢琴')]),'music')
assert.equal(recentTopic([message('reading'),...Array(6).fill(message('hello'))]),undefined)
assert.equal(recentTopic([{type:'tool/result',data:message('reading').event.data}]),undefined)
const noon=new Date(2026,0,1,12)
assert.equal(takeMoment(null,noon,()=>0,'quiet','music').key,'music')
assert.notEqual(takeMoment('music',noon,()=>0,'quiet','music').key,'music')
assert.equal(takeMoment(null,noon,()=>0.999,'quiet',null,'sakiko').key,'music')
assert.equal(takeMoment(null,noon,()=>0.999,'focused').key,'sketch')

const ids=['deepseek','whale','whale-hoodie','slime','sakiko']
assert.deepEqual(ids.map(id=>takeMoment(null,noon,()=>0,'quiet',null,id).key),['shells','plants','code','bubbles','music'])
assert.equal(takeMoment(null,noon,()=>0,'quiet',null,'custom','喜欢园艺').key,'plants')
assert.equal(takeMoment(null,new Date(2026,0,1,23),()=>0,'quiet','music','sakiko').key,'score')
for(const id of [...ids,'custom']){
  for(let hour=0;hour<24;hour++){
    const last=[]
    for(let i=0;i<12;i++){
      const {key}=takeMoment(last,new Date(2026,0,1,hour),()=>i/12,'playful','music',id)
      assert.ok(!last.includes(key),id+' repeated '+key)
      if(hour<6||hour>=22)assert.ok(!['code','music','clouds','work','snack','plants','bubbles'].includes(key))
      last.unshift(key)
      last.splice(2)
    }
  }
}
const {studioChoices}=await import('../src/client/photo-studio.js')
const studio={configured:true,supportsEditing:true,provider:'openai-compat',channel:'test',
  model:'generate-only',editModel:'draw-edit',defaultRatio:'1:1',defaultQuality:'auto'}
const options=studioChoices({activeProvider:studio.provider,activeChannel:'test',providers:[
  {...studio,configured:false},{...studio,supportsEditing:false},studio
]})
assert.deepEqual(options.map(row=>row.model),['draw-edit'])
assert.equal(options[0].active,true)


const {photoSettings}=await import('../src/client/photo-settings.js')
const {studioPhoto}=await import('../src/client/photo-studio.js')
let prefs={mode:'custom',model:'legacy',origin:'https://old.example',context:true}
window.localStorage={getItem:()=>JSON.stringify(prefs)}
assert.deepEqual(photoSettings('ai-claude'),{mode:'local',model:'',source:'',context:true})
prefs={mode:'auto'}
assert.equal(photoSettings('ai-claude').mode,'auto')
prefs={mode:'custom',model:'draw-edit',source:options[0].source}
const scene={prefs:photoSettings('ai-claude'),profile:'quiet',key:'music',period:2,prompt:'PRIVATE_TEXT'}
assert.equal(scene.prefs.mode,'custom')
const posts=[]
window.fetch=async(url,init)=>{
  assert.equal(url,'/plugins/dsh-image-gen/studio')
  assert.equal(init.redirect,'error')
  if(!init.method)return Response.json({providers:[studio]})
  assert.equal(init.method,'POST')
  posts.push(JSON.parse(init.body))
  return new Response('',{status:429})
}
const abort=new AbortController()
assert.equal(await studioPhoto(scene,'ref',abort.signal),null)
assert.equal(posts.length,1)
assert.equal(posts[0].model,studio.editModel)
assert.equal(posts[0].reference.data,'ref')
assert.match(posts[0].prompt,/piano/)
assert.doesNotMatch(JSON.stringify(posts),/PRIVATE_TEXT/)
assert.equal(await studioPhoto({...scene,prefs:{source:'unknown'}},'ref',abort.signal),null)
assert.equal(posts.length,1)
console.log('Legacy fallback, chat, Studio-only request, unavailable model and no retries passed')

const {handleDeskPetRequest}=await import('../index.js')
for(const method of ['GET','PUT','POST']){
  let status
  await handleDeskPetRequest({
    url:'/dsh-desk-pet/pet-photo',method,headers:{'x-dsh-desk-pet':'photo'}
  },{writeHead(code){status=code},end(){}},{get(){assert.fail('Retired route accessed a host service')}})
  assert.equal(status,404)
}
