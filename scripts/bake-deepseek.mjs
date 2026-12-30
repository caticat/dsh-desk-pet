import {chromium} from '../.preview/rig-test/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
const dir='assets/skins/deepseek-live2d/'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const page=await browser.newPage()
page.on('console',m=>console.log(m.text().slice(0,90)))
await page.route('**/*',r=>{
const f=new URL(r.request().url()).pathname.slice(1)
if(!f)return r.fulfill({contentType:'text/html',body:'<body style="background:#111"><canvas width="512" height="512"></canvas>'})
return r.fulfill({path:f.startsWith('runtime/')?f:dir+f,contentType:f.endsWith('.js')||f.endsWith('.mjs')?'text/javascript':'application/octet-stream'})
})
await page.goto('http://localhost/')
await page.evaluate(async()=>{
const {create}=await import('/runtime/live2d.mjs')
const rig=(await (await fetch('manifest.json')).json()).model
const files=new Map(await Promise.all(rig.files.map(async f=>[f,await(await fetch(f)).arrayBuffer()])))
window.c=document.querySelector('canvas')
window.p=await create(c,{...rig,scale:1,offset:0},files)
// Drive the exported linear curves at exact timestamps, independent of
// frame readback time, asynchronous motion loads and transition fades.
const proto=window.Live2DCubismCore.Model.prototype
const update=proto.update
proto.update=function(...args){
 if(window.sample){
   const {ids,values}=this.parameters
   for(const [id,v] of Object.entries(window.sample)){
     const i=ids.indexOf(id)
     if(i<0)throw Error('Missing parameter '+id)
     values[i]=v
   }
 }
 return update.apply(this,args)
}
p.frame('Idle:0',.05)
})
await page.waitForTimeout(400)
await page.evaluate(()=>p.frame('Idle:0',.08))
const names=Object.keys(JSON.parse(fs.readFileSync(dir+'DeepSeek.model3.json')).FileReferences.Motions)
for(const name of names){
 if(process.argv.includes('--missing') && fs.existsSync(dir+name+'.webp'))continue
 const [url,poster]=await page.evaluate(async name=>{
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')

 const {Curves,Meta}=await (await fetch('motions/'+name+'.motion3.json')).json()
 const frames=Meta.Duration*30
 sheet.width=2880;sheet.height=192*(frames/15)
 if(Meta.Fps!==60||frames%15||frames>180)throw Error('Unexpected motion timing')
 let poster
 for(let i=0;i<frames;i++){
  window.sample=Object.fromEntries(Curves.map(({Id,Segments:s})=>{
   const v=s.length===5?s[1]:s[6*i+1]
   if(!Number.isFinite(v))throw Error(Id)
   return [Id,Id==='ParamBlink'?+(v>=.5):v]
  }))
  p.frame(name+':0',1/30)
  if(i===0)poster=c.toDataURL()
  ctx.drawImage(c,i%15*192,Math.floor(i/15)*192,192,192)
  if(i%5===0)await new Promise(r=>setTimeout(r,1))
 }
 return [sheet.toDataURL('image/webp',.84),poster]
 },name)
 fs.writeFileSync(dir+name+'.webp',Buffer.from(url.split(',')[1],'base64'))
 if(name==='Idle')fs.writeFileSync(dir+'preview.png',Buffer.from(poster.split(',')[1],'base64'))
 console.log(name,url.length)
}
}finally{await browser.close()}
