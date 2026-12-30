import {BackSide} from 'three'

// Specific to the seated whale's 256-unit design grid and named joints.
// The adjustments only affect drawing, never the mixer's source transforms.
export function whaleStyle(model,camera,rig){
  const joint=Object.create(null),bind=Object.create(null)
  model.traverse(o=>{
    if(o.isBone){joint[o.name]=o;bind[o.name]=o.position.clone()}
  })
  const half=128*.014/rig.scale
  camera.left=-half;camera.right=half;camera.top=half;camera.bottom=-half
  camera.position.set(16*.014,(114+256*rig.offset)*.014,9)
  camera.updateProjectionMatrix()
  const apron=model.getObjectByName('Companion')?.userData.dshApron===true
  const props=['Book','Pillow','Laptop','Burst'].map(n=>joint[n])
  const control=[...props,...['ArmL','ArmR','GripL','GripR','EyeL','EyeR','StressL','StressR','LidL','LidR','Smile','Open'].map(n=>joint[n])]
  const backup=control.map(o=>[o.position.clone(),o.scale.clone(),o.quaternion.clone()])
  const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
  const solids=[]
  model.traverse(o=>{if(o.isSkinnedMesh)solids.push(o)})
  for(const o of solids){
    if(o.material.name!=='Wash'){
      const outline=o.clone(false)
      outline.material=o.material.clone()
      outline.material.side=BackSide
      outline.material.onBeforeCompile=s=>{
        s.vertexShader=s.vertexShader.replace('#include <project_vertex>', 'transformed += objectNormal * .006;\n#include <project_vertex>')
        s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=vec3(.006,.008,.024);\n#include <opaque_fragment>')
      }
      o.parent.add(outline)
    }
    o.material.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',[
        // Soft ramp on the curved locks, with a cool bounced light below.
        'vec3 base=diffuseColor.rgb;',
        'float k=dot(normal,normalize(vec3(-.51,.69,.62)));',
        'float edge=pow(1.-abs(normal.z),2.5);',
        'float blue=smoothstep(.08,.24,base.b-base.r);',
        'float warm=smoothstep(.055,.22,base.r-base.b);',
        'float lit=.50*smoothstep(-.25,.86,k)+.50*smoothstep(.06,.22,k);',
        'vec3 shade=mix(vec3(.36,.33,.43),vec3(1.11,1.09,1.04),lit);',
        'shade=mix(shade,vec3(1.,.97,.98),warm*.54);',
        'float sheen=pow(max(0.,dot(normal,normalize(vec3(-.17,.47,.86)))),16.);',
        'vec3 tint=vec3(.10,.22,.48)*edge*(.012+.048*blue);',
        'outgoingLight=base*shade*(1.+blue*.32)+tint+blue*sheen*vec3(.028,.036,.065);',
        '#include <opaque_fragment>'
      ].join('\n'))
    }
  }

  return function draw(render,{x=0,y=0,pose}={}){
    control.forEach((o,i)=>{
      backup[i][0].copy(o.position)
      backup[i][1].copy(o.scale)
      backup[i][2].copy(o.quaternion)
    })
    try{
      const hold=Math.max(joint.Book.scale.x,joint.Pillow.scale.x)
      const type=joint.Laptop.scale.x
      // Let the object settle onto the lap before a swap. Preserve its width
      // until the wrists have started to release the sides.
      const raised=smooth(.51,.97,hold)
      const carry=joint.Book.scale.x+joint.Pillow.scale.x-.002
      const reach=1-(1-carry)**2
      for(const o of props){
        const f=smooth(.51,.97,o.scale.x)
        const width=smooth(.50,.72,o.scale.x)
        if(o===joint.Book||o===joint.Pillow){
          o.scale.set(.001+.999*width,.001+.999*f,.001+.999*(.2*width+.8*f))
          o.rotation.x=-(1-f)*1.05
          o.position.z-=(1-f)*.287
          o.position.y-=(1-f)*.06
        }else{
          o.scale.set(.001+.999*width,.001+.999*f,.001+.999*f)
          o.position.z-=(1-f)*.18
        }
      }
      // Rest the hands beside the applique. Release this offset before picking up a prop.
      const rest=apron ? (1-smooth(.01,.6,type))*(1-reach)*(1-smooth(.01,.32,joint.Open.scale.x)) : 0
      for(const side of ['L','R']){
        const s=side==='L'?-1:1
        for(const n of ['Arm','Grip']){
          const bone=joint[n+side]
          const touch=(1-raised)*reach
          bone.position.x+=s*(.51*(reach-carry)+.245*rest)
          bone.position.y-=.09*touch
          bone.position.z+=.095*4*type*(1-type)
          bone.position.z+=(bind[n+side].z-.09+raised*.225-bone.position.z)*touch
        }
        // Preserve the eye width during a blink. Exchange the lid only
        // at the narrowest part of the blink, never halfway through the iris.
        const [eye,lid,stress]=['Eye','Lid','Stress'].map(n=>joint[n+side])
        const blink=eye.scale.z
        const visible=pose==='petted'?lid:blink>.56?eye:(lid.scale.z>stress.scale.z?lid:stress)
        for(const o of [eye,lid,stress]){
          o.position.copy(bind[o.name])
          if(o===visible && o===eye){o.position.x+=x*.022;o.position.y-=y*.016}
          if(o===visible && pose==='petted')o.scale.set(1,1,1)
          if(o!==visible){o.scale.setScalar(.001);o.position.y+=.27}
          else o.scale.z=o===eye?Math.max(.55,blink):.8+.2*smooth(.35,.95,o.scale.z)
        }
      }
      if(joint.Smile.scale.x>.5)joint.Open.scale.setScalar(.001)
      else joint.Smile.scale.setScalar(.001)
      render()
    }finally{
      control.forEach((o,i)=>{
        o.position.copy(backup[i][0])
        o.scale.copy(backup[i][1])
        o.quaternion.copy(backup[i][2])
      })
    }
  }
}
