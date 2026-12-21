const favorites={
  playful:['snack','clouds','bubbles','sketch'],
  focused:['book','work','code','sketch'],
  quiet:['tea','book','plants','music']
}
// Morning, daytime, sunset, night. The first choices give otherwise similar
// personalities different routines without requiring extra sprite files.
const routines=new Map([
  ['deepseek',['shells clouds','shells sketch','shells stars','stars shells']],
  ['whale',['plants tea','plants snack','tea plants','tea book']],
  ['whale-hoodie',['work code','code work','code sketch','dream book']],
  ['slime',['bubbles morning','bubbles plants','bubbles clouds','stars bubbles']],
  ['sakiko',['music book','music tea','music dream','score tea']]
])
const pastime=new Map([['working-calm','work'],['reading','book'],['idle-full','tea'],['sleeping','rest'],['executing','code']])
const topics=[
  ['music',/钢琴|音乐|弹琴|听歌|旋律|\b(piano|music|song)\b/i],
  ['book',/看书|读书|小说|阅读|\b(books?|novel|reading)\b/i],
  ['tea',/咖啡|喝茶|下午茶|\b(tea|coffee)\b/i],
  ['snack',/蛋糕|点心|甜品|烘焙|\b(cake|pastry|baking)\b/i],
  ['sketch',/绘画|画画|素描|\b(sketch|painting|drawing)\b/i],
  ['plants',/园艺|种花|浇花|花店|植物|\b(gardening|plants?|flowers?)\b/i],
  ['shells',/海洋|贝壳|海边|\b(ocean|beach|seashells?)\b/i],
  ['stars',/天文|观星|星空|\b(astronomy|stargazing)\b/i],
  ['rest',/午睡|睡觉|晚安|\b(nap|sleep)\b/i],
  ['code',/程序员|编程|代码|开发者|\b(coding|programmer|developer)\b/i],
  ['work',/工作|\bwork\b/i]
]
export function interests(text){
  return topics.filter(([,pattern])=>pattern.test(text)).map(([key])=>key)
}

export function takeMoment(previous,date=new Date(),random=Math.random,profile='playful',topic,id,role='',pastimes=[]){
  const hour=date.getHours()
  const period=hour<6?3:hour<11?0:hour<17?1:hour<20?2:3
  const late=hour<6 || hour>=22
  const recent=Array.isArray(previous)?previous:[previous]
  const fit=key=>{
    if(key==='music' && late)return 'score'
    if(key==='stars' && period<2)return 'book'
    if(period===3 && ['clouds','work','snack','plants'].includes(key))return null
    if(late && ['code','bubbles','tea'].includes(key))return null
    return key
  }
  const eligible=keys=>keys.map(fit).filter(k=>k && !recent.includes(k))
  const routine=eligible(routines.get(id)?.[period].split(' ')||[])
  const hobbies=eligible(interests(role))
  const personal=eligible(pastimes.map(p=>pastime.get(p)))
  const general=eligible([['morning','book','clouds'],['work','book','clouds','rest'],['clouds','book','dream'],['rest','stars','dream']][period])
  const style=eligible(favorites[profile]||favorites.playful)
  const hint=eligible([topic])[0]
  const related=!!hint && random()<0.7
  const pool=[...hobbies,...hobbies,...routine,...routine,...personal,...general,...style,...routine.slice().reverse()]
  const key=related?hint:pool[Math.floor(random()*pool.length)]||'dream'
  return {key,period,time:date.toTimeString().slice(0,5),related}
}
