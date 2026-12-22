// Offline visual harness. Use the shipped sprite renderer and CSS, without a running host.
import fs from 'node:fs'
import {build} from 'esbuild'
import {actions,standingRoles} from '../actions.js'

const skins=Object.keys(standingRoles).map(id=>{
  const {name,poses,motion,builtin,overhang}=JSON.parse(fs.readFileSync('../dsh-desk-pet-skins/drafts/'+id+'/manifest.json'))
  for(const pose of Object.values(poses)){
    for(const key of Object.keys(pose))pose[key]='../../../dsh-desk-pet-skins/drafts/'+id+'/'+pose[key]
  }
  return {fromStore:true,id,name,poses,motion,builtin,overhang}
})
const js=await build({
  stdin:{resolveDir:process.cwd(),contents:`
    import {WhaleArt} from './src/client/artwork.js'
    import {perchOverhang} from './src/client/skins.js'
    import {CSS} from './src/client/styles.js'
    const styles=document.createElement('style')
    styles.textContent=CSS
    document.head.append(styles)
    const skins=${JSON.stringify(skins)}
    const pose=document.querySelector('select')
    const motion=document.querySelector('#motion')
    const grid=document.querySelector('main')
    const stages=new Map()
    function paint(){
      for(const skin of skins){
        let stage=stages.get(skin.id)
        if(!stage){
          const card=document.createElement('article')
          stage=document.createElement('div')
          stages.set(skin.id,stage)
          const label=document.createElement('b')
          label.textContent=skin.name.zh
          card.append(stage,label)
          grid.append(card)
        }
        delete stage.dataset.flightPreview
        delete stage.dataset.petContact
        Object.assign(stage.dataset,{pet:(${JSON.stringify(Object.fromEntries(Object.entries(actions).map(([id,a])=>[id,a.level])))}[pose.value]||'calm'),petSkinKind:'layers',petPose:pose.value,petMotion:motion.value,petAnimated:String(motion.value!=='off'),petFxEnabled:'true'})
        if(motion.value!=='off' && !matchMedia('(prefers-reduced-motion: reduce)').matches && ['rising','falling','landing'].includes(pose.value))stage.dataset.flightPreview=pose.value
        for(const k of ['tempo','sway','seat']) stage.style.setProperty('--pet-'+k,skin.motion[k]+(k==='seat'?'%':''))
        const contact=!['grabbed','rising','falling'].includes(pose.value)
        const depth=contact ? perchOverhang(skin,176,pose.value) : 0
        stage.style.top=depth+'px'
        if(contact){
          stage.dataset.petContact='true'
          stage.style.setProperty('--pet-edge',176-depth+'px')
          stage.style.setProperty('--pet-seat',176-depth+'px')
        }
        const art=WhaleArt({draft:skin,pose:pose.value,size:176,skin:skin.id})
        const prev=stage.firstElementChild
        // Match React's keyed lap and upper layers so the preview keeps the blink clock too.
        if(prev?.dataset.seated && art.dataset.seated){
          for(const part of ['lap','upper']){
            const selector='.dsh-companion-'+part+' img'
            const img=prev.querySelector(selector)
            const src=art.querySelector(selector).src
            if(img.src!==src)img.src=src
          }
          while(prev.childElementCount>2)prev.lastElementChild.remove()
          prev.append(...Array.from(art.children).slice(2))
          if(art.dataset.atDesk)prev.dataset.atDesk='true'
          else delete prev.dataset.atDesk
        }else stage.replaceChildren(art)
      }
    }
    const play=document.querySelector('button')
    const all='idle-calm thinking reading working-calm working-stressed executing compacting waiting celebrating idle-full petted idle-anxious idle-critical error sleeping grabbed rising falling landing'.split(' ')
    const tasks=['idle-calm','reading','thinking','working-calm','reading','executing','compacting']
    let tour=all
    let timer
    function stop(){
      clearTimeout(timer)
      timer=null
      play.textContent='连续预览'
    }
    function step(){
      const key=pose.value
      const duration={grabbed:1600,rising:750,falling:750,landing:950,petted:1500,sleeping:5600}
      timer=setTimeout(()=>{
        pose.value=tour[(tour.indexOf(key)+1)%tour.length]
        paint()
        step()
      },tour===tasks?950:duration[key]||3400)
    }
    play.onclick=()=>{
      if(timer)return stop()
      tour=all
      play.textContent='停止轮播'
      step()
    }
    document.querySelector('#tasks').onclick=()=>{
      stop()
      tour=tasks
      pose.value=tasks[0]
      paint()
      play.textContent='停止轮播'
      step()
    }
    pose.onchange=motion.onchange=()=>{stop();paint()}
    paint()
  `},
  write:false,bundle:true,minify:true,format:'iife',charset:'utf8'
})
fs.writeFileSync('docs/ai-concepts-v2/motion.html',`<!DOCTYPE html><html lang="zh">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>伙伴动作预览</title>
<style>
body{font:16px system-ui;background:#f3f3fa;color:#252742;margin:4vh auto;padding:16px;max-width:1140px}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-top:24px}
article{padding:14px 0;text-align:center;border-radius:18px;background:#fff}
article>div{position:relative;z-index:1;width:176px;height:176px;margin:0 auto}
b{display:block;margin:0 12px;padding-top:26px;border-top:1px solid #cccfe4}
button{background:#383f88;color:white;cursor:pointer}
select,button{font:inherit;padding:7px 12px;border:1px solid #c6cadb;border-radius:9px;margin-right:8px}
</style><h1>伙伴动作预览</h1>
<select aria-label="状态">
${Object.entries(actions).map(([id,a])=>`<option value="${id}">${a.zh}</option>`).join("")}</select>
<select id="motion" aria-label="动作"><option value="gentle">轻柔</option><option value="lively">活泼</option><option value="off">静止</option></select>
<button type="button">连续预览</button>
<button type="button" id="tasks">快速切换读写</button>
<main></main><script>
// This preview only mounts static trees. Runtime animation is handled by CSS.
function dshRequire(){return {useState:v=>[v],createElement(tag,props,...children){
  if(typeof tag==='function')return tag(props)
  const node=['svg','g','path','rect','circle','ellipse','line'].includes(tag)
    ? document.createElementNS('http://www.w3.org/2000/svg',tag):document.createElement(tag)
  for(const [key,value] of Object.entries(props||{})){
    if(value==null||typeof value==='function'||key==='key')continue
    if(key==='style')Object.assign(node.style,value)
    else node.setAttribute(key==='className'?'class':key,value)
  }
  node.append(...children.flat(Infinity).filter(Boolean))
  return node
}}}
${js.outputFiles[0].text}</script></html>`)
