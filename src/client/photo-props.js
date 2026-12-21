// Keep props outside the central 460px sprite, including wide custom artwork.
export function drawActivity(ctx,key,oval){
  const rect=(x,y,w,h,r,color)=>{
    ctx.beginPath()
    ctx.roundRect(x,y,w,h,r)
    ctx.fillStyle=color
    ctx.fill()
  }
  const shadow=()=>oval(68,474,53,8,'#58374138')
  ctx.save()
  if(key==='shells'){
    shadow()
    for(const [x,y,r,c] of [[48,448,34,'#fff0c8'],[89,457,25,'#ffad97']]){
      ctx.save()
      ctx.translate(x,y)
      for(let i=-3;i<=3;i++){
        ctx.rotate(i*.28)
        oval(0,-r*.24,r*.24,r*.72,i%2?c:'#ffd6bc')
        ctx.rotate(-i*.28)
      }
      rect(-r*.38,r*.24,r*.76,9,4,c)
      ctx.restore()
    }
  }else if(key==='plants'){
    shadow()
    for(const [x,y] of [[48,378],[82,348]]){
      rect(x-3,y,6,440-y,2,'#397858')
      oval(x-9,y+37,14,7,'#629e67')
      for(let i=0;i<8;i++)oval(x+Math.sin(i*Math.PI/4)*18,y+Math.cos(i*Math.PI/4)*18,10,10,'#ffc24f')
      oval(x,y,13,13,'#8b5031')
    }
    rect(30,421,72,52,12,'#c26a50')
    rect(24,416,84,16,6,'#f49969')
  }else if(key==='bubbles'){
    for(const [x,y,r] of [[65,357,38],[109,280,19],[46,234,14],[648,185,35],[603,122,12]]){
      const gleam=ctx.createLinearGradient(x-r,y-r,x+r,y+r)
      gleam.addColorStop(0,'#ffffffe0')
      gleam.addColorStop(.55,'#97faff42')
      gleam.addColorStop(1,'#ff93e5ee')
      oval(x,y,r,r,gleam)
      ctx.strokeStyle='#ffffffcc'
      ctx.lineWidth=2
      ctx.stroke()
      oval(x-r*.34,y-r*.45,r*.23,r*.14,'white')
    }
  }else if(key==='music'||key==='score'){
    shadow()
    rect(63,383,7,89,3,'#533b51')
    rect(15,354,103,77,5,'#584555')
    rect(20,359,93,65,3,'#fff4d7')
    for(let i=0;i<5;i++)rect(27,377+i*7,79,1,0,'#877265')
    for(const [x,y] of [[36,400],[57,392],[82,396],[98,386]]){
      oval(x,y,5,4,'#443951')
      rect(x+3,y-21,2,21,1,'#443951')
    }
  }else if(key==='code'||key==='work'){
    shadow()
    rect(16,392,104,74,7,'#323853')
    rect(22,398,92,62,4,'#1b2843')
    for(let i=0;i<5;i++)rect(30+(i%2)*10,407+i*10,25+i*8,4,2,i%2?'#86e3b6':'#ffc478')
    rect(10,464,116,8,4,'#d6e1ee')
  }else if(key==='tea'||key==='snack'||key==='morning'){
    shadow()
    oval(64,465,53,10,'#fff3d9')
    if(key==='snack'){
      rect(30,424,68,39,6,'#fff3cd')
      rect(30,440,68,6,2,'#ef8977')
      rect(28,417,72,11,5,'#fffaf0')
      oval(66,410,11,10,'#d95658')
    }else{
      oval(97,433,19,17,'#fff4d8')
      oval(97,433,11,10,'#c99067')
      rect(23,409,67,52,17,'#fff4d8')
      oval(56,411,33,8,'#fbebcc')
      oval(56,411,27,5,'#ab6336')
    }
  }else if(key==='sketch'||key==='book'){
    shadow()
    for(let i=0;i<3;i++){
      const x=18+i*4,y=454-i*17
      rect(x,y,91,18,5,['#567aa1','#ad6752','#55a496'][i])
      rect(x+10,y+4,81,10,2,'#fff7e1')
    }
  }
  ctx.restore()
}
