// Author the short gestures as cyclic Cubism curves. Each row is 15 cells at 30 fps.
import fs from 'node:fs'
const dir='assets/skins/deepseek-live2d/'
const read=file=>JSON.parse(fs.readFileSync(dir+file))
const write=(file,data,space=2)=>fs.writeFileSync(dir+file,JSON.stringify(data,null,space)+'\n')
const manifest=read('manifest.json'),model=read(manifest.model.entry)
const template=read('motions/Idle.motion3.json')
const sin=(t,n=1)=>Math.sin(2*Math.PI*n*t)
const pulse=(t,c,w)=>Math.abs(t-c)<w?Math.cos((t-c)*Math.PI/(2*w))**2:0
const yes=(t,a,b)=>+(t>=a && t<b)
const motions={
  // pose: [group, seconds, hand/prop layer, tail, breath, eyelids, hair impulse]
  'idle-full':['Full',3,'Rest',t=>.56*sin(t,2),t=>.5+.39*sin(t),t=>yes(t,.18,.46),t=>.35*sin(t)],
  'idle-anxious':['Anxious',2,'Think',t=>.6*sin(t,4),t=>.47+.3*sin(t,3),t=>yes(t,.28,.35)+yes(t,.45,.52),t=>.5*sin(t,2)],
  'idle-critical':['Critical',2,'Keyboard',t=>.94*sin(t,6),t=>.52+.42*sin(t,4),()=>0,t=>.8*sin(t,4)],
  waiting:['Wait',3,'Think',t=>.75*sin(t)*(.55+.45*sin(t)),t=>.5+.22*sin(t,2),t=>yes(t,.72,.77),t=>.6*sin(t)],
  grabbed:['Grab',1,'Rest',t=>.95*sin(t,3),t=>.85-.66*pulse(t,.5,.38),t=>yes(t,.03,.14),t=>-.91*sin(t,2)],
  executing:['Execute',2,'Keyboard',t=>.51*sin(t,2),t=>.5+.26*sin(t),t=>yes(t,.77,.84),t=>.48*sin(t,3)],
  compacting:['Compact',2,'Read',t=>.42*sin(t,3),t=>.7-.61*pulse(t,.5,.39),t=>yes(t,.41,.63),t=>.76*sin(t)],
  celebrating:['Cheer',1.5,'Rest',t=>.96*sin(t,4),t=>.22+.75*(pulse(t,.2,.2)+pulse(t,.62,.28)),t=>yes(t,.08,.28)+yes(t,.53,.7),t=>.91*sin(t,2)],
  error:['Oops',1.5,'Think',t=>.82*sin(t,3)*(1-t),t=>.25+.65*pulse(t,.17,.17),t=>yes(t,.18,.55),t=>.9*sin(t,3)*(1-t)],
  petted:['Pat',1.5,'Rest',t=>.86*sin(t,2),t=>.48-.39*sin(t),t=>+(t<.52||t>.9),t=>.6*sin(t)],
  rising:['Rise',.5,'Rest',t=>-.78+.38*pulse(t,.46,.4),t=>.45+.41*sin(t),()=>0,t=>-.72+.27*sin(t)],
  falling:['Fall',.5,'Rest',t=>.68+.28*sin(t),t=>.54-.34*sin(t),t=>yes(t,.6,.85),t=>.76+.23*sin(t,2)],
  landing:['Land',.5,'Rest',t=>-.95*sin(t,2)*(1-t),t=>.48-.46*sin(t)*(1-t),t=>yes(t,.02,.39),t=>.98*sin(t,2)*(1-t)]
}
const round=x=>Number(x.toFixed(6))
for(const [pose,[name,duration,layer,tail,breath,blink,hair]] of Object.entries(motions)){
  const motion=structuredClone(template)
  const value=(id,t)=>{
    const delayed=d=>hair((t+1-d)%1)
    switch(id){
      case 'Tail':return tail(t)
      case 'Breath':return breath(t)
      case 'Blink':return blink(t)
      case 'HairFront':return hair(t)
      case 'HairBack':return delayed(.055)*.81
      case 'HairEnd':return delayed(.1)*.94
      case 'Hold':return +(layer==='Read')
      case 'Rush':return +(name==='Critical')
      case 'HandL':case 'HandR':{
        if(layer!=='Keyboard')return 0
        const strike=(sin(t,name==='Critical'?6:4)*(id==='HandL'?1:-1)+1)*.5
        return name==='Critical' ? .94*strike:.7*strike*(1-yes(t,.56,.84))
      }
      default:return +(id===layer)
    }
  }
  let segments=0
  for(const c of motion.Curves){
    const n=duration*60
    const samples=Array.from({length:n+1},(_,i)=>round(value(c.Id.slice(5),(i%n)/n)))
    const step=samples.every(x=>x===samples[0])?n:1
    c.Segments=[0,samples[0]]
    for(let i=step;i<=n;i+=step){
      c.Segments.push(0,round(i/60),samples[i])
      segments++
    }
  }
  Object.assign(motion.Meta,{Duration:duration,TotalSegmentCount:segments,TotalPointCount:segments+motion.Curves.length})
  const file='motions/'+name+'.motion3.json'
  write(file,motion,0)
  model.FileReferences.Motions[name]=[{File:file,FadeInTime:.08,FadeOutTime:.09}]
  if(!manifest.model.files.includes(file))manifest.model.files.push(file)
  manifest.model.clips[pose]=name+':0'
}
manifest.version='0.6.0'
manifest.description={zh:'19 组独立动作，支持实时和预渲染播放。',en:'19 dedicated animations with real-time or recorded playback.'}
write(manifest.model.entry,model)
write('manifest.json',manifest)
