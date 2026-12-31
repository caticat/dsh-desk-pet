import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {createHash,randomUUID} from 'node:crypto'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {Worker} from 'node:worker_threads'
import {readLimited} from './skin-files.js'
import {localDesktop} from './desktop.js'

const run=promisify(execFile)
const root=path.join(os.homedir(),'.dsh','desk-pet-voices')
const ttsId='xiao-ya-int8'
const asrId='zipformer-zh-int8'
const exe='sherpa-onnx-offline-tts.exe'
const model='zh_CN-xiao_ya-medium.onnx'
// Byte ranges in these exact, digest-pinned tar releases. No archive paths,
// links, shell commands or installation instructions are taken from skins.
const speechReleases=[
  ['v1.12.29/sherpa-onnx-v1.12.29-win-x64-shared-MD-Release.tar.bz2',17693377,50442240,
    '3c3e0695ba570b21a567d110f01e1a14ecd048538476f43e1e58a3848527e25a',[
      ['onnxruntime.dll',1536,14474752,'a925fbb5fc0f8a7ab642178683b82cd40a6e05bdc9c389e348196357844d968a'],
      ['onnxruntime_providers_shared.dll',14476800,10752,'48ebd58fd064787677eea381a0d11636e618490e9c45848212b2e636bccb9cc5'],
      [exe,18143744,2427392,'b6f7bfd5c6b998ff1c5acd8e50bc2762d0d75c9f8d7a0de0324d682ce39c643c']
    ]],
  ['tts-models/vits-piper-zh_CN-xiao_ya-medium-int8.tar.bz2',14016124,20940800,
    'eab027e194e70289233cf12308373611fa4e2e96ef2d97354ef433ab663d831f',[
      [model,94208,18652795,'d4145488f47914614116e4f77338532d827cfccf5f5d7a58c15c5e54cc5434ba'],
      ['lexicon.txt',18812928,2064505,'003e76f89fec389ec109b557f47cc315a1ac31a99091f0cc9d15949f9024416b'],
      ['tokens.txt',20879360,485,'e9e6d2838a2676749adbf0376c4cf3c3cd28eb27ed953dcc2adcab8db3c33ba7'],
      ['MODEL_CARD',20878336,434,'5720e170d3872dcea10803c77a4a6b4424a9af366431fdc5668adafd95e33f42']
    ]]
]
const asrExe='sherpa-onnx.exe'
const engine=speechReleases[0]
const recognitionReleases=[
  [...engine.slice(0,4),[...engine[4].slice(0,2),
    [asrExe,29981696,1671680,'f5788a2faf250aa8943a749eb9739af84920558e6f089e03f7a4f4d642fd7293']]],
  ['asr-models/sherpa-onnx-streaming-zipformer-small-ctc-zh-int8-2025-04-01.tar.bz2',21264113,27034624,
    'b3b309f7ce4a737195fcc6963ea19b0653a7d3401580af5ae0d3e284cbb71f0b',[
      ['model.int8.onnx',1024,26342340,'68c9c943840f7d9cf3e8a4970ba50f404feb5277f611fa82b7e72267786fa84a'],
      ['tokens.txt',26599936,13366,'6fed8c6c248516f38e7faa19404b57413e8ce259f1cbc1fa4aebc86eac32fdfd']
    ]]
]

