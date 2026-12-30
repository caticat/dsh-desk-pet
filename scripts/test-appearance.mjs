import {build} from 'esbuild'
import {chromium} from '../.preview/qa-tools/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {poseKeys} from '../actions.js'
// Optional local Edge check using the same isolated QA dependencies as the renderer studies.
// Every request is fulfilled from the checkout, including injected failures.
const real=!process.argv.includes('--recorded') && fs.existsSync('runtime/live2d.mjs') && fs.existsSync('runtime/live2dcubismcore.min.js')
const code=(await build({stdin:{contents:`
import React from 'react'
import {createRoot} from 'react-dom/client'
import {store,useSnapshot} from './src/client/state.js'
import {skinMeta,loadSkins,appearance} from './src/client/skins.js'
import {RigArt} from './src/client/rig-art.js'
import {startNotifyPoller} from './src/client/notifications.js'
window.startTestPoller=()=>{window.stopTestPoller=startNotifyPoller(i18n.t)}
import {services} from './src/client/runtime.js'
import {makeSettingsSection} from './src/client/settings.js'
import {makeTranslator} from './src/client/locale.js'
const i18n=makeTranslator({})
Object.assign(services,i18n)
const Settings=makeSettingsSection(i18n.t,i18n.subscribe)
const h=React.createElement
import {sampleOriginal} from './src/client/original-clock.js'
import {CSS} from './src/client/styles.js'
window.original={sampleOriginal,CSS}
window.store=store
function App(){
 const {settings,pose='idle-calm',frozen,replay,suspended,rigRetry}=useSnapshot()
 const art=appearance(skinMeta(settings.skin),settings)
 return h(React.Fragment,null,h('div',{id:'test',style:{width:192,height:192,position:'relative'}},
 art?.rig && h(RigArt,{meta:art,key:art.id+':'+settings.recordedOnly+':'+rigRetry,recordedOnly:settings.recordedOnly,pose,frozen,replay,suspended,main:true,size:192,animated:settings.animations,quality:settings.rigQuality,attentive:true,gaze:{current:{x:1,y:0}},decorations:true})),h(Settings))
}
loadSkins().then(()=>createRoot(document.body).render(h(App)))
`,resolveDir:process.cwd()},plugins:[{name:'host-react',setup(api){
  api.onLoad({filter:/[\\/]runtime\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace("dshRequire('react')","require('react')")}))
}}],bundle:true,nodePaths:['.preview/review-050/node_modules'],define:{__PLUGIN_VERSION__:JSON.stringify(JSON.parse(fs.readFileSync('package.json')).version),'process.env.NODE_ENV':'"production"'},write:false})).outputFiles[0].text
let browser
try{
browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
const context=await browser.newContext({locale:'zh-CN'})
const p=await context.newPage()
p.setDefaultTimeout(9000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))

