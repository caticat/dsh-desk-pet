import assert from 'node:assert/strict'
import {attachDeepSeekPose} from '../src/renderers/deepseek-pose.js'

const ids = ['Rest','Think','Keyboard','Hold','Rush','Read','Sleep','Blink','Tail'].map(id=>'Param'+id)
const values = new Float32Array(ids.length)
const drawables = {ids:['ThinkingHand','TypingHandL','HoldingHandR','SleepEyeL','RushEyeR']}
let rendered
const model = {
  getModel:()=>({parameters:{ids,values},drawables}),
  update(){rendered=Array.from(values)}
}
const update = model.update
const unrelated = {...model,getModel:()=>({parameters:{ids,values},drawables:{ids:[]}})}
attachDeepSeekPose(unrelated)
assert.equal(unrelated.update,update)
attachDeepSeekPose(model)

const poses = [
  [1,0,0,0,0,0,0,0],
  [0,1,0,0,0,0,0,0],
  [0,0,1,0,0,0,0,0],
  [0,0,1,0,1,0,0,0],
  [0,0,0,1,0,1,0,0],
  [0,0,0,1,0,0,1,1],
]
for (const a of poses) for (const b of poses) {
  if (a===b) continue
  for (let i=0;i<=16;i++) {
    values.set(a.map((v,j)=>v+(b[j]-v)*i/16))
    values[8]=i/8-1
    const before=values.slice()
    model.update()
    assert.deepEqual(values,before)
    const [rest,think,keyboard,hold,rush,read,sleep,blink,tail]=rendered
    assert.equal(rest+think+keyboard+hold,1)
    assert.equal(read+sleep,hold)
    assert.ok(!rush || (keyboard && !blink))
    assert.ok(!sleep || blink)
    assert.equal(tail,before[8])
    if (i===16) assert.deepEqual(rendered.slice(0,8),b)
  }
}
console.log('DeepSeek pose transitions passed')
