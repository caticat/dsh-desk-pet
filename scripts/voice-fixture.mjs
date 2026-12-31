// Exercise the real local host route with a synthetic microphone in Edge.
// Only downloaded QA archives in .preview/tts are read. No physical audio devices.
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {Readable} from 'node:stream'
import assert from 'node:assert/strict'

export async function setupAudio(){
  await fs.mkdir('.preview/tts',{recursive:true})
  const tmp=await fs.mkdtemp(path.resolve('.preview/tts/browser-'))
  const user=process.env.USERPROFILE
  process.env.USERPROFILE=tmp
  assert.equal(os.homedir(),tmp)
  const {voiceRequest}=await import('../voice-library.js')
  process.env.USERPROFILE=user
  const original=global.fetch
  global.fetch=async url=>new Response(await fs.readFile(path.resolve('.preview/tts',path.basename(url))))
  async function request(body,type='application/json'){
    const req=Object.assign(Readable.from([body]),{headers:{'x-dsh-desk-pet':'voice',origin:'http://localhost',host:'localhost',
      'sec-fetch-site':'same-origin','content-type':type},socket:{remoteAddress:'127.0.0.1'}})
    return voiceRequest(req,{writeHead(){},end:body=>({contentType:'audio/wav',body})},(status,json)=>({status,json}))
  }
  const tts=op=>request(Buffer.from(JSON.stringify({model:'xiao-ya-int8',op,text:'你好，很高兴见到你。',rate:1})))
  assert.equal((await tts('install')).json.installed,true)
  const {body}=await tts('render')
  return {
    async mock(p){
      await p.evaluate(async base64=>{
        const ctx=new AudioContext()
        const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
        const sound=await ctx.decodeAudioData(bytes.buffer)
        window.tracks=[]
        navigator.mediaDevices.getUserMedia=async opts=>{
          if(!opts.audio)throw Error()
          const dest=ctx.createMediaStreamDestination()
          const src=ctx.createBufferSource()
          src.buffer=sound
          src.connect(dest)
          src.start(ctx.currentTime+.35)
          tracks.push(dest.stream.getAudioTracks()[0])
          return dest.stream
        }
        navigator.mediaDevices.enumerateDevices=async()=>[{kind:'audioinput',deviceId:'fake',label:'Synthetic'}]
      },body.toString('base64'))
    },
    async route(r){return r.fulfill(await request(r.request().postDataBuffer(),r.request().headers()['content-type']))},
    async close(){
      global.fetch=original
      if(tmp.startsWith(path.resolve('.preview/tts/browser-')))await fs.rm(tmp,{recursive:true,force:true})
    }
  }
}

export async function testAudio(p,fixture){
  await fixture.mock(p)
  p.setDefaultTimeout(25000)
  const panel=p.locator('.dp-voice')
  const open=async()=>{
    await p.locator('[data-action=voice-setup]').click()
    await panel.locator('[data-action=input-settings]').click()
  }
  await open()
  await panel.getByText('本地中文',{exact:true}).click()
  await panel.getByText('下载识别模型 · 39 MB').click()
  await panel.locator('[data-input=device]').selectOption('fake')
  await panel.locator('[data-input=hold]').check()
  await panel.locator('[data-input=barge]').check()
  await panel.screenshot({path:'.preview/input-settings.png'})
  await panel.locator('[data-action=test-input]').click()
  await panel.getByText(/你好|见到你/).waitFor()
  assert.equal(await p.evaluate(()=>sent.length),0)
  await panel.getByText('用伙伴声音朗读',{exact:true}).click()
  assert.match(await p.evaluate(()=>spoken),/你好|见到你/)
  await p.evaluate(()=>utter.onend())
  await panel.getByText('保存',{exact:true}).click()
  await panel.waitFor({state:'detached'})
  const hold=p.locator('[data-action=voice-hold]')
  await hold.hover()
  await p.mouse.down()
  await p.waitForTimeout(3100)
  assert.equal(await p.evaluate(()=>sent.length),0)
  await p.mouse.up()
  await p.waitForFunction(()=>sent.length===1)
  assert.match(await p.evaluate(()=>sent[0].items[0].text),/你好|见到你/)
  await p.locator('[data-action=voice-loop]').click()
  await p.waitForFunction(()=>sent.length===2)
  await p.evaluate(()=>reply(sent[1].items[0].text,'我在这里。'))
  await p.waitForFunction(()=>window.cancelled&&sent.length===3)
  await p.locator('[data-action=voice-stop]').click()
  assert.equal(await p.evaluate(()=>tracks.every(t=>t.readyState==='ended')),true)
  await open()
  await panel.getByText('宿主识别',{exact:true}).click()
  await panel.locator('[data-input=hold]').uncheck()
  await panel.getByText('保存',{exact:true}).click()
  await panel.waitFor({state:'detached'})
  await open()
  await panel.getByText('清理 · 42 MB').click()
  await panel.getByText('取消',{exact:true}).click()
  console.log('Synthetic microphone → local recognition → hold, loop, spoken interruption and cleanup passed')
}
