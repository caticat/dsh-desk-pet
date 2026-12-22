import {accessoryCSS} from '../src/client/chibi-motion.js'
// Run with node scripts/build-chibi.mjs from the plugin root (adjacent local skins repository).
import fs from 'node:fs'
import {execFileSync,spawnSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {readPng,writePng} from './png.mjs'
import {zip} from '../skin-pack.js'
import {actions} from '../actions.js'
import {skinPlan,validateArtwork} from '../skin-files.js'
const names=['grok','kimi','doubao','minimax','glm','claude','chatgpt','gemini','qwen']
const poses={
 'idle-calm':'','idle-full':'full','idle-anxious':'worried','idle-critical':'hot',
 thinking:'think','working-calm':'keys','working-stressed':'rush',waiting:'wait',
 grabbed:'lift',sleeping:'nap',reading:'book',executing:'keys',compacting:'pack',
 celebrating:'done',error:'oops',petted:'pat',rising:'up',falling:'down',landing:'land'
}
assert.deepEqual(Object.keys(poses),Object.keys(actions))
const frames={think:4,keys:4,rush:6,book:6}
const extras={grok:['ahoge'],chatgpt:['ahoge','tail'],gemini:['tail'],kimi:['earR'],glm:['earR']}
const moving=['ahoge','tail','earR']
const parts=['body','preview',...moving,'blink',...new Set(Object.values(poses).filter(Boolean))]
const cells=parts.flatMap(p=>Array.from({length:frames[p]||1},(_,i)=>[p,i]))
const base='docs/ai-concepts-v2/'
const dest='.preview/chibi/'
// Pin the published catalog used for the 2.1.1 artwork update. Fetch main
// in the sibling store repository first. Never inherit local draft metadata.
const storeBase='b9644b50bd204502a75a79b43faba0e112da145e'
function storeManifest(id){
 const raw=execFileSync('git',['-C','../dsh-desk-pet-skins','show',storeBase+':'+id+'/manifest.json'],{encoding:'utf8'})
 const m=JSON.parse(raw)
 assert.equal(m.id,id)
 assert.equal(m.version,'2.1.0')
 return m
}
fs.mkdirSync(dest,{recursive:true})
if(!fs.existsSync(base+'chibi-fit.html'))throw Error('Local model sheet required. Character art is not included in the repository.')
const source=fs.readFileSync(base+'chibi-fit.html','utf8')
const template=source.slice(0,source.indexOf("get('#base').append")).replace('<title>','<base href="'+pathToFileURL(resolve(base)).href+'/"><title>')
const html=template+fs.readFileSync('scripts/chibi-layers.js','utf8')+`
document.querySelectorAll('main,section,header,footer').forEach(n=>n.remove())
for(const [part,frame] of ${JSON.stringify(cells)})rows.forEach((row,i)=>{
 const art=document.createElement('div')
 art.className='stage'
 if(part==='body'||part==='preview')art.append(card(row,part==='body').querySelector('.art'))
 else if(['ahoge','tail','earR'].includes(part)){
  const shape=movingParts[row[0]]?.[part]
  if(shape)detail(art,shape)
 }
 else detail(art,props(i,part,frame))
 document.body.append(art)
})
</script><style>html,body{margin:0;padding:0;background:transparent;max-width:none;overflow:hidden}
body{display:grid;grid-template-columns:repeat(9,256px);--size:256px}.stage:before{display:none}</style></html>`
fs.writeFileSync(dest+'atlas.html',html)
const size=256,width=names.length*size,height=cells.length*size
const png=resolve(dest+'atlas.png')
const edge=process.env.CHIBI_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
if(!process.argv.includes('--reuse')){
fs.rmSync(png,{force:true})
const result=spawnSync(edge,['--headless=new','--no-first-run','--disable-gpu','--disable-background-networking','--force-device-scale-factor=1','--hide-scrollbars','--default-background-color=00000000','--user-data-dir='+resolve(dest+'profile'),'--window-size='+width+','+height,'--virtual-time-budget=4000','--screenshot='+png,pathToFileURL(resolve(dest+'atlas.html')).href],{windowsHide:true,encoding:'utf8'})
if(result.status!==0)throw Error(result.error||result.stderr)
for(let i=0;i<200;i++){
 if(fs.existsSync(png)&&fs.readFileSync(png).subarray(-8,-4).toString()==='IEND')break
 await new Promise(done=>setTimeout(done,100))
}
}
const atlas=readPng(png)
assert.equal(atlas.width,width)
assert.equal(atlas.height,height)
assert.equal(atlas.data[3],0)
const all=[], models=[]
for(const [index,name] of names.entries()){
 const id='ai-'+name,dir=dest+id+'/'
 fs.mkdirSync(dir,{recursive:true})
 const m=storeManifest(id)
 m.version='2.1.1'
 m.changelog='修正思考时多出的手臂，调整打字、阅读、捧杯、庆祝和等待动作。'
 m.minPluginVersion='2.11.0'
 m.overhang=.18
 m.motion.seat=95
 m.motion.strips={}
 m.preview=extras[name]?'preview.png':'body.png'
 m.poses={}
 for(const [key,part] of Object.entries(poses)){
  const row=m.poses[key]={body:'body.png'}
  for(const layer of extras[name]||[])row[layer]=layer+'.png'
  if(!['hot','nap','done','oops','pat','land'].includes(part))row.blink='blink.png'
  if(frames[part]){
   row.fxL=part+'.png'
   m.motion.strips[key]={layer:'fxL',frames:frames[part],fps:({keys:4,rush:12,book:3,think:2})[part]}
  }else if(part)row.earL=part+'.png'
 }
 for(const part of parts){
  if(moving.includes(part)&&!extras[name]?.includes(part)||part==='preview'&&!extras[name])continue
  const n=frames[part]||1, data=Buffer.alloc(size*size*n*4)
  const first=cells.findIndex(([p])=>p===part)
  for(let f=0;f<n;f++)for(let y=0;y<size;y++){
   const start=4*(((first+f)*size+y)*width+index*size)
   atlas.data.copy(data,4*(y*n+f)*size,start,start+size*4)
  }
  const pixels=data.filter((v,k)=>k%4===3&&v>128).length
  assert.ok(pixels>(part==='body'?16000:30),id+' empty '+part+' '+pixels)
  writePng(dir+part+'.png',{width:size*n,height:size,data})
 }
 models.push({id,name:m.name,poses:m.poses,motion:m.motion})
 const json=Buffer.from(JSON.stringify(m,null,2)+'\n')
 fs.writeFileSync(dir+'manifest.json',json)
 const {files,strips}=skinPlan(m)
 const entries=[['manifest.json',json]]
 for(const file of files){
  const data=fs.readFileSync(dir+file)
  validateArtwork(file,data,strips.get(file))
  entries.push([file,data])
 }
 const archive=Buffer.from(await zip(entries).arrayBuffer())
 fs.writeFileSync(dest+id+'.zip',archive)
 all.push([id+'.zip',archive])
 console.log(id,files.size,archive.length)
}
fs.writeFileSync(dest+'companions.zip',Buffer.from(await zip(all).arrayBuffer()))


fs.writeFileSync(dest+'index.html',fs.readFileSync('scripts/chibi-preview.html','utf8').replace('DATA',JSON.stringify({models,actions})).replace('</style>',accessoryCSS+'</style>'))
