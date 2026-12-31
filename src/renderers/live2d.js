// Optional local SDK integration. No Core or SDK libraries are included in npm packs.
import {Live2DCubismModel} from 'live2d-renderer'
import {CubismShaderManager_WebGL} from 'live2d-renderer/build/framework/src/rendering/cubismshader_webgl'
import {zip} from '../../skin-pack.js'
import {attachDeepSeekPose} from './deepseek-pose.js'

// live2d-renderer 0.5.9 retains each GL context in the shared SDK shader map.
// Only evict our own context. A settings preview may still be drawing.
function releaseShaders(gl){
  const map=CubismShaderManager_WebGL.getInstance()._shaderMap
  for(const it=map.begin();it.notEqual(map.end());it.preIncrement()){
    if(it.ptr().first!==gl)continue
    const shader=it.ptr().second
    map.erase(it)
    shader.release()
    break
  }
}

let core
export async function create(canvas,rig,files){
  const expression={}
  const url=new URL('./live2dcubismcore.min.js',import.meta.url).href
  const actor=new Live2DCubismModel(canvas,{cubismCorePath:url,autoAnimate:false,autoInteraction:false,
    enablePan:false,zoomEnabled:false,tapInteraction:false,enableMotion:false,enableLipsync:false,
    randomMotion:false,checkMocConsistency:true,keepAspect:true,scale:1})
  let released=false
  function release(){
    if(released)return
    released=true
    actor.audioContext?.close().catch(()=>{})
    actor.touchController.cancelInteractions()
    actor.cameraController.removeListeners()
    const gl=canvas.getContext('webgl2')
    try{
      actor.webGLRenderer.deleteTextures()
      actor.webGLRenderer.deleteShader()
    }finally{
      // destroy() only releases the model. The inherited release() owns
      // both the model and its moc, and must never run after destroy().
      try{actor.release()}finally{releaseShaders(gl)}
    }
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
    // structuredClone of a view can retain the entire Core memory buffer.
    actor.defaultPartOpacities=actor.defaultPartOpacities.slice()
    if (rig.entry === 'DeepSeek.model3.json') {
      actor.enableBreath = false
      actor.enableEyeblink = false
      attachDeepSeekPose(actor.model,expression)
    }
    const bounds=actor.characterPosition()
    const height=canvas.height
    // Never enlarge a partially initialized or empty pose to fill the canvas.
    const fraction=bounds.characterHeight/height
    if(!Number.isFinite(fraction) || fraction<.08 || fraction>1.01 ||
      !Number.isFinite(bounds.lastNonTransparentY))throw Error('Invalid Live2D framing')
    actor.scale=Math.min(2,.82/fraction)*rig.scale
    actor.y=height*(.94+rig.offset)-height/2-(bounds.lastNonTransparentY-height/2)*actor.scale
  }catch(error){release();throw error}
  const framing={width:canvas.width,height:canvas.height,scale:actor.scale,y:actor.y}
  let current,failed=false
  return {
    frame(clip,dt,input){
      if(canvas.width!==framing.width || canvas.height!==framing.height)throw Error('Canvas resized')
      actor.scale=framing.scale
      actor.y=framing.y
      Object.assign(expression,input)
      if(failed)throw Error('Motion failed')
      if(input?.restart || current!==clip || actor.motionManager.isFinished()){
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

