import {readPng,writePng} from './png.mjs'

// Cubism export pass for the DeepSeek atlas. Follow rays from transparency
// to the navy ink. Never cross that ink into white fabric or highlights.
const atlas=readPng(process.argv[2])
const {width:w,height:h,data}=atlas
const input=Buffer.from(data)
let changed=0
for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=4*(y*w+x)
  if(!input[i+3] || input[i]<44)continue
  for(const step of [-4,4,-4*w,4*w]){
    const outside=step===4?x:step===-4?w-1-x:step>0?y:h-1-y
    const inside=(Math.abs(step)===4?w:h)-1-outside
    let n=1
    while(n<=outside && n<=12 && input[i-n*step+3]>12 && input[i-n*step]>=42)n++
    if(n>outside || n>12 || input[i-n*step+3]>12)continue
    let ink=0
    for(let n=1;n<=Math.min(inside,13);n++){
      const j=i+n*step
      if(!input[j+3])break
      if(input[j]<43 && input[j+1]<65 && input[j+2]<135 && input[j+3]>190){ink=j;break}
    }
    if(!ink)continue
    data[i+3]=Math.round(input[i+3]*Math.max(0,(245-input[i])/(245-input[ink])))
    data.set(input.subarray(ink,ink+3),i)
    changed++
    break
  }
}
console.log({changed})
writePng(process.argv[3],atlas)
