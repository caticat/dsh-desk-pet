import {chromium} from '../.preview/rig-test/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
const dir='assets/skins/deepseek-live2d/'
const browser=await chromium.launch({channel:'msedge',headless:true})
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
p.frame('Idle:0',.05)
})
await page.waitForTimeout(400)
await page.evaluate(()=>p.frame('Idle:0',.08))
for(const name of ['Idle','Type','Read','Sleep','Rush','Think']){
 const [url,poster]=await page.evaluate(async name=>{
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 sheet.width=1920;sheet.height=1152
 const play=()=>p.frame(name+':0',.1)
 play()
 await new Promise(r=>setTimeout(r,80))
 let poster
 for(let i=-6;i<60;i++){
  play()
  if(i===0)poster=c.toDataURL()
  if(i>=0)ctx.drawImage(c,i%10*192,Math.floor(i/10)*192,192,192)
  if(i%5===0)await new Promise(r=>setTimeout(r,1))
 }
 return [sheet.toDataURL('image/webp',.88),poster]
 },name)
 fs.writeFileSync(dir+name+'.webp',Buffer.from(url.split(',')[1],'base64'))
 if(name==='Idle')fs.writeFileSync(dir+'preview.png',Buffer.from(poster.split(',')[1],'base64'))
 console.log(name,url.length)
}
}finally{await browser.close()}
