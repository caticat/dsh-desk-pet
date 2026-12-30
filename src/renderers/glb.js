import {WebGLRenderer,Scene,OrthographicCamera,AnimationMixer,Box3,Vector3,
  HemisphereLight,DirectionalLight,LoadingManager,SRGBColorSpace} from 'three'
import {whaleStyle} from './whale.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

export async function create(canvas,rig,files){
  const manager=new LoadingManager()
  manager.setURLModifier(url=>{
    if(!url.startsWith('blob:'))throw Error('Only embedded assets are allowed')
    return url
  })
  const gltf=await new GLTFLoader(manager).parseAsync(files.get(rig.entry),'')
  const model=gltf.scene
  const scene=new Scene()
  scene.add(model,new HemisphereLight(0xfffaff,0xe0d7ff,1.9))
  const sun=new DirectionalLight(0xfff7ed,2.1)
  sun.position.set(-3,5,5)
  scene.add(sun)
  // The bind pose establishes a fixed frame once. Never refit an animated mesh.
  const box=new Box3().setFromObject(model,true)
  const center=box.getCenter(new Vector3()),size=box.getSize(new Vector3())
  const span=Math.max(size.x,size.y)*1.13/rig.scale
  if(!Number.isFinite(span)||span<=0)throw Error('Empty model')
  const camera=new OrthographicCamera(-span/2,span/2,span/2,-span/2,0.001*span,12*span+size.z)
  camera.position.set(center.x,box.min.y+span*(0.445+rig.offset),box.max.z+3*span)
  const whale=model.getObjectByName('Companion')?.userData.dshStyle==='whale-v1'
  const draw=whale?whaleStyle(model,camera,rig):render=>render()
  const render=()=>renderer.render(scene,camera)
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.outputColorSpace=SRGBColorSpace
  renderer.setClearColor(0,0)
  const mixer=new AnimationMixer(model)
  const actions=new Map(gltf.animations.map(clip=>[clip.name,mixer.clipAction(clip)]))
  // Preserve the exact visible mixture when a gesture interrupts a transition.
  let active,elapsed=0,duration=.2
  const weights=new Map()
  return {
    view(yaw){model.rotation.y=yaw},
    frame(clip,dt,input){
      const next=actions.get(clip)
      if(!next)throw Error('Missing animation')
      const changed=next!==active
      if(!changed && input?.restart)next.time=0
      if(changed){
        if(whale){
          const carrying=name=>name==='Read'||name==='Sleep'
          duration=carrying(clip)||carrying(active?.getClip().name) ? .68 : .42
        }
        elapsed=active?0:duration
        for(const a of actions.values())weights.set(a,a.isRunning()?a.getEffectiveWeight():0)
        if(!next.isRunning()){
          next.reset()
          if(whale && active)next.syncWith(active)
          next.play()
        }
        active=next
      }
      // An idle frame can be 67 ms old. Don't charge that time to a new gesture.
      elapsed=Math.min(duration,elapsed+(changed?0:dt))
      const t=elapsed/duration,blend=t*t*(3-2*t)
      for(const [action,start] of weights){
        action.setEffectiveWeight(start*(1-blend)+(action===active?blend:0))
        if(t===1 && action!==active && action.isRunning())action.stop()
      }
      mixer.update(dt)
      draw(render,input)
      return t<1
    },
    dispose(){
      mixer.stopAllAction()
      mixer.uncacheRoot(model)
      const textures=new Set()
      model.traverse(o=>{
        o.geometry?.dispose()
        o.skeleton?.dispose()
        for(const material of [o.material].flat().filter(Boolean)){
          for(const value of Object.values(material))if(value?.isTexture)textures.add(value)
          material.dispose()
        }
      })
      textures.forEach(t=>{t.dispose();t.image?.close?.()})
      renderer.dispose()
    }
  }
}
