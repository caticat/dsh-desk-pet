import {existsSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {readLimited} from './skin-files.js'

// One local, opt-in window. No command, file path or URL comes from the client.
let owner
const loopback=new Set(['127.0.0.1','::1','::ffff:127.0.0.1'])
export function localDesktop(req,kind='desktop'){
  try{
    const origin=new URL(req.headers.origin)
    return process.platform==='win32' && loopback.has(req.socket.remoteAddress) &&
      ['localhost','127.0.0.1','[::1]'].includes(origin.hostname) &&
      origin.host===req.headers.host && ['http:','https:'].includes(origin.protocol) &&
      req.headers['x-dsh-desk-pet']===kind && req.headers['sec-fetch-site']==='same-origin'
  }catch{return false}
}
export function stopDesktop(){
  const old=owner
  if(!old)return
  owner=null
  clearTimeout(old.expiry)
  old.child.stdin.end()
  setTimeout(()=>{if(old.child.exitCode===null)old.child.kill()},2000).unref()
}
function renew(entry){
  clearTimeout(entry.expiry)
  entry.expiry=setTimeout(()=>{if(owner===entry)stopDesktop()},125000)
  entry.expiry.unref()
}
function start(){
  const modern=path.join(process.env.ProgramFiles,'PowerShell/7/pwsh.exe')
  const child=spawn(existsSync(modern)?modern:path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe'),
    ['-NoProfile','-NonInteractive','-STA','-File',fileURLToPath(new URL('./runtime/desktop.ps1',import.meta.url))],
    {windowsHide:true,stdio:['pipe','pipe','ignore']})
  const entry=owner={child,id:randomUUID()}
  renew(entry)
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{if(owner===entry)stopDesktop();reject(Error('timeout'))},9000)
    function ended(){
      clearTimeout(timer)
      clearTimeout(entry.expiry)
      if(owner===entry)owner=null
      reject(Error('closed'))
    }
    child.on('error',ended)
    child.on('exit',ended)
    child.stdin.on('error',()=>{if(owner===entry)stopDesktop();ended()})
    let output=''
    child.stdout.on('data',chunk=>{
      output+=chunk
      if(output.includes('READY') && owner===entry){clearTimeout(timer);resolve(entry)}
      if(output.includes('VISIBLE'))entry.visible=true
      output=output.slice(-12)
    })
  })
}
export async function desktopRequest(req,send){
  if(!localDesktop(req))return send(403,{})
  try{
    const {op,id,image,size,hidden,animate}=JSON.parse((await readLimited(req,600000)).toString())
    if(op==='open'){
      if(owner)return send(409,{})
      const entry=await start()
      return send(200,{id:entry.id})
    }
    if(!owner || owner.id!==id)return send(410,{})
    if(op==='close'){stopDesktop();return send(200,{})}
    if(op==='frame'){
      if(!hidden){
        if(typeof image!=='string'|| !image.startsWith('iVBORw0KGgo'))return send(400,{})
        const bytes=Buffer.from(image,'base64')
        if(bytes.length<33 || bytes.readUInt32BE(16)!==256 || bytes.readUInt32BE(20)!==256)return send(400,{})
      }
      if(!Number.isInteger(size)||size<32||size>512)return send(400,{})
      if(owner.child.stdin.writableLength>600000)return send(429,{})
      owner.child.stdin.write(JSON.stringify({image:hidden?'':image,size,animate:!!animate})+'\n')
    }else if(op!=='ping')return send(400,{})
    renew(owner)
    return send(200,{visible:!!owner.visible})
  }catch{return send(503,{})}
}
