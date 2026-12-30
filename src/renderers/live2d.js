// Optional local SDK integration. No Core or SDK libraries are included in npm packs.
import {Live2DCubismModel} from 'live2d-renderer'
import {zip} from '../../skin-pack.js'
import {attachDeepSeekPose} from './deepseek-pose.js'

let core
export async function create(canvas,rig,files){
  const expression={}
  const url=new URL('./live2dcubismcore.min.js',import.meta.url).href
  const actor=new Live2DCubismModel(canvas,{cubismCorePath:url,autoAnimate:false,autoInteraction:false,
    enablePan:false,zoomEnabled:false,tapInteraction:false,enableMotion:false,enableLipsync:false,
    randomMotion:false,checkMocConsistency:true,keepAspect:true,scale:1})
  function release(){
    actor.audioContext?.close().catch(()=>{})
    if(actor.model)actor.destroy()
  }
  // Load from an in-memory archive. The SDK never resolves a user-provided URL.
  const archive=zip([...files].map(([file,bytes])=>['model/'+file,new Uint8Array(bytes)]))
  try{
    core??=actor.loadCubismCore().catch(error=>{
      core=null
      document.querySelector(`script[src="${url}"]`)?.remove()
      throw error
    })
    await core
    await actor.load(await archive.arrayBuffer())
    if (rig.entry === 'DeepSeek.model3.json') {
      actor.enableBreath = false
      actor.enableEyeblink = false
      attachDeepSeekPose(actor.model,expression)
    }
    const bounds=actor.characterPosition()
    const height=canvas.height
    actor.scale=Math.min(2,height*.82/Math.max(bounds.characterHeight,1))*rig.scale
    actor.y=height*(.94+rig.offset)-height/2-(bounds.lastNonTransparentY-height/2)*actor.scale
  }catch(error){release();throw error}
  let current,failed=false
  return {
    frame(clip,dt,input){
      Object.assign(expression,input)
      if(failed)throw Error('Motion failed')
      if(current!==clip || actor.motionManager.isFinished()){
        const [group,index]=clip.split(':')
        current=clip
        actor.startMotion(group,Number(index),3).catch(()=>{failed=true})
      }
      actor.lastFrame=performance.now()-dt*1000
      actor.update()
    },
    dispose:release
  }
}

