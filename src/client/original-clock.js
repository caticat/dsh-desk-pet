// Sample the original artwork's infinite CSS loops together. Leave gestures,
// imported strips and previews on their own clocks.
export function sampleOriginal(box,pose,quality,quiet){
  if(!box?.getAnimations || quality==='high')return
  const loops=box.getAnimations({subtree:true}).filter(a=>
    a.animationName?.startsWith('dsh-') && a.effect?.getTiming().iterations===Infinity)
  if(!loops.length)return
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  if(reduced?.matches)return
  const offsets=loops.map(a=>a.currentTime||0)
  const targets=new Set(loops.map(a=>a.effect.target))
  for(const node of targets)node.setAttribute('data-sampled','')
  const start=performance.now()
  let timer,deadline=start
  function tick(){
    const now=performance.now()
    const fps=pose==='idle-calm' ? (quality==='eco'?8:12) : (quality==='eco'?12:20)
    const delay=1000/(quiet()?Math.min(8,fps):fps)
    if(!box.isConnected)return
    if(!document.hidden){
      for(let i=0;i<loops.length;i++)loops[i].currentTime=offsets[i]+now-start
    }
    deadline=Math.max(deadline+delay,now+delay/2)
    timer=setTimeout(tick,deadline-now)
  }
  reduced?.addEventListener?.('change',stop)
  tick()
  return stop
  function stop(){
    reduced?.removeEventListener?.('change',stop)
    clearTimeout(timer)
    for(const node of targets)node.removeAttribute('data-sampled')
  }
}
