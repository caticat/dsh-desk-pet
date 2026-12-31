import {desktopRequest,stopDesktop} from '../desktop.js'
import {Readable} from 'node:stream'
import fs from 'node:fs'
import assert from 'node:assert/strict'
function call(body){
 const r=Readable.from([Buffer.from(JSON.stringify(body))])
 r.socket={remoteAddress:'127.0.0.1'}
 r.headers={'x-dsh-desk-pet':'desktop','sec-fetch-site':'same-origin',host:'localhost',origin:'http://localhost'}
 return desktopRequest(r,(status,data)=>{console.log(body.op,status);return {status,...data}})
}
try{
 const {id}=await call({op:'open'})
 assert.ok(id)
 const image=fs.readFileSync('assets/skins/deepseek/idle-calm/body.png').toString('base64')
 assert.equal((await call({op:'frame',id,image,size:128,animate:true})).status,200)
 await new Promise(r=>setTimeout(r,1400))
 assert.equal((await call({op:'ping',id})).visible,true)
 await call({op:'close',id})
}finally{stopDesktop()}
