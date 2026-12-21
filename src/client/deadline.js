// Bound each host operation, including response reads, so one stalled request
// can't hold the shared chat lock indefinitely. Never replay a mutation.
export function bounded(promise,abort){
  if(!window.setTimeout)return promise
  let timer
  const timeout=new Promise((_,reject)=>{
    timer=window.setTimeout(()=>{
      reject(Error('chat.timeout'))
      abort?.()
    },15000)
  })
  return Promise.race([promise,timeout]).finally(()=>window.clearTimeout(timer))
}

export async function hostRequest(url,options){
  const controller=window.AbortController && new window.AbortController()
  const abort=()=>controller?.abort()
  const response=await bounded(window.fetch(url,{...options,signal:controller?.signal}),abort)
  return {ok:response.ok,status:response.status,headers:response.headers,json:()=>bounded(response.json(),abort)}
}
