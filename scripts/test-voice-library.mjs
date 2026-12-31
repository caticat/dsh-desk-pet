import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
await fs.mkdir(".preview/tts",{recursive:true})
const tmp=await fs.mkdtemp(path.resolve('.preview/tts/test-'))
process.env.USERPROFILE=tmp
assert.equal(os.homedir(),tmp)
const {voiceRequest}=await import('../voice-library.js')
const model='xiao-ya-int8'
const headers={'x-dsh-desk-pet':'voice',origin:'http://localhost:7777',host:'localhost:7777','sec-fetch-site':'same-origin'}
async function request(op,params={},extra={}){
 const req=Object.assign(Readable.from([Buffer.from(JSON.stringify({op,model,...params}))]),{headers:{...headers,...extra},socket:{remoteAddress:'127.0.0.1'}})
 return voiceRequest(req,{writeHead(){},end:bytes=>bytes},(status,data)=>({status,...data}))
}
const online=process.argv.includes("--online")
let calls=0
if(!online)global.fetch=async url=>{
 calls++
 const bytes=await fs.readFile(path.resolve('.preview/tts',path.basename(url)))
 if(calls===1)bytes[0]=0
 return new Response(bytes)
}
assert.equal((await request('install',{}, {origin:'https://example.com'})).status,403)
const appHeaders={'x-dsh-desk-pet':'voice-app',origin:undefined,'sec-fetch-site':undefined,host:'127.0.0.1:8080','sec-fetch-mode':'cors'}
assert.equal((await request('status',{},appHeaders)).status,200)
assert.equal((await request('status',{},{...appHeaders,origin:'https://example.com'})).status,403)
assert.equal((await request('status',{},{...appHeaders,'sec-fetch-site':'cross-site'})).status,403)
assert.equal((await request('status',{},{...appHeaders,'x-dsh-desk-pet':'voice'})).status,403)
assert.equal((await request('install',{model:'../bad'})).status,400)
assert.equal((await request('status')).installed,false)
assert.equal(calls,0)
if(!online)assert.equal((await request('install')).status,500)
assert.equal((await request('status')).installed,false)
assert.equal((await request('install')).installed,true)
assert.equal((await request('install')).installed,true)
if(!online)assert.equal(calls,3)
const audio=await request('render',{text:'你好，很高兴见到你。',rate:1})
assert.ok(Buffer.isBuffer(audio)&&audio.toString('ascii',0,4)==='RIFF'&&audio.length>20000)
const owner='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222'
const sync=(owner,users)=>request('sync',{owner,users,requireInstalled:true})
assert.equal((await request('remove')).status,400)
assert.equal((await sync(owner,['deepseek','whale'])).status,200)
assert.equal((await request('remove',{owner})).inUse,true)
await sync(owner,['whale'])
assert.equal((await request('remove',{owner,users:[]})).inUse,true)
assert.equal((await sync(other,['slime'])).other,true)
await sync(owner,[])
assert.equal((await request('remove',{owner})).inUse,true)
assert.equal((await request('status')).installed,true)
await sync(other,[])
const asr='zipformer-zh-int8'
const recognition=(op,options={})=>request(op,{model:asr,owner,...options})
assert.equal((await recognition('install')).installed,true)
assert.equal((await recognition('sync',{users:['input'],requireInstalled:true})).status,200)
assert.equal((await recognition('remove')).inUse,true)
assert.equal((await recognition('render')).status,400)
async function recognize(pcm){
 const req=Object.assign(Readable.from([pcm]),{headers:{...headers,'content-type':'audio/pcm'},socket:{remoteAddress:'127.0.0.1'}})
 return voiceRequest(req,{},(status,data)=>({status,...data}))
}
assert.equal((await recognize(Buffer.alloc(45*32000+1))).status,400)
const ratio=audio.readUInt32LE(24)/16000
const pcm=Buffer.alloc(Math.floor((audio.length-44)/2/ratio)*2)
for(let i=0;i<pcm.length/2;i++)pcm.writeInt16LE(audio.readInt16LE(44+2*Math.floor(i*ratio)),i*2)
const result=await recognize(pcm)
console.log('Local speech round trip:',result)
assert.equal(result.status,200)
assert.match(result.text,/你好|见到你/)
assert.equal((await recognition('sync',{users:[]})).status,200)
assert.equal((await recognition('remove')).installed,false)
const folder=path.join(tmp,'.dsh','desk-pet-voices',model)
await fs.appendFile(path.join(folder,'tokens.txt'),'!')
assert.equal((await request('status')).broken,true)
assert.equal((await request('render',{text:'你好',rate:1})).status,500)
assert.equal((await request('remove',{owner})).installed,false)
assert.deepEqual(await fs.readdir(path.dirname(folder)),[])
console.log('Voice library verified, WAV bytes:',audio.length)
