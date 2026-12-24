import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {rigPlan,validateRig} from '../model-files.js'
import http from 'node:http'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {zip} from '../skin-pack.js'
import {chromium} from '../.preview/rig-test/node_modules/playwright-core/index.mjs'
const home=fs.mkdtempSync(path.resolve('.preview/rig-home-'))
const orig=os.homedir
os.homedir=()=>home
const {handleDeskPetRequest}=await import('../index.js')
os.homedir=orig
const base='.preview/models/'
const art=fs.readFileSync('assets/skins/deepseek/idle-calm/body.png')
const src='.preview/cubism-samples/Samples/Resources/Mark/'
const mark=fs.readdirSync(src,{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>fs.statSync(src+f).isFile())
const packs=[
 {id:'whale-3d',name:{en:'DeepSeek 3D',zh:'DeepSeek · 3D'},renderer:'glb',model:{entry:'whale.glb',files:['whale.glb'],clips:{'idle-calm':'Idle',thinking:'Think','working-calm':'Type','working-stressed':'Rush',executing:'Type',reading:'Read',sleeping:'Sleep',waiting:'Think'}}},
 {id:'mark-demo',name:{en:'Mark',zh:'Mark · Live2D'},renderer:'live2d',model:{entry:'Mark.model3.json',files:mark,clips:{'idle-calm':'Idle:0',thinking:'Idle:1','working-calm':'Idle:2','working-stressed':'Idle:3',reading:'Idle:4',sleeping:'Idle:5'}}}
]
async function makePackage(m){
 Object.assign(m,{version:m.renderer==='glb'?'0.4.0':'0.1.0',preview:'preview.png',overhang:.137})
 const entries=[['manifest.json',Buffer.from(JSON.stringify(m))],['preview.png',fs.existsSync(base+m.id+'.png')?fs.readFileSync(base+m.id+'.png'):art],...m.model.files.map(f=>[f,fs.readFileSync((m.renderer==='glb'?base+m.id+'/':src)+f)])]
 fs.writeFileSync(base+m.id+'.zip',Buffer.from(await zip(entries).arrayBuffer()))
}
for(const m of packs)await makePackage(m)
const invalid={...packs[0],model:{...packs[0].model,files:['../outside.glb']}}
assert.throws(()=>rigPlan(invalid))
assert.throws(()=>validateRig(packs[0],f=>f==='preview.png'?art:Buffer.alloc(40)))
assert.throws(()=>validateRig(packs[1],f=>f==='preview.png'?art:f===packs[1].model.entry?Buffer.from(JSON.stringify({Version:3,FileReferences:{Moc:'https://example.org/external.moc3',Textures:['a.png']}})):null))
const code=(await build({entryPoints:['src/client/rig-art.js'],format:'esm',bundle:true,write:false})).outputFiles[0].text
const server=http.createServer(async(req,res)=>{
 if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return}
 if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<style>body{margin:0}canvas{display:block}</style><script>window.dshRequire=()=>({})</script><canvas width="512" height="512"></canvas>');return}
 if(req.url==='/loader.js'){res.setHeader('Content-Type','text/javascript');res.end(code);return}
 await handleDeskPetRequest(req,res)
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const root='http://127.0.0.1:'+server.address().port
let browser
try{
 browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl','--no-first-run']})
 const page=await browser.newPage({viewport:{width:512,height:512}})
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))})
 page.on('pageerror',e=>console.log(e.message.slice(0,170)))
 for(const m of packs){
 const res=await fetch(root+'/dsh-desk-pet/skins/import',{method:'POST',headers:{'content-type':'application/zip'},body:fs.readFileSync(base+m.id+'.zip')})
 if(!res.ok)throw Error(await res.text())
 const list=await (await fetch(root+'/dsh-desk-pet/skins')).json()
 const s=list.skins.find(s=>s.id===m.id)
 assert(s&&!s.needsRepair&&s.model)
 await page.goto(root)
 await page.evaluate(async s=>{
  const {mountRig}=await import('/loader.js')
  window.state={current:{pose:'idle-calm',animated:true}}
  window.owner=mountRig(document.querySelector('canvas'),{...s,rig:{...s.model,type:s.renderer}},state,'/dsh-desk-pet')
 },s)
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.state!=='loading',null,{timeout:15000})
 const state=await page.locator('canvas').getAttribute('data-state')
 console.log(m.id,state)
 if(state!=='ready')throw Error(m.id+' failed')
 const keys=['idle-calm','thinking','working-calm','working-stressed','reading','sleeping']
 const shots=new Set()
 for(const pose of keys){
  await page.evaluate(p=>state.current.pose=p,pose)
  await page.waitForTimeout(1250)
  const image=await page.screenshot({omitBackground:true})
  assert.equal(await page.locator('canvas').getAttribute('data-state'),'ready')
  shots.add(image.toString('base64'))
  fs.writeFileSync(base+m.id+(pose==='idle-calm'?'':'-'+pose)+'.png',image)
 }
 assert.equal(shots.size,6)
 await makePackage(m)
 await page.evaluate(()=>{state.current.animated=false;owner.schedule()})
 assert.equal(await page.locator('canvas').evaluate(el=>el.style.opacity),'0')
 await page.evaluate(()=>owner.dispose())
 const bad=await fetch(root+'/dsh-desk-pet/model/'+m.id+'/manifest.json')
 assert.equal(bad.status,404)
 }
}finally{await browser?.close();server.close()}
