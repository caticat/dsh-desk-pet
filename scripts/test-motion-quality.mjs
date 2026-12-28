import assert from 'node:assert/strict'
import fs from 'node:fs'

const read=path=>fs.readFileSync(new URL('../assets/skins/'+path,import.meta.url))
const glb=read('deepseek-3d/whale.glb')
const doc=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
const names=['Idle','Think','Read','Sleep','Rush','Type']
assert.deepEqual(doc.animations.map(a=>a.name).sort(),[...names].sort())
for(const animation of doc.animations){
  const tracks=animation.samplers.filter(s=>doc.accessors[s.input].count===241)
  assert.ok(tracks.length>=8,animation.name)
  for(const track of tracks){
    const a=doc.accessors[track.output]
    assert.equal(a.count,241)
    const stride=a.type==='VEC4'?16:12
    const offset=28+glb.readUInt32LE(12)+doc.bufferViews[a.bufferView].byteOffset
    assert.ok(glb.subarray(offset,offset+stride).equals(glb.subarray(offset+240*stride,offset+241*stride)))
  }
}
for(const name of names){
  const {Meta,Curves}=JSON.parse(read('deepseek-live2d/motions/'+name+'.motion3.json'))
  assert.equal(Meta.Fps,60)
  assert.equal(Meta.Duration,6)
  assert.equal(Curves.length,Meta.CurveCount)
  let total=0
  for(const {Segments:s} of Curves){
    assert.ok([5,1082].includes(s.length))
    assert.equal(s[1],s.at(-1))
    assert.equal(s.at(-2),6)
    for(let i=2;i<s.length;i+=3){
      assert.equal(s[i],0)
      assert.ok(s[i+1]>s[i-2] && Number.isFinite(s[i+2]))
      total++
    }
  }
  assert.equal(total,Meta.TotalSegmentCount)
  assert.equal(total+Curves.length,Meta.TotalPointCount)
  const webp=read('deepseek-live2d/'+name+'.webp')
  assert.equal(webp.toString('ascii',12,16),'VP8X')
  assert.equal(webp.readUIntLE(24,3)+1,2880)
  assert.equal(webp.readUIntLE(27,3)+1,2304)
}
console.log('Six built-in GLB and Live2D loops and 30 fps sheets passed')
