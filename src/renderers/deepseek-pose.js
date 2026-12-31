// Choose one discrete pose after Cubism blends motions. Keep continuous axes intact.
export function attachDeepSeekPose(model,expression={}) {
  const core = model.getModel()
  const { ids, values } = core.parameters
  const names = ['Rest','Think','Keyboard','Hold','Rush','Read','Sleep','Blink']
  const indices = names.map(name => ids.indexOf('Param' + name))
  if (indices.includes(-1) || !['ThinkingHand','TypingHandL','HoldingHandR','SleepEyeL','RushEyeR']
    .every(id => core.drawables.ids.includes(id))) return

  const original = model.update
  const raw = new Float32Array(indices.length)
  const eyes=['EyeL','EyeR'].map(id=>core.drawables.ids.indexOf(id)).filter(i=>i>=0)
  const tail=ids.indexOf('ParamTail')
  const face=core.drawables.ids.indexOf('Face')
  const head=core.drawables.ids.map((name,index)=>({name,index})).filter(({name})=>
    /^(Curl|Fringe|MouthIdle|MouthType|MouthThink|MouthRush|Brow[LR]|(Sleep|Rush)?Eye[LR]|Cheeks|Face|Fins|Bonnet|BackHair)$/.test(name))
  const saved=new Map()
  const hair=ids.indexOf('ParamHairFront')
  let previous = 0, shifted=false
  model.update = function (...args) {
    for (let i = 0; i < indices.length; ++i) raw[i] = values[indices[i]]
    let winner = previous
    for (let i = 0; i < 4; ++i) {
      if (raw[i] > raw[winner] + 0.015) winner = i
    }
    previous = winner
    const rush = winner === 2 && raw[4] >= 0.5
    const sleep = winner === 3 && raw[6] > raw[5]
    for (let i = 0; i < 4; ++i) values[indices[i]] = +(i === winner)
    values[indices[4]] = +rush
    values[indices[5]] = +(winner === 3 && !sleep)
    values[indices[6]] = +sleep
    values[indices[7]] = +(sleep || (!rush && raw[7] >= 0.5))
    const {pose,x=0,y=0,zone}=expression
    const oldHair=values[hair]
    if(hair>=0)values[hair]=Math.max(-1,Math.min(1,oldHair+x*.13+
      (pose==='petted' && zone==='tuft'?Math.sin(performance.now()*.025)*.45:0)))
    const wag=tail>=0 && pose==='petted' && zone==='tail'
    const oldTail=values[tail]
    if(wag)values[tail]=Math.sin(performance.now()*.016)
    // Both eyes are single meshes. Translate each only a fraction of its width.
    try {
      // Some Core builds keep unchanged meshes across updates. Undo the previous offset first.
      if(shifted){
        for(const [index,points] of saved)core.drawables.vertexPositions[index].set(points)
        shifted=false
      }
      const result=original.apply(this, args)
      const follow=expression.stage && face>=0 && winner===0
      const opening=follow ? Math.max(0,Math.min(1,expression.opening||0)) : 0
      if(sleep || rush || (!follow && raw[7]>=.5) || (!opening && Math.abs(x)<.001 && Math.abs(y)<.001))return result
      shifted=true
      // Rotate all face layers around a common neck pivot. Never accumulate offsets.
      let cx=0,cy=0
      if(follow){
        const vertices=core.drawables.vertexPositions[face]
        let left=Infinity,right=-Infinity
        cy=Infinity
        for(let i=0;i<vertices.length;i+=2){
          left=Math.min(left,vertices[i]);right=Math.max(right,vertices[i])
          cy=Math.min(cy,vertices[i+1])
        }
        cx=(left+right)/2
      }
      const angle=follow?-x*.043:0,cos=Math.cos(angle),sin=Math.sin(angle)
      for(const {index,name} of head){
        const eye=eyes.includes(index) && raw[7]<.5
        if(!follow && !eye)continue
        const points=core.drawables.vertexPositions[index]
        if(!points)continue
        if(!saved.has(index))saved.set(index,new Float32Array(points.length))
        saved.get(index).set(points)
        let left=Infinity,right=-Infinity,top=-Infinity
        for(let i=0;i<points.length;i+=2){
          left=Math.min(left,points[i]);right=Math.max(right,points[i]);top=Math.max(top,points[i+1])
        }
        const shift=eye?(right-left)*.045:0
        for(let i=0;i<points.length;i+=2){
          const u=points[i]+x*shift-cx
          let v=points[i+1]-y*shift*.7-cy
          if(name==='MouthIdle')v+=(points[i+1]-top)*opening*.42
          points[i]=cx+cos*u-sin*v
          points[i+1]=cy+sin*u+cos*v*(follow?1-y*.012:1)
        }
      }
      return result
    } finally {
      if(wag)values[tail]=oldTail
      if(hair>=0)values[hair]=oldHair
      for (let i = 0; i < indices.length; ++i) values[indices[i]] = raw[i]
    }
  }
}
