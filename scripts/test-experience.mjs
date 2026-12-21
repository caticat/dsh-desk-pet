// Source-only tests. No host, model, network, or real browser storage.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {readPng} from './png.mjs'
import {bundledNames,byCompanionOrder} from '../actions.js'
import { normalizeMotion } from '../actions.js'
const builtins=Object.keys(bundledNames).reverse().map(id=>({id,builtin:true}))
assert.deepEqual(builtins.sort(byCompanionOrder).map(row=>row.id),['deepseek','whale','whale-hoodie'])
const root=new URL('../assets/skins/',import.meta.url)
for(const [id,label] of Object.entries(bundledNames)){
  const manifest=JSON.parse(fs.readFileSync(new URL(id+'/manifest.json',root)))
  assert.deepEqual(manifest.name,{zh:label,en:label})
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
globalThis.dshRequire=()=>({})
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
const {imageService,generatePhoto}=await import('../pet-photos.js')
const cfg={DSH_PET_IMAGE_API_KEY:'test-key',DSH_PET_IMAGE_MODELS:'draw-v1,draw-v2'}
const service=imageService(cfg)
assert.equal(imageService({}),null)
assert.equal(imageService({...cfg,DSH_PET_IMAGE_BASE_URL:'http://example.com'}),null)
const input={mode:'auto',model:'draw-v2',profile:'quiet',key:'music',period:2,prompt:'PRIVATE_TEXT'}
const {writePng}=await import('./png.mjs')
const {tmpdir}=await import('node:os')
const photoDir=fs.mkdtempSync(tmpdir()+'/desk-pet-photo-')
const file=photoDir+'/test.png'
try{
  writePng(file,{width:720,height:530,data:Buffer.alloc(720*530*4)})
  input.reference=fs.readFileSync(file).toString('base64')
}finally{
  fs.rmSync(file,{force:true})
  fs.rmdirSync(photoDir)
}
let calls=0
const mockImage=async(endpoint,options)=>{
  calls++
  assert.equal(endpoint.href,'https://api.openai.com/v1/images/edits')
  assert.equal(options.redirect,'error')
  assert.equal(options.body.get('model'),calls===1?'draw-v1':'draw-v2')
  assert.match(options.body.get('prompt'),/piano/)
  assert.doesNotMatch(options.body.get('prompt'),/PRIVATE_TEXT/)
  assert.equal(options.body.get('image').type,'image/png')
  return Response.json({data:[{b64_json:input.reference}]})
}
const runPhoto=(request,model,transport=mockImage)=>generatePhoto(service,request,model,undefined,transport)
assert.equal(await runPhoto(input,'chat-only'),null)
assert.equal(await runPhoto({...input,mode:'local'},'draw-v1'),null)
assert.equal(calls,0)
assert.equal(await runPhoto(input,'draw-v1'),input.reference)
assert.equal(await runPhoto({...input,mode:'custom'},'chat-only'),input.reference)
assert.equal(calls,2)
await assert.rejects(runPhoto({...input,key:'unknown'},'draw-v1'))
await assert.rejects(runPhoto(input,'draw-v1',async()=>Response.json({data:[{url:'https://example.com'}]})))
let failures=0
await assert.rejects(runPhoto(input,'draw-v1',async()=>{failures++;return new Response('',{status:429})}))
assert.equal(failures,1)
console.log('Local activity hints, model selection, image reference and no-retry fallback passed')

const {studioChoices}=await import('../src/client/photo-studio.js')
const studio={configured:true,supportsEditing:true,provider:'openai-compat',channel:'test',
  model:'generate-only',editModel:'draw-edit',defaultRatio:'1:1',defaultQuality:'auto'}
const options=studioChoices({activeProvider:studio.provider,activeChannel:'test',providers:[
  {...studio,configured:false},{...studio,supportsEditing:false},studio
]})
assert.deepEqual(options.map(row=>row.model),['draw-edit'])
assert.equal(options[0].active,true)

const {photoRoute}=await import('../pet-photos.js')
const {Readable}=await import('node:stream')
let savedRecord
const hostServices={
  credentials:{
    readRecord:async()=>savedRecord,
    modifyRecord:async(key,edit)=>{assert.equal(key,'dsh-desk-pet/image-service');savedRecord=await edit()},
    deleteRecord:async()=>{savedRecord=undefined},
    resolve:async()=>{throw Error('catalog must not resolve credentials')}
  },
  llm:{listConfigurableProviders:()=>[{provider:'demo',settingsNs:'sample',settingsPath:['providers','demo']}]},
  settings:{describe:({redactSecrets})=>{
    assert.equal(redactSecrets,true)
    return [{ns:'sample',value:{providers:{demo:{apiKeyEnv:'DEMO_REF',baseURL:'https://example.org/v1',models:[{id:'image-demo'}]}}}}]
  }}
}
async function configRequest(body,origin='https://local.test'){
  const req=Readable.from([Buffer.from(JSON.stringify(body||{}))])
  req.method=body?'PUT':'GET'
  req.headers={'x-dsh-desk-pet':'photo',origin,host:'local.test'}
  const result=await photoRoute(req,{},(_,status,data)=>({status,data}),null,{get:id=>hostServices[id]})
  assert.doesNotMatch(JSON.stringify(result),/test-secret|DEMO_REF/)
  return result
}
const standalone={op:'save',base:'https://example.net/v1',models:'draw',token:'test-secret'}
assert.equal((await configRequest(standalone,'https://other.test')).status,403)
assert.equal((await configRequest({...standalone,base:'http://example.net/v1'})).status,400)
assert.equal((await configRequest(standalone)).data.origin,'https://example.net')
assert.equal((await configRequest()).data.providers[0].models[0],'image-demo')
assert.equal((await configRequest({...standalone,provider:'demo'})).data.origin,'https://example.org')
assert.equal(savedRecord.payload.token,'')
assert.equal((await configRequest({op:'clear'})).data.configured,false)
console.log('Studio capability filtering, service isolation and credential redaction passed')
