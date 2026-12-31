export const languages={
  'zh-CN':['普通话','你好，很高兴见到你。'],
  'zh-TW':['國語','你好，很高興見到你。'],
  'zh-HK':['廣東話','你好，好開心識到你。'],
  'en-US':['English (US)','Hello, nice to meet you.'],
  'en-GB':['English (UK)','Hello, nice to meet you.'],
  'ja-JP':['日本語','こんにちは。お会いできてうれしいです。'],
  'ko-KR':['한국어','안녕하세요. 만나서 반가워요.'],
  'fr-FR':['Français','Bonjour, ravi de vous rencontrer.'],
  'de-DE':['Deutsch','Hallo, schön dich kennenzulernen.'],
  'es-ES':['Español','Hola, mucho gusto.']
}
export function voiceProfile(value){
  const number=(n,min,max)=>Number.isFinite(n)?Math.max(min,Math.min(max,n)):1
  return {
    language:typeof value?.language==='string' && Object.hasOwn(languages,value.language)?value.language:'',
    ...(value?.model==='xiao-ya-int8' && value.language==='zh-CN' && !value.remote?{model:value.model}:{}),
    remote:value?.remote===true,
    choice:typeof value?.choice==='string'?value.choice.slice(0,512):'',
    rate:number(value?.rate,.6,1.6),volume:number(value?.volume,.1,1)
  }
}