let modelRequests=0, polls=[]
await p.context().route('**/*',r=>{
 const u=new URL(r.request().url()).pathname
 if(u.includes('/model/deepseek-live2d/')&&!u.endsWith('preview.png'))modelRequests++
 if(u.endsWith('/notify')){
   polls.push(r.request().url())
   return r.fulfill({json:{seq:5,ready:true,events:[]}})
 }
 if(u==='/')return r.fulfill({contentType:'text/html',body:'<html><body><script src="/loader.js"></script></body></html>'})
 if(u==='/loader.js')return r.fulfill({contentType:'text/javascript',body:code})
 if(u.endsWith('/skins'))return r.fulfill({json:{skins:['deepseek','deepseek-live2d','deepseek-3d','whale','whale-hoodie'].map(id=>{
 const s=JSON.parse(fs.readFileSync('assets/skins/'+id+'/manifest.json'))
 const base='/dsh-desk-pet/model/'+id+'/'
 for(const pose of Object.values(s.poses||{}))for(const key in pose)pose[key]=base+pose[key]
 return {...s,sheets:{intro:Object.values(s.model?.clips||{}).filter(k=>fs.existsSync('assets/recorded/'+k.split(':')[0]+'.intro.webp'))},recorded:id==='deepseek-live2d' && !real,source:'bundled',preview:base+(s.preview||'idle-calm/body.png'),revision:'1',model:s.model?{scale:1,offset:0,...s.model}:null}
 })}})
 const file=u.replace('/dsh-desk-pet/','').replace(/^model\//,'assets/skins/').replace(/^recorded\//,u.endsWith('.intro.webp')?'assets/recorded/':'assets/skins/deepseek-live2d/')
 if(/^(assets\/skins|assets\/recorded|runtime)\//.test(file)&&fs.existsSync(file))return r.fulfill({path:file,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
 return r.fulfill({json:{}})
})
if(process.argv.includes('--bench')){
 assert.ok(!real,'Run with --recorded')
 const clips=JSON.parse(fs.readFileSync('assets/skins/deepseek-live2d/manifest.json')).model.clips
 const results={cold:[],warm:[],resume:[]}
 for(let i=0;i<6;i++){
   await p.goto('http://localhost/')
   await p.waitForFunction(()=>document.querySelector('#test canvas')?.dataset.mode==='recorded')
   const times=await p.evaluate(async clips=>{
     const sleep=ms=>new Promise(r=>setTimeout(r,ms))
     const canvas=document.querySelector('#test canvas')
     let paints=0
     const ctx=canvas.getContext('2d')
     const draw=ctx.drawImage
     ctx.drawImage=function(...args){if(args.length===9)paints++;return draw.apply(this,args)}
     async function measure(patch,key){
       const before=paints,start=performance.now()
       store.put(patch)
       do{
         await new Promise(requestAnimationFrame)
         if(performance.now()-start>3000)throw Error('Missing '+key)
       }while(before===paints||canvas.dataset.clip!==clips[key]||canvas.style.opacity!=='1')
       return Math.round(performance.now()-start)
     }
     await sleep(650)
     const cold=[],warm=[],resume=[]
     for(const pose of ['thinking','working-stressed','sleeping','reading','working-calm']){
       cold.push(await measure({pose},pose))
       await sleep(650)
     }
     for(let i=0;i<6;i++){
       const pose=i%2?'working-calm':'reading'
       warm.push(await measure({pose},pose))
       await sleep(150)
     }
     for(let i=0;i<5;i++){
       store.put({suspended:true})
       await sleep(180)
       resume.push(await measure({suspended:false},'working-calm'))
       await sleep(350)
     }
     return {cold,warm,resume}
   },clips)
   for(const key in times)results[key].push(...times[key])
 }
 assert.deepEqual(errors,[])
 for(const [key,times] of Object.entries(results)){
   times.sort((a,b)=>a-b)
   console.log(key,times.length,'median',times[Math.floor(times.length/2)],'p95',times[Math.ceil(times.length*.95)-1],JSON.stringify(times))
 }
}else{
await p.goto('http://localhost/')
const wait=async mode=>{
 try{await p.waitForFunction(m=>window.store?.get().rigStatus?.mode===m,mode)}
 catch(e){
  console.log(errors,await p.evaluate(()=>[window.store?.get().rigStatus,document.getElementById('test')?.innerHTML.slice(0,360)]))
  throw e
 }
 console.log(mode)
}
const select=async id=>p.locator('[data-action=appearance]').selectOption(id)

await wait(real?'live2d':'recorded')
await p.waitForTimeout(2600)
const sampled=await p.evaluate(async()=>{
 const section=document.createElement('div')
 section.innerHTML='<style>'+original.CSS+'</style><div data-pet="calm" data-pet-skin-kind="layers" data-pet-animated="true" data-pet-pose="idle-calm"><div class="dsh-desk-pet__sprite-box"><div class="dsh-desk-pet__ahoge"></div></div></div>'
 document.body.append(section)
 const box=section.querySelector('.dsh-desk-pet__sprite-box')
 const native=original.sampleOriginal(box,'idle-calm','high',()=>false)
 const stop=original.sampleOriginal(box,'idle-calm','balanced',()=>false)
 const start=getComputedStyle(box).transform
 await new Promise(resolve=>setTimeout(resolve,420))
 const active=box.getAnimations({subtree:true})
 const checks=[!native,active.length>=2,active.every(a=>a.playState==='paused'),getComputedStyle(box).transform!==start]
 stop()
 await new Promise(requestAnimationFrame)
 checks.push(!section.querySelector('[data-sampled]'),box.getAnimations().every(a=>a.playState==='running'))
 section.remove()
 return checks
})
assert.ok(sampled.every(Boolean),JSON.stringify(sampled))
console.log('Original artwork loops advance and resume their native clock')
if(process.argv.includes('--leak')){
 assert.ok(real,'The leak check needs the local Cubism adapter and Core')
 const session=await context.newCDPSession(p)
 const samples=[]
 for(let i=0;i<10;i++){
   await select('deepseek')
   await p.waitForFunction(()=>!document.querySelector('#test canvas'))
   await p.waitForTimeout(750) // let the shared source cache expire
   await session.send('HeapProfiler.collectGarbage')
   const {backingStorageSize}=await session.send('Runtime.getHeapUsage')
   const {nodes,jsEventListeners}=await session.send('Memory.getDOMCounters')
   samples.push({backingStorageSize,nodes,jsEventListeners})
   await select('deepseek-live2d')
   await p.waitForFunction(()=>document.querySelector('#test canvas')?.dataset.mode==='live2d')
 }
 await session.detach()
 console.table(samples)
 const first=samples[1],last=samples.at(-1)
 assert.ok(last.backingStorageSize-first.backingStorageSize<4*1024*1024,'Retained Core buffers')
 assert.ok(last.nodes-first.nodes<20,'Detached canvas retention')
 assert.ok(last.jsEventListeners-first.jsEventListeners<6,'Retained input handlers')
}
// Exercise the actual hidden-page deadline without minimizing the user's windows.
if(process.argv.includes('--retire')){
 const hidden=flag=>p.evaluate(flag=>{
   if(flag)Object.defineProperty(document,'hidden',{configurable:true,value:true})
   else delete document.hidden
   document.dispatchEvent(new Event('visibilitychange'))
 },flag)
 await hidden(true)
 await wait('static')
 await p.waitForTimeout(1000)
 assert.equal(await p.locator('#test canvas').count(),1)
 await hidden(false)
 await wait(real?'live2d':'recorded')
 await hidden(true)
 if(real){
   await p.waitForTimeout(16500)
   assert.equal(await p.locator('#test canvas').count(),1,'keep the main realtime canvas warm')
 }
 await p.waitForFunction(()=>!document.querySelector('#test canvas'),null,{timeout:real?55000:21000})
 await hidden(false)
 await wait(real?'live2d':'recorded')
 assert.equal(await p.locator('#test canvas').getAttribute('data-state'),'ready')
 console.log('Short hide, retirement and restoration passed')
}
const beforeResize=modelRequests
await p.locator('[data-action=rig-quality]').selectOption('eco')
await p.waitForFunction(()=>document.querySelector('#test canvas')?.width===192)
await wait(real?'live2d':'recorded')
await p.waitForTimeout(1300)
if(real){
 assert.ok(beforeResize>0)
 assert.equal(modelRequests,beforeResize)
 console.log('Live2D requests before resize',beforeResize,'extra',modelRequests-beforeResize)
}
await p.locator('#test').screenshot({path:'.preview/new-live.png'})
await select('deepseek')
assert.equal(await p.evaluate(()=>store.get().settings.skin),'deepseek')
if(real){
 await select('deepseek-live2d')
 await p.locator('[data-action=recorded-only]').check()
 await wait('recorded')
 await p.locator('[data-action=recorded-only]').uncheck()
 await wait('live2d')
}
await select('deepseek-3d')
await wait('glb')
await p.waitForTimeout(700)
await p.locator('#test').screenshot({path:'.preview/new-glb.png'})
await p.locator('#test canvas').evaluate(c=>c.dispatchEvent(new Event('webglcontextlost',{cancelable:true})))
await wait('layers')
await p.waitForTimeout(2200)
await wait('glb')
await p.route('**/model/deepseek-live2d/**',r=>r.abort())
await select('deepseek-live2d')
await wait('recorded')
await p.waitForTimeout(350)
await p.locator('#test').screenshot({path:'.preview/new-record.png'})
await p.evaluate(()=>store.put({pose:'petted'}))
await p.waitForTimeout(250)
await p.locator('#test').screenshot({path:'.preview/new-pat.png'})
await p.waitForFunction(()=>document.querySelector('#test canvas')?.dataset.clip==='Pat:0')
await p.evaluate(()=>{
 const draw=CanvasRenderingContext2D.prototype.drawImage
 window.previewFrames=[]
 CanvasRenderingContext2D.prototype.drawImage=function(...args){
   if(this.canvas.closest('#test') && args.length===9)window.previewFrames.push([args[1],args[2]])
   return draw.apply(this,args)
 }
 store.put({frozen:true})
})
await p.waitForTimeout(100)
const frozen=await p.locator('#test canvas').evaluate(c=>c.toDataURL())
await p.waitForTimeout(200)
assert.equal(await p.locator('#test canvas').getAttribute('data-mode'),'recorded')
assert.ok(await p.locator('#test canvas').evaluate((c,data)=>c.style.opacity==='1' && c.toDataURL()===data,frozen))
await p.evaluate(()=>{window.previewFrames=[];store.put({frozen:false,replay:1})})
await p.waitForFunction(()=>window.previewFrames.length>=2)
assert.deepEqual(await p.evaluate(()=>window.previewFrames[0]),[0,0])
await p.emulateMedia({reducedMotion:'reduce'})
await wait('static')
await p.emulateMedia({reducedMotion:'no-preference'})
await wait('recorded')
assert.equal(await p.evaluate(()=>store.get().settings.skin),'deepseek')
for(const pose of poseKeys){
 await p.evaluate(pose=>store.put({pose}),pose)
 const clip=JSON.parse(fs.readFileSync('assets/skins/deepseek-live2d/manifest.json')).model.clips[pose]
 await p.waitForFunction(key=>document.querySelector('#test canvas')?.dataset.clip===key,clip)
 assert.equal(await p.locator('#test canvas').getAttribute('data-mode'),'recorded')
}
for(let n=0;n<25;n++){
 await p.evaluate(pose=>store.put({pose}),['thinking','reading','working-calm','sleeping','working-stressed'][n%5])
 await p.waitForTimeout(45)
}
await p.waitForTimeout(650)
assert.equal(await p.locator('#test canvas').getAttribute('data-mode'),'recorded')
// A broken single clip must not disable other animations.
await p.evaluate(()=>{
 const decode=HTMLImageElement.prototype.decode
 window.restoreDecode=()=>{HTMLImageElement.prototype.decode=decode}
 HTMLImageElement.prototype.decode=function(){
   return this.src.includes('/recorded/Pat.')?Promise.reject(Error('bad Pat')):decode.call(this)
 }
 store.put({pose:'petted'})
})
await p.waitForFunction(()=>store.get().rigStatus.reason==='sheet')
assert.equal(await p.locator('#test canvas').getAttribute('data-clip'),'Idle:0')
await p.evaluate(()=>{window.previewFrames=[];store.put({pose:'reading'})})
await p.waitForFunction(()=>document.querySelector('#test canvas')?.dataset.clip==='Read:0')
await p.waitForTimeout(700)
assert.ok(await p.evaluate(()=>previewFrames.some(([,y])=>y>=192)),'intro advances past frame 15')
await p.evaluate(()=>store.put({pose:'petted'}))
await p.waitForFunction(()=>store.get().rigStatus.reason==='sheet')
await p.evaluate(()=>restoreDecode())
await p.locator('[data-action=rig-retry]').evaluate(el=>el.click())
await p.waitForFunction(()=>document.querySelector('#test canvas')?.dataset.clip==='Pat:0')
await p.evaluate(()=>store.put({suspended:true}))
await p.waitForTimeout(100)
const pausedCount=await p.evaluate(()=>previewFrames.length)
await p.waitForTimeout(220)
assert.equal(await p.evaluate(()=>previewFrames.length),pausedCount)
await p.evaluate(()=>store.put({suspended:false}))
await p.waitForFunction(n=>previewFrames.length>n,pausedCount)
await p.route('**/recorded/**',r=>r.abort())
// Decoded image resources can outlive HTTP cache controls. Inject a decode error too.
await p.evaluate(()=>{
 const decode=HTMLImageElement.prototype.decode
 HTMLImageElement.prototype.decode=function(){
   return this.src.includes('/recorded/') ? Promise.reject(Error('test decode failure')) : decode.call(this)
 }
 store.put({pose:'idle-calm'})
})
await wait('layers')
await p.locator('#test').screenshot({path:'.preview/new-layers.png'})
await p.reload()
await wait('layers')
assert.equal(await p.evaluate(()=>store.get().settings.rigQuality),'eco')
assert.equal(await p.locator('[data-action=legacy-profile]').count(),0)
await select('deepseek-3d')
await wait('glb')
await select('deepseek')
assert.equal(await p.evaluate(()=>store.get().settings.skin),'deepseek')
// Two pages, one Host cursor. The survivor must resume from the shared cursor.
if(!real){
 const second=await p.context().newPage()
 await second.goto('http://localhost/')
 await second.waitForFunction(()=>!!window.store?.get().settings)
 await p.evaluate(()=>window.startTestPoller())
 await p.waitForFunction(async()=>!!(await navigator.locks.query()).held.length)
 await second.evaluate(()=>window.startTestPoller())
 await second.waitForTimeout(1950)
 assert.equal(polls.length,2)
 await p.evaluate(()=>window.stopTestPoller())
 await second.waitForFunction(async()=>!!(await navigator.locks.query()).held.length)
 await second.waitForTimeout(250)
 assert.equal(polls.length,3)
 assert.ok(polls[2].endsWith('?since=5'))
 await second.close()
 console.log('Two-window poller and cursor handoff passed')
}
assert.deepEqual(errors,[])
console.log('19 states, rapid switching, recovery and profiles OK')
}
}finally{await browser?.close();}
