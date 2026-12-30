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
import {services} from './src/client/runtime.js'
import {makeSettingsSection} from './src/client/settings.js'
import {makeTranslator} from './src/client/locale.js'
const i18n=makeTranslator({})
Object.assign(services,i18n)
const Settings=makeSettingsSection(i18n.t,i18n.subscribe)
const h=React.createElement
window.store=store
function App(){
 const {settings,pose='idle-calm'}=useSnapshot()
 const art=appearance(skinMeta(settings.skin),settings)
 return h(React.Fragment,null,h('div',{id:'test',style:{width:192,height:192,position:'relative'}},
 art?.rig && h(RigArt,{meta:art,key:art.id+':'+settings.recordedOnly,recordedOnly:settings.recordedOnly,pose,main:true,size:192,animated:settings.animations,quality:settings.rigQuality,attentive:true,gaze:{current:{x:1,y:0}},decorations:true})),h(Settings))
}
loadSkins().then(()=>createRoot(document.body).render(h(App)))
`,resolveDir:process.cwd()},plugins:[{name:'host-react',setup(api){
  api.onLoad({filter:/[\\/]runtime\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace("dshRequire('react')","require('react')")}))
}}],bundle:true,nodePaths:['.preview/review-050/node_modules'],define:{__PLUGIN_VERSION__:JSON.stringify(JSON.parse(fs.readFileSync('package.json')).version),'process.env.NODE_ENV':'"production"'},write:false})).outputFiles[0].text
let browser
try{
browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
const p=await browser.newPage({locale:'zh-CN'})
p.setDefaultTimeout(9000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))

await p.route('**/*',r=>{
 const u=new URL(r.request().url()).pathname
 if(u==='/')return r.fulfill({contentType:'text/html',body:'<html><body><script src="/loader.js"></script></body></html>'})
 if(u==='/loader.js')return r.fulfill({contentType:'text/javascript',body:code})
 if(u.endsWith('/skins'))return r.fulfill({json:{skins:['deepseek','deepseek-live2d','deepseek-3d','whale','whale-hoodie'].map(id=>{
 const s=JSON.parse(fs.readFileSync('assets/skins/'+id+'/manifest.json'))
 const base='/dsh-desk-pet/model/'+id+'/'
 for(const pose of Object.values(s.poses||{}))for(const key in pose)pose[key]=base+pose[key]
 return {...s,recorded:id==='deepseek-live2d' && !real,source:'bundled',preview:base+(s.preview||'idle-calm/body.png'),revision:'1',model:s.model?{scale:1,offset:0,...s.model}:null}
 })}})
 const file=u.replace('/dsh-desk-pet/','').replace(/^model\//,'assets/skins/').replace(/^recorded\//,'assets/skins/deepseek-live2d/')
 if(/^(assets\/skins|runtime)\//.test(file)&&fs.existsSync(file))return r.fulfill({path:file,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
 return r.fulfill({json:{}})
})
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
await p.locator('[data-action=rig-quality]').selectOption('eco')
await p.waitForFunction(()=>document.querySelector('#test canvas')?.width===192)
await wait(real?'live2d':'recorded')
await p.waitForTimeout(1300)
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
assert.deepEqual(errors,[])
console.log('19 states, rapid switching, recovery and profiles OK')
}finally{await browser?.close();}