function library(id,releases){
  const files=releases.flatMap(r=>r[4])
  const dir=path.join(root,id)
  const hash=b=>createHash('sha256').update(b).digest('hex')
  let busy=false
  async function check(folder,verify){
    if(!(await fs.lstat(folder)).isDirectory())throw Error()
    const names=await fs.readdir(folder)
    if(names.length!==files.length)throw Error()
    for(const [name,,size,digest] of files){
      const file=path.join(folder,name)
      const st=await fs.lstat(file)
      if(!st.isFile() || st.size!==size || verify && hash(await fs.readFile(file))!==digest)throw Error()
    }
  }
  async function install(signal){
    const tmp=await fs.mkdtemp(path.join(root,'.install-'))
    try{
      for(const [asset,size,expanded,digest,ranges] of releases){
        const response=await fetch('https://github.com/k2-fsa/sherpa-onnx/releases/download/'+asset,{signal:AbortSignal.any([signal,AbortSignal.timeout(180000)])})
        if(!response.ok)throw Error()
        const bytes=await readLimited(response.body,size)
        if(bytes.length!==size || hash(bytes)!==digest)throw Error()
        await new Promise((resolve,reject)=>{
          const worker=new Worker(new URL('./voice-unpack.js',import.meta.url),{workerData:{tmp,ranges,bytes,expanded},execArgv:[]})
          worker.once('error',reject)
          worker.once('exit',code=>code?reject(Error()):resolve())
        })
      }
      await check(tmp,true)
      signal.throwIfAborted()
      await fs.rename(tmp,dir)
    }finally{await fs.rm(tmp,{recursive:true,force:true})}
  }
  async function render({text,rate}){
    if(typeof text!=='string'||!text.trim()||text.length>320||text.includes('\0')||
      !Number.isFinite(rate)||rate<.6||rate>1.6)throw Error()
    await check(dir,true)
    const output=path.join('..',randomUUID()+'.wav')
    const file=path.join(dir,output)
    try{
      // The CLI treats leading dashes as flags. Keep the text a single positional argument.
      await run(path.join(dir,exe),['--vits-model='+model,'--vits-tokens=tokens.txt','--vits-lexicon=lexicon.txt',
        '--num-threads=1','--speed='+rate,'--output-filename='+output,' '+text.replace(/\s+/g,' ')],
        {cwd:dir,windowsHide:true,timeout:30000,maxBuffer:262144})
      const stat=await fs.lstat(file)
      if(!stat.isFile()||stat.size>8*1024*1024||stat.size<48)throw Error()
      return await fs.readFile(file)
    }finally{await fs.rm(file,{force:true})}
  }

  // Each browser profile owns one marker per model. Other profiles can never
  // release it when they save their own settings. Unknown markers block removal.
  async function references(data,present,json){
    const {op,owner,users}=data
    if(typeof owner!=='string'||!/^[a-f0-9-]{36}$/.test(owner))return json(400,{})
    const prefix='.'+id+'.ref-'
    const marker=path.join(root,prefix+owner)
    if(op==='sync'){
      if(!Array.isArray(users)||!users.every(v=>typeof v==='string'&&/^[a-z0-9][a-z0-9_-]{0,47}$/.test(v)))return json(400,{})
      if(data.requireInstalled)await check(dir,false)
      if(users.length){
        const temp=path.join(root,'.ref-'+randomUUID())
        await fs.writeFile(temp,JSON.stringify(users),{flag:'wx'})
        try{await fs.rename(temp,marker)}finally{await fs.rm(temp,{force:true})}
      }else await fs.rm(marker,{force:true})
      const other=(await fs.readdir(root)).some(file=>file.startsWith(prefix)&&file!==prefix+owner)
      return json(200,{other,installed:!!present})
    }
    if((await fs.readdir(root)).some(file=>file.startsWith(prefix)))return json(409,{inUse:true})
    if(present){
      for(const [name] of files)await fs.rm(path.join(dir,name),{force:true})
      await fs.rmdir(dir)
    }
    return json(200,{installed:false})
  }

  // Only raw mono PCM from the local client. Construct the WAV header here.
  async function recognize(pcm,signal){
    if(pcm.length<3200||pcm.length%2)throw Error()
    await check(dir,true)
    const header=Buffer.alloc(44)
    header.write('RIFF')
    header.writeUInt32LE(36+pcm.length,4)
    header.write('WAVEfmt ',8)
    header.writeUInt32LE(16,16)
    header.writeUInt16LE(1,20)
    header.writeUInt16LE(1,22)
    header.writeUInt32LE(16000,24)
    header.writeUInt32LE(32000,28)
    header.writeUInt16LE(2,32)
    header.writeUInt16LE(16,34)
    header.write('data',36)
    header.writeUInt32LE(pcm.length,40)
    const input=path.join('..',randomUUID()+'.wav')
    const file=path.join(dir,input)
    try{
      await fs.writeFile(file,Buffer.concat([header,pcm]),{flag:'wx',mode:0o600,signal})
      const {stderr,stdout}=await run(path.join(dir,asrExe),['--zipformer2-ctc-model=model.int8.onnx',
        '--tokens=tokens.txt','--num-threads=1',input],{cwd:dir,windowsHide:true,timeout:20000,signal,maxBuffer:524288})
      const result=(stderr+'\n'+stdout).split(/\r?\n/).find(line=>/^\s*\{\s*"text"/.test(line))
      const text=JSON.parse(result).text
      if(typeof text!=='string')throw Error()
      return text.trim()
    }finally{await fs.rm(file,{force:true,maxRetries:3})}
  }

  return async function handle(data,res,json){
    if(busy)return json(409,{busy:true})
    busy=true
    try{
      const base=await fs.lstat(root).catch(e=>{if(e.code!=='ENOENT')throw e})
      if(base&&!base.isDirectory())throw Error()
      const present=base && await fs.lstat(dir).catch(e=>{if(e.code!=='ENOENT')throw e})
      if(present&&!present.isDirectory())throw Error()
      if(data.op==='recognize'){
        const task=new AbortController()
        const abort=()=>task.abort()
        res.once?.('close',abort)
        try{return json(200,{text:await recognize(data.pcm,task.signal)})}
        finally{res.off?.('close',abort)}
      }
      if(data.op==='render'){
        const audio=await render(data)
        res.writeHead(200,{'Content-Type':'audio/wav','Cache-Control':'no-store'})
        return res.end(audio)
      }
      if(data.op==='remove'||data.op==='sync'){
        if(!base)await fs.mkdir(root,{recursive:true})
        // Serialize the last reference check and unlink across local hosts.
        const lock=path.join(root,'.'+id+'.lock')
        const handle=await fs.open(lock,'wx')
        try{return await references(data,present,json)}
        finally{await handle.close();await fs.unlink(lock)}
      }
      if(data.op==='install' && !present){
        await fs.mkdir(root,{recursive:true})
        const task=new AbortController()
        const abort=()=>task.abort()
        res.once?.('close',abort)
        try{await install(task.signal)}finally{res.off?.('close',abort)}
      }else if(!present)return json(200,{installed:false})
      try{await check(dir,true)}catch{return json(200,{installed:false,broken:true})}
      return json(200,{installed:true})
    }catch{return json(500,{})}finally{busy=false}
  }
}

const output=library(ttsId,speechReleases)
const input=library(asrId,recognitionReleases)
// The native dsh-app://app proxy forwards to IPv4 loopback without the
// browser Origin/Sec-Fetch-Site pair. Never use this branch for web requests.
function appVoice(req){
  const headers=req.headers||{}
  return process.platform==='win32'&&req.socket?.remoteAddress==='127.0.0.1'&&
    /^127\.0\.0\.1:[0-9]{1,5}$/.test(headers.host)&&
    headers['x-dsh-desk-pet']==='voice-app'&&headers.origin===undefined&&
    headers['sec-fetch-site']===undefined&&!headers.forwarded&&!headers['x-forwarded-for']&&
    headers['sec-fetch-mode']==='cors'
}
export async function voiceRequest(req,res,json){
  if((!localDesktop(req,'voice')&&!appVoice(req))||process.arch!=='x64')return json(403,{})
  try{
    if(req.headers['content-type']==='audio/pcm'){
      const pcm=await readLimited(req,45*32000)
      return input({op:'recognize',pcm},res,json)
    }
    const data=JSON.parse((await readLimited(req,65536)).toString())
    if(![ttsId,asrId].includes(data?.model)||
       !['status','install','remove','render','sync'].includes(data.op)||
       (data.model===asrId&&data.op==='render'))return json(400,{})
    return (data.model===asrId?input:output)(data,res,json)
  }catch{return json(400,{})}
}
