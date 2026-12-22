// Shared seated portrait, with a different foreground for each activity.
// The seam follows the collar and stays below the chin. Coordinates are
// in the original 512 square, at x = 128, 192, 256, 320, 384.
import {readPng, writePng} from './png.mjs'
import {standingRoles} from '../actions.js'

const seams = {
  deepseek:[[354,322,321,319,350],[365,332,324,322,360]],
  grok:    [[340,302,312,300,340],[346,326,314,315,355]],
  kimi:    [[348,302,304,299,340],[335,312,309,314,352]],
  doubao:  [[354,330,333,330,354],[380,358,354,350,380]],
  minimax: [[344,321,315,300,295],[344,327,325,324,318]],
  glm:     [[339,296,298,293,340],[352,316,315,319,358]],
  claude:  [[329,288,295,284,327],[320,301,298,298,346]],
  chatgpt: [[372,304,308,305,367],[390,357,336,338,392]],
  gemini:  [[362,328,330,320,355],[353,329,327,321,368]],
  qwen:    [[350,305,315,304,355],[359,329,327,329,370]],
}

const unit = value => Math.max(0,Math.min(1,value))
function compose(base,part,line,role,desk) {
  const data=Buffer.from(base.data)
  for(let x=0;x<512;x++){
    const col=Math.max(0,Math.min(4,(x-128)/64))
    const j=Math.min(3,Math.floor(col))
    const edge=line[j]+(col-j)*(line[j+1]-line[j])
    const side=Math.abs(x-256)
    const blend=4+Math.max(0,side-92)*.14
    for(let y=Math.floor(edge-blend);y<512;y++){
      const i=(y*512+x)*4
      let mix=unit(.5+(y-edge)/(2*blend))
      // End the book layer just below the cover, before the resting feet.
      if(!desk && role!=='doubao')mix*=unit((439-y)/12)
      if(desk && role==='minimax' && x>328 && x<367 && y<328)mix=0
      if(desk && role==='gemini'){
        const keyboard=x<224 ? 434+(x-128)*.2 : 454-(x-224)*.52
        mix*=unit((Math.max(425,keyboard)+6-y)/8)
      }
      // Leave the original hair and tail behind the prop. Expand towards
      // the hem on the laptop side so the screen is never cut off.
      if(role!=='doubao' && role!=='minimax'){
        const laptop=desk && x<256
        const width=laptop ? 210 : desk ? 118 : 103
        const hem=desk ? unit((y-372)/46) : 0
        mix*=Math.max(hem,unit((width+32-side)/32))
        if(desk && role==='deepseek' && x>353)mix*=unit((400-x)/47)
        if(laptop && y<424 && part.data[i+3]<255)mix*=part.data[i+3]/255
      }
      const a=data[i+3]*(1-mix), b=part.data[i+3]*mix
      if(a+b)for(let c=0;c<3;c++)data[i+c]=Math.round((data[i+c]*a+part.data[i+c]*b)/(a+b))
      data[i+3]=Math.round(a+b)
    }
  }
  return {...base,data}
}

for(const id of Object.keys(standingRoles)){
  const role=id.slice(3)
  const dir=new URL('../../dsh-desk-pet-skins/drafts/'+id+'/',import.meta.url)
  const rest=readPng(new URL('rest.png',dir))
  for(const [index,file] of ['book.png','work.png'].entries()){
    const part=readPng(new URL('companion-parts/'+role+'/'+file,import.meta.url))
    writePng(new URL(file,dir),compose(rest,part,seams[role][index],role,index===1))
  }
}
