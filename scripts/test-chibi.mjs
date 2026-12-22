// Check built ZIPs using the Host parser and the actual sprite renderer, without installing.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {readPng} from './png.mjs'
import {parseImport} from '../skin-files.js'
import {standingRoles,normalizeMotion,poseKeys,isChibiCompanion} from '../actions.js'
globalThis.window={}
globalThis.dshRequire=()=>({
 createElement:(tag,props,...children)=>({tag,props,children:children.flat(Infinity).filter(Boolean)}),
 useState:value=>[value],
})
const {WhaleArt}=await import('../src/client/artwork.js')
const {perchOverhang}=await import('../src/client/skins.js')
const root=process.argv[2]||'.preview/chibi'
// The base drawing includes both hands on the lap. A gesture either leaves
// them alone or hides them behind the held object, including between frames.
function checkHands(id,manifest){
 for(const pose of ['thinking','waiting','working-calm','working-stressed','executing','reading','sleeping','celebrating','idle-full','compacting']){
  const layers=manifest.poses[pose]
  const {data,width,height}=readPng(root+'/'+id+'/'+(layers.fxL||layers.earL))
  const frames=manifest.motion.strips[pose]?.frames||1
  assert.equal(width,256*frames)
  assert.equal(height,256)
  for(let f=0;f<frames;f++){
   const alpha=(x,y)=>data[4*(y*width+256*f+x)+3]
   const label=id+' '+pose+' frame '+f
   if(pose==='thinking'||pose==='waiting'){
    for(let y=164;y<256;y++)for(let x=0;x<256;x++)
     if(alpha(x,y))assert.fail(label+' unexpected overlay below chin')
   }else{
    for(let y=218;y<=230;y++)for(let x=111;x<=145;x++)
     if(alpha(x,y)<250)assert.fail(label+' exposed resting hand at '+x+','+y)
   }
  }
 }
}
let count=0
for(const id of Object.keys(standingRoles).filter(id=>id!=='ai-deepseek')){
 const archive=fs.createReadStream(root+'/'+id+'.zip')
 archive.headers={'content-type':'application/zip'}
 const {manifest}=await parseImport(archive)
 assert.equal(manifest.id,id)
 checkHands(id,manifest)
 assert.equal(manifest.builtin,false)
 assert.deepEqual(Object.keys(manifest.poses).sort(),[...poseKeys].sort())
 const calm=manifest.poses['working-calm'],rush=manifest.poses['working-stressed']
 assert.notEqual(calm.fxL,rush.fxL)
 assert.ok(manifest.motion.strips['working-stressed'].fps>manifest.motion.strips['working-calm'].fps)
 for(const fromStore of [false,true]){
  const draft={...manifest,motion:normalizeMotion(manifest.motion),fromStore}
  assert.ok(isChibiCompanion(draft))
  for(const pose of poseKeys)for(const size of [64,128,192,256]){
   const art=WhaleArt({draft,skin:id,pose,size})
   assert.equal(art.props['data-chibi'],true)
   assert.ok(!art.props['data-seated'])
   const body=art.children.find(node=>node.props?.src==='body.png')
   assert.equal(body.props.width,size)
   for(const layer of ['tail','ahoge','earR']){
    const src=draft.poses['idle-calm'][layer]
    assert.equal(draft.poses[pose][layer],src)
    if(src)assert.ok(art.children.some(child=>child.props.src===src))
   }
   assert.equal(perchOverhang(draft,size,pose),({64:12,128:20,192:23,256:26})[size])
   if(pose==='working-stressed')assert.ok(!art.children.some(node=>typeof node.tag==='function'))
   const clip=draft.motion.strips[pose]
   const strip=art.children.find(child=>child.props?.className==='dsh-desk-pet__strip')
   if(clip)assert.equal(strip.children[0].props.style.width,clip.frames*100+'%')
   else assert.ok(!strip)
   count++
  }
 }
}
console.log(count+' render checks passed')
