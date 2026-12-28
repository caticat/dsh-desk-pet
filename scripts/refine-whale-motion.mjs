// Retain the original mesh and bind pose. Resample the looping 12 Hz Blender
// tracks, keeping discrete visibility channels and constant keys intact.
import fs from 'node:fs'
const src=fs.readFileSync(process.argv[2])
const end=20+src.readUInt32LE(12)
const doc=JSON.parse(src.toString('utf8',20,end))
const bin=[src.subarray(end+8)]
let length=bin[0].length
function add(values,size){
  const bytes=Buffer.from(Float32Array.from(values).buffer)
  const bufferView=doc.bufferViews.push({buffer:0,byteOffset:length,byteLength:bytes.length})-1
  bin.push(bytes)
  length+=bytes.length
  return doc.accessors.push({bufferView,componentType:5126,count:values.length/size,
    type:size===1?'SCALAR':'VEC'+size,...(size===1?{min:[0],max:[4]}:{})})-1
}
const time=add(Array.from({length:241},(_,i)=>i/60),1)
const cache=new Map()
for(const {name,channels,samplers} of doc.animations){
  const energy={Sleep:.33,Read:.65,Idle:.72,Think:.88,Type:1,Rush:1.34}[name]
  for(const {target,sampler} of channels){
    const joint=doc.nodes[target.node].name
    const track=samplers[sampler],a=doc.accessors[track.output]
    if(a.count!==49 || /^(Eye|Lid|Stress)/.test(joint))continue
    const key=[name,track.output,joint.replace(/^Grip/,'Arm')].join('/')
    if(!cache.has(key)){
      const size=a.type==='VEC4'?4:3
      const start=doc.bufferViews[a.bufferView].byteOffset+(a.byteOffset||0)
      const value=(i,k)=>bin[0].readFloatLE(start+4*((i+48)%48*size+k))
      const data=[]
      for(let i=0;i<=240;i++){
        const j=Math.floor(i/5),u=i%5/5
        const v=Array.from({length:size},(_,k)=>{
          const a=value(j-1,k),b=value(j,k),c=value(j+1,k),d=value(j+2,k)
          return b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*b-a-3*c+d)))
        })
        const t=i%240*Math.PI/120
        const sway=(n,delay)=>energy*Math.sin(n*t-delay)
        if(size===4){
          const side=joint.endsWith('L')?-1:1
          if(joint==='Head')v[0]+=.0035*sway(2,.25)
          if(joint==='Curl')v[1]+=.009*sway(3,.54)
          if(joint.startsWith('Hair'))v[1]+=side*.004*sway(2,.72)
          if(joint.startsWith('Tip'))v[1]+=side*.008*sway(2,1.32)
          if(joint==='Tail')v[1]+=.008*sway(3,1.6)
          const norm=Math.hypot(...v)
          data.push(...v.map(x=>x/norm))
        }else{
          if(joint==='Body')v[2]+=.004*Math.sin(t-.3)
          if(/^(Arm|Grip)/.test(joint) && /^(Type|Rush)$/.test(name)){
            const phase=(name==='Type'?4:8)*t+(joint.endsWith('R')?Math.PI:0)
            v[2]+=.004*energy*Math.sin(2*phase-.45)
          }
          data.push(...v)
        }
      }
      cache.set(key,add(data,size))
    }
    track.input=time
    track.output=cache.get(key)
  }
}
doc.buffers[0].byteLength=length
const json=Buffer.from(JSON.stringify(doc))
const padded=Buffer.alloc(Math.ceil(json.length/4)*4,32)
json.copy(padded)
const header=Buffer.from(src.subarray(0,20)),chunk=Buffer.from(src.subarray(end,end+8))
header.writeUInt32LE(length+padded.length+28,8)
header.writeUInt32LE(padded.length,12)
chunk.writeUInt32LE(length)
fs.writeFileSync(process.argv[3],Buffer.concat([header,padded,chunk,...bin]))
console.log(cache.size,'refined tracks')
