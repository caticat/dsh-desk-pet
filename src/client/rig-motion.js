// Clip selection is independent of reactions. An explicitly authored clip always wins.
export const basePose={
  'idle-calm':'idle-calm','idle-full':'idle-calm','idle-anxious':'thinking','idle-critical':'idle-calm',
  thinking:'thinking','working-calm':'working-calm','working-stressed':'working-stressed',
  executing:'working-calm',waiting:'thinking',sleeping:'sleeping',reading:'reading',compacting:'reading',
  grabbed:'idle-calm',rising:'idle-calm',falling:'idle-calm',landing:'idle-calm',
  petted:'idle-calm',celebrating:'idle-calm',error:'idle-calm'
}
export function clipFor(clips,pose) {
  return clips[pose] || clips[basePose[pose]] || clips['idle-calm']
}
const rates={eco:[10,24,5],balanced:[15,30,10],high:[30,60,15]}
export function frameRate(quality,pose,recorded,blending){
  const index=blending?1:pose==='sleeping'?2:pose.startsWith('idle-')?0:1
  return Math.min(recorded?30:60,(rates[quality]||rates.balanced)[index])
}
export function resolution(size,quality,dpr){
  const scale=quality==='high'?4:quality==='eco'?1:2
  return Math.max(128,Math.min(512,Math.ceil(size*Math.max(scale,Math.min(2,dpr))/32)*32))
}

export function reactionFrames(pose,zone,repeat){
  const pat={tuft:'scaleY(.9) rotate(3deg)',tail:'rotate(-8deg)',hands:'translateY(-5%)',
    cheek:'rotate(7deg) scaleX(.96)',head:'scaleY(.92)'}
  const moves={
    'idle-full':['scale(1.035, .97)','scale(.99,1.02)'],
    'idle-anxious':['rotate(-3deg)','rotate(2deg)'],
    'idle-critical':['translateX(-1.4%)','translateX(1.4%)'],
    waiting:['rotate(5deg)','rotate(3deg)'],
    executing:['translateY(-2%)','translateY(0)'],
    compacting:['scaleX(.91)','scaleX(1.02)'],
    celebrating:['translateY(-9%) rotate(5deg)','translateY(-2%) rotate(-4deg)'],
    error:['rotate(-5deg) scaleY(.94)','rotate(3deg) scaleY(.96)'],
    petted:[pat[zone]||pat.head,repeat?'rotate(-6deg)':'scaleY(1.025)'],
    grabbed:['scale(.96,1.06)','rotate(-4deg)'],
    rising:['scale(.95,1.06)'],falling:['scale(.94,1.08)'],landing:['scale(1.09,.86)','scale(.98,1.03)']
  }
  return moves[pose]?.map(transform=>({transform}))
}
