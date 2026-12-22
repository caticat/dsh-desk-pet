// Draw independent transparent eyelid layers in the standing sprites' 512px space.
import { writePng } from './png.mjs'

// Face angle, lash colour, left and right eyelids [centre x/y, radii].
const eyes = {
  deepseek: [-15, '311d42', [211,232,20,18], [276,216,21,18]],
  grok:     [-19, '441628', [249,218,17,13], [300,199,18,14]],
  kimi:     [-16, '422343', [217,225,18,14], [280,208,20,17]],
  doubao:   [0, '371b16', [181,246,39,33], [341,246,41,33]],
  minimax:  [-16, '48151b', [232,212,19,16], [295,195,18,16]],
  glm:      [-15, '351f36', [215,218,18,14], [273,205,18,14]],
  claude:   [-17, '481c16', [212,167,20,15], [280,145,21,17]],
  chatgpt:  [-19, '482646', [235,236,18,12], [292,217,17,13]],
  gemini:   [-21, '341632', [207,249,19,15], [274,225,21,18]],
  qwen:     [-14, '291c3d', [222,225,19,15], [286,210,19,16]],
}

// Idle, reading, laptop and landing share a single set of landmarks.
const restEyes = {
  deepseek: [-14,[215,266,21,18],[285,250,21,19]],
  grok:     [-13,[222,255,20,16],[286,240,20,17]],
  kimi:     [-15,[218,245,22,16],[286,226,22,17]],
  doubao:   [0,[206,258,29,27],[312,258,30,27]],
  minimax:  [-18,[232,246,22,18],[300,224,20,19]],
  glm:      [-14,[215,252,20,15],[284,235,21,17]],
  claude:   [-14,[222,233,21,16],[293,216,22,18]],
  chatgpt:  [-16,[241,257,21,15],[305,239,21,17]],
  gemini:   [-18,[222,277,23,19],[293,254,24,22]],
  qwen:     [-11,[224,265,22,17],[301,252,24,19]],
}

function drawLayer(id, expression) {
  const [angle,ink,...idle]=eyes[id]
  const [degrees,...lids]=expression==='rest-blink' ? restEyes[id] : [angle,...idle]
  const data=Buffer.alloc(512*512*4)
  const colour=Buffer.from(ink,'hex')
  const cos=Math.cos(degrees*Math.PI/180), sin=Math.sin(degrees*Math.PI/180)
  for (const [side,[cx,cy,w,h]] of lids.entries()) {
    const radius=Math.ceil(1.25*Math.max(w,h))
    for(let y=cy-radius;y<=cy+radius;y++) for(let x=cx-radius;x<=cx+radius;x++){
      const dx=x-cx,dy=y-cy
      const u=(dx*cos+dy*sin)*(side ? 1 : -1)/w
      const v=(dy*cos-dx*sin)/h
      const scarf=id==='doubao'
      const distance=scarf ? Math.hypot(u*u,v*v)**.5 : Math.hypot(u,v)
      if(distance>=1.24)continue
      const i=4*(512*y+x)
      const blush=Math.max(0,v)*Math.max(0,u+.3)
      const skin=[255,240-19*blush,233-15*blush]
      if(scarf){
        skin[1]=219-31*blush
        skin[2]=201-46*blush
      }
      const curve=.31-.42*(u+.04)**2
      const taper=Math.max(0,1-(u/.85)**2)
      const stroke=taper ? Math.sqrt(taper)*(scarf ? 4 : 2.55)-Math.abs(v-curve)*h+.5 : 0
      const lash=u>.5 && u<.88 ? (1.1-Math.abs(v-.84+u*1.1)*h) : 0
      const mix=Math.min(1,Math.max(0,stroke,lash))
      for(let k=0;k<3;k++)data[i+k]=Math.round(skin[k]*(1-mix)+colour[k]*mix)
      data[i+3]=Math.round(255*Math.min(1,(1.24-distance)*4))
    }
  }
  writePng(new URL('../../dsh-desk-pet-skins/drafts/ai-'+id+'/'+expression+'.png',import.meta.url),{width:512,height:512,data})
}

for(const id of Object.keys(eyes)){
  drawLayer(id,'blink')
  if(restEyes[id])drawLayer(id,'rest-blink')
}
