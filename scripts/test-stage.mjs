import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
// Optional local Edge check using the same isolated QA dependencies as the renderer studies.
// Every request is fulfilled from the checkout, including injected failures.
fs.mkdirSync('.preview',{recursive:true})
const real=process.argv.includes('--live') && fs.existsSync('runtime/live2d.mjs') && fs.existsSync('runtime/live2dcubismcore.min.js')
if(process.argv.includes('--live')&&!real)throw Error('Missing Live2D runtime. See docs/model-support.md or omit --live for recorded playback.')
const code=(await build({stdin:{contents:`
import React from 'react'
import {createRoot} from 'react-dom/client'
import {store,useSnapshot} from './src/client/state.js'
import {loadSkins} from './src/client/skins.js'
import {services} from './src/client/runtime.js'
import {makeTranslator} from './src/client/locale.js'
const i18n=makeTranslator({})
Object.assign(services,i18n)
const h=React.createElement
import {CSS} from './src/client/styles.js'
window.store=store
import {Stage,StageButton} from './src/client/stage.js'
window.sent=[]
window.confirm=()=>true
window.SpeechRecognition=class {
 start(){window.rec=this}
 stop(){this.onend()}
 abort(){window.aborted=true}
}
Object.defineProperty(window,'speechSynthesis',{value:{
  getVoices:()=>[{localService:false,lang:'zh-CN',name:'Remote',voiceURI:'remote'},{localService:true,lang:'zh-CN',voiceURI:'test',name:'Local'},{localService:true,lang:'ja-JP',name:'Japanese',voiceURI:'ja'}],
  speak:utter=>{window.utter=utter;window.spoken=utter.text;utter.onstart()},cancel:()=>{window.cancelled=true}
}})
window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
const entries=[{event:{type:'user/message',data:{content:[{type:'text',text:'你好'}]}}},{event:{type:'assistant/message',data:{message:{content:[{type:'text',text:'今天想聊点什么？'}]}}}}]
let change
const listeners=new Set()
window.append=(...events)=>{
  change={kind:'append',entries:events}
  entries.push(...events)
  for(const notify of [...listeners])notify()
}
window.reply=(question,answer)=>window.append(
  {type:'user/message',data:{content:[{type:'text',text:question}]}},
  {type:'turn/start'},
  {type:'assistant/message',data:{message:{content:[{type:'text',text:answer}]}}},
  {type:'turn/end',data:{reason:{kind:'completed'}}})
const source={getSnapshot:()=>({entries,change}),subscribe:fn=>{listeners.add(fn);return ()=>listeners.delete(fn)}}
services.sessions={binding:()=>({eventSource:source}),
  using:async (id,options,cb)=>cb({binding:{session:{prompt:items=>{window.sent.push({id,items});if(window.fast)reply(items[0].text,'快速回复');return {ok:!window.reject}}}}})}
localStorage.setItem('dsh-desk-pet.chats.v2',JSON.stringify([['deepseek',{id:'pet',workspaceId:'pets'}]]))
store.put({settings:{...store.get().settings,skin:'deepseek',recordedOnly:${!real}},sessionId:'work'})
function App(){
 const {stage,sessionId}=useSnapshot()
 return h(React.Fragment,null,h('style',null,CSS),h(StageButton,{id:sessionId}),stage&&h(Stage,{stage}))
}
loadSkins().then(()=>createRoot(document.body).render(h(App)))
`,resolveDir:process.cwd()},plugins:[{name:'host-react',setup(api){
  api.onLoad({filter:/[\\/]runtime\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8').replace("dshRequire('react')","require('react')")}))
}}],bundle:true,define:{__PLUGIN_VERSION__:JSON.stringify(JSON.parse(fs.readFileSync('package.json')).version),'process.env.NODE_ENV':'"production"'},write:false})).outputFiles[0].text
const audio=process.argv.includes('--audio')?await import('./voice-fixture.mjs'):null
const fixture=await audio?.setupAudio()
let browser
try{
browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']})
const context=await browser.newContext({locale:'zh-CN'})
const p=await context.newPage()
p.setDefaultTimeout(9000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))

let installed=false,downloads=0,renders=0
let modelRequests=0, polls=[]
await p.context().route('**/*',r=>{
 const u=new URL(r.request().url()).pathname
 if(u.includes('/model/deepseek-live2d/')&&!u.endsWith('preview.png'))modelRequests++
 if(u.endsWith('/voice')){
   if(fixture)return fixture.route(r)
   const {op,model}=r.request().postDataJSON()
   assert.equal(model,'xiao-ya-int8')
   if(op==='install'){downloads++;installed=true}
   if(op==='remove')installed=false
   if(op==='render'){
     renders++
     const wav=Buffer.alloc(16044)
     wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
     wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
     wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34)
     wav.write('data',36);wav.writeUInt32LE(16000,40)
     return r.fulfill({body:wav,contentType:'audio/wav'})
   }
   return r.fulfill({json:{installed}})
 }
 if(u.endsWith('/notify')){
   polls.push(r.request().url())
   return r.fulfill({json:{seq:5,ready:true,events:[]}})
 }
 if(u==='/')return r.fulfill({contentType:'text/html',body:'<html><body><script src="/loader.js"></script></body></html>'})
 if(u==='/loader.js')return r.fulfill({contentType:'text/javascript; charset=utf-8',body:code})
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

await p.goto('http://localhost/')
const button=p.locator('[data-action=enter-stage]')
await p.waitForFunction(()=>window.store)
assert.equal(await button.count(),0)
await p.evaluate(()=>store.put({sessionId:'pet'}))
assert.equal(await button.innerText(),'下班')
await button.click()
const back=p.locator('[data-action=stage-close]')
assert.equal(await back.innerText(),'上班')
await back.click()
await p.evaluate(()=>store.put({settings:{...store.get().settings,modeLabels:{deepseek:{zh:{enter:'去放松',exit:'回工位'}}}}}))
await button.getByText('去放松').waitFor()
await button.click()
assert.equal(await back.innerText(),'回工位')
await p.evaluate(()=>store.put({settings:{...store.get().settings,modeLabels:{}}}))
await back.getByText('上班').waitFor()
await p.locator('dialog canvas[data-state=ready]').waitFor()
assert.equal(await p.locator('dialog canvas').getAttribute('data-mode'),real?'live2d':'recorded')
if(fixture){
 await audio.testAudio(p,fixture)
 assert.deepEqual(errors,[])
}else{
await p.mouse.move(880,91)
assert.equal(await p.locator('dialog p').count(),2)
await p.locator('dialog textarea').fill('Test')
await p.locator('dialog textarea').press('Enter')
await p.waitForFunction(()=>sent.length)
assert.deepEqual(await p.evaluate(()=>sent),[{id:'pet',items:[{type:'text',text:'Test'}]}])
await p.locator('dialog header button').first().click()
for(const width of [960,360]){
 await p.setViewportSize({width,height:710})
 await p.waitForTimeout(400)
 assert.ok(await p.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight))
 if(process.argv.includes('--shots'))await p.screenshot({path:'.preview/stage-'+width+'.png'})
}
await p.getByText('朗读最新回复').click()
assert.equal(await p.evaluate(()=>spoken),'今天想聊点什么？')
await p.getByText('停止',{exact:true}).click()
assert.ok(await p.evaluate(()=>cancelled))
await p.getByText('语音输入').click()
await p.evaluate(()=>rec.onerror({error:'not-allowed'}))
await p.getByText(/麦克风权限被拒绝/).waitFor()
await p.getByText('语音输入').click()
await p.evaluate(()=>rec.onerror({error:'network'}))
await p.getByText(/联网识别服务不可用/).waitFor()
await p.getByText('语音输入').click()
await p.evaluate(()=>{
 const interim=[{transcript:'草'}]
 interim.isFinal=false
 rec.onresult({results:[interim]})
})
await p.waitForFunction(()=>document.querySelector('textarea').value==='草')
await p.evaluate(()=>{rec.onresult({results:[[{transcript:'草稿'}]]})})
await p.locator('[data-action=voice-finish]').click()
await p.waitForFunction(()=>document.querySelector('textarea').value==='草稿')
assert.equal(await p.locator('textarea').inputValue(),'草稿')
assert.equal(await p.evaluate(()=>sent.length),1)
await p.getByText('语音输入').click()
await p.keyboard.press('Escape')
await p.locator('dialog').waitFor({state:'detached'})
assert.ok(await p.evaluate(()=>aborted))
await button.click()
assert.equal(await p.locator('textarea').inputValue(),'草稿')
const loop=p.locator('[data-action=voice-loop]')
const stop=p.locator('[data-action=voice-stop]')
const say=text=>p.evaluate(text=>{
  const input=rec
  input.onresult({results:[[{transcript:text}]]})
  input.onend()
  input.onend()
},text)
await loop.click()
assert.equal(await stop.count(),0,'never auto-send existing draft')
await p.locator('textarea').fill('')
const setup=p.locator('[data-action=voice-setup]')
const panel=p.locator('.dp-voice')
const clickSetup=text=>panel.getByText(text,{exact:true}).click()
await setup.click()
await panel.getByText('角色推荐 · 小雅').waitFor()
await panel.getByText('下载并选用 · 32 MB').waitFor()
assert.equal(downloads,0)
if(process.argv.includes('--shots'))await p.screenshot({path:'.preview/voice-360.png'})
await clickSetup('下载并选用 · 32 MB')
await panel.getByText('已选小雅').waitFor()
await clickSetup('试听')
await panel.getByText('停止',{exact:true}).waitFor()
await p.waitForFunction(()=>document.querySelector('.dp-voice')?.textContent.includes('试听'))
assert.equal(renders,1)
await clickSetup('保存')
await panel.waitFor({state:'detached'})
assert.equal(await p.evaluate(()=>store.get().settings.voices.deepseek.model),'xiao-ya-int8')
await setup.click()
await clickSetup('管理共享模型')
const removeVoice=panel.getByText('清理 · 37 MB')
await removeVoice.waitFor()
assert.ok(await removeVoice.isDisabled())
await clickSetup('系统音色')
assert.ok(await removeVoice.isDisabled(),'unsaved changes do not release the reference')
await clickSetup('保存')
await panel.waitFor({state:'detached'})
await setup.click()
await clickSetup('管理共享模型')
await removeVoice.waitFor()
// A second window saved a binding after this dialog opened.
await p.evaluate(()=>{
 const settings=JSON.parse(localStorage.getItem('dsh-desk-pet.settings'))
 settings.voices.retired={language:'zh-CN',model:'xiao-ya-int8'}
 localStorage.setItem('dsh-desk-pet.settings',JSON.stringify(settings))
})
await clickSetup('清理 · 37 MB')
await panel.getByRole('alert').waitFor()
assert.ok(installed,'stale dialog must not remove a newly referenced model')
await panel.getByText('解除已卸载伙伴的音色引用 · retired').waitFor()
assert.ok(await removeVoice.isDisabled())
await clickSetup('解除已卸载伙伴的音色引用 · retired')
await clickSetup('清理 · 37 MB')
await panel.getByText('下载并选用 · 32 MB').waitFor()
assert.equal(await p.evaluate(()=>store.get().settings.voices.deepseek.model),undefined)
assert.equal(downloads,1)
assert.equal(await panel.locator('[data-field=voice] option').count(),2)
await clickSetup('云端音色')
await p.evaluate(()=>{window.confirm=()=>false;window.spoken=''})
await clickSetup('试听')
assert.equal(await p.evaluate(()=>spoken),'')
await p.evaluate(()=>{window.confirm=()=>true})
await clickSetup('试听')
assert.equal(await p.evaluate(()=>utter.voice.voiceURI),'remote')
await clickSetup('停止')
await panel.locator('[data-field=language]').selectOption('ja-JP')
assert.ok(await panel.getByText('保存').isDisabled())
await clickSetup('系统音色')
await clickSetup('如何安装新音色？')
assert.match(await panel.locator('textarea').inputValue(),/ja-JP/)
await clickSetup('试听')
assert.deepEqual(await p.evaluate(()=>[utter.lang,utter.text]),['ja-JP','こんにちは。'])
await p.evaluate(()=>utter.onend())
assert.equal(await p.evaluate(()=>utter.text),'お会いできてうれしいです。')
await clickSetup('保存')
await p.getByText('语音输入').click()
assert.equal(await p.evaluate(()=>rec.lang),'ja-JP')
await stop.click()
await setup.click()
assert.equal(await panel.locator('[data-field=language]').inputValue(),'ja-JP')
await panel.locator('[data-field=language]').selectOption('')
await panel.locator('[data-field=voice]').selectOption('test')
await panel.locator('input[type=range]').first().press('ArrowRight')
await panel.locator('input[type=range]').last().press('ArrowLeft')
await clickSetup('保存')
await panel.waitFor({state:'detached'})
assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('dsh-desk-pet.settings')).voices.deepseek.volume),0.9)
await loop.click()
await say('第一句')
await p.waitForFunction(()=>sent.length===2)
await p.evaluate(()=>append(
 {type:'user/message',data:{content:[{type:'text',text:'第一句'}]}},
 {type:'assistant/live-chunk',data:{chunk:{type:'reasoning-delta',text:'内部内容。'}}},
 {type:'assistant/live-chunk',data:{chunk:{type:'text-delta',text:'第一条回复。还有'}}}))
