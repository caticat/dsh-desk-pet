// Procedural overlay only. Existing bodies and their alignment remain untouched.
import {writePng} from './png.mjs'
import fs from 'node:fs'
for(const id of ['deepseek','whale','whale-hoodie']){
  const root=new URL('../assets/skins/'+id+'/',import.meta.url)
  const hoodie=id==='whale-hoodie'
  const size=hoodie?512:256, count=16
  const image=n=>({width:size*n,height:size,data:Buffer.alloc(4*size*size*n)})
  function oval(img,x,y,rx,ry,color) {
    for(let j=Math.floor(y-ry);j<=y+ry;j++)for(let i=Math.floor(x-rx);i<=x+rx;i++){
      const d=((i-x)/rx)**2+((j-y)/ry)**2
      if(d<=1)img.data.set(color,4*(j*img.width+i))
    }
  }
  const m=JSON.parse(fs.readFileSync(new URL('manifest.json',root)))
  const pose=m.poses['idle-full']
  if(hoodie){
    // An underlay behind the transparent center of the rice bowl on dark themes.
    const rice=image(1)
    oval(rice,229,381,71,40,[255,250,239,255])
    for(let i=0;i<120;i++){
      const x=i*73%125-62,y=i*47%42-20
      if((x/64)**2+(y/26)**2<1)oval(rice,229+x,367+y,4,2,[249,232,213,255])
    }
    pose.tail='rice.png'
    writePng(new URL(pose.tail,root),rice)
  }
  const fx=image(count)
  for(let i=0;i<count;i++){
    const t=i/count, scale=size/256
    const x=size*i+(hoodie?114:112)*scale
    const y=(hoodie?144:149)*scale
    for(let n=0;n<3;n++){
      const p=(t+n/3)%1
      const a=Math.round(220*Math.sin(Math.PI*p))
      const sx=x+(n===0?-1:1)*(62+10*n+5*Math.sin(6*p))*scale
      const sy=y+(16-46*p)*scale
      oval(fx,sx,sy,2*scale,7*scale,[255,182,70,a])
      oval(fx,sx,sy,6*scale,2*scale,[255,204,100,a])
    }
    if(t<.62){
      const p=t/.62
      const cx=x+Math.sin(3.14*p)*8*scale,cy=y+(32-33*p)*scale
      for(const [dx,dy] of [[-3,0],[2,2],[1,-2]]){
        const a=Math.round(255*Math.min(1,Math.sin(p*Math.PI)*3))
        oval(fx,cx+dx*scale,cy+dy*scale,3.8*scale,2.7*scale,[227,181,143,a])
        oval(fx,cx+dx*scale,cy+dy*scale,3*scale,2*scale,[255,252,239,a])
      }
    }
  }
  pose.fxL='snack-strip.png'
  m.motion.strips['idle-full']={layer:'fxL',frames:count,fps:9}
  writePng(new URL(pose.fxL,root),fx)
  fs.writeFileSync(new URL('manifest.json',root),JSON.stringify(m,null,2)+'\n')
}