await p.waitForFunction(()=>spoken==='第一条回复。')
await p.evaluate(()=>{
 window.firstUtter=utter
 append({type:'assistant/message',data:{content:[{type:'text',text:'第一条回复。还有下半句'}]}},
   {type:'turn/end',data:{reason:{kind:'completed'}}})
 firstUtter.onend()
})
await p.waitForFunction(()=>spoken==='还有下半句')
assert.equal(await p.evaluate(()=>utter.rate),1.1)
assert.equal(await p.evaluate(()=>utter.volume),0.9)
await p.evaluate(()=>{window.old=rec;utter.onend({})})
await p.waitForFunction(()=>rec!==old)
await p.evaluate(()=>{window.fast=true})
await say('第二句')
await p.waitForFunction(()=>spoken==='快速回复')
await p.evaluate(()=>{window.old=rec;window.stale=utter})
await p.locator('[data-action=voice-interrupt]').click()
await p.waitForFunction(()=>rec!==old)
await p.evaluate(()=>{stale.onend({});window.dispatchEvent(new Event('blur'))})
await loop.waitFor()
await say('过期的识别')
assert.equal(await p.evaluate(()=>sent.length),3)
await loop.click()
await p.evaluate(()=>{rec.onerror({error:'no-speech'})})
await loop.waitFor()
await p.evaluate(()=>{window.reject=true;window.fast=false})
await loop.click()
await say('保留失败草稿')
await loop.waitFor()
assert.equal(await p.locator('textarea').inputValue(),'保留失败草稿')
assert.equal(await p.evaluate(()=>sent.length),4)
await p.locator('textarea').fill('')
await loop.click()
await stop.click()
await say('停止后迟到的结果')
assert.equal(await p.evaluate(()=>sent.length),4)
await loop.click()
await p.evaluate(()=>store.put({sessionId:'work'}))
await p.locator('dialog').waitFor({state:'detached'})
assert.equal(await button.count(),0)
assert.deepEqual(errors,[])
console.log('Voice turn-taking, interruption, late results, failed delivery and silence passed')
console.log('Companion-only entry, transcript, prompt target, resize and exit passed')
}
}finally{await browser?.close();await fixture?.close()}
