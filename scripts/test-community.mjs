// Offline public submission contract. No requests to GitHub or access to gh credentials.
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { readFile, writeFile, mkdtemp, mkdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { localOrigin, prepareSubmission, submissionRoute, submitPR } from '../community.js'
import { parseImport } from '../skin-files.js'
import { makeSkinPack } from '../skin-pack.js'
import { rotateChoice, normalizeMotion, resolvePose, chooseLine, normalizeSpeech } from '../actions.js'

const speech = {zh:{hello:'早安！'},en:{reading:'Page one.'}}
assert.deepEqual(normalizeSpeech({...speech,xx:{hello:'hidden'},en:{...speech.en,bad:'?',hello:'x'.repeat(33),error:'\n!'}}),speech)
const variants = normalizeSpeech({zh:{hello:['好','好','再见',false,'','a','b','c','d']}}).zh.hello
assert.deepEqual(variants,['好','再见','a','b','c'])
assert.equal(chooseLine(variants,'好',()=>0),'再见')
assert.equal(chooseLine(['好'],'好'),'好')
const bindings = {compacting:'reading',petted:'unknown',error:'error'}
const metaSkin = {poses:{reading:{body:'book'},thinking:{body:'think'},'idle-calm':{body:'calm'}},motion:normalizeMotion({bindings})}
assert.deepEqual(metaSkin.motion.bindings,{compacting:'reading'})
assert.equal(resolvePose(metaSkin,'compacting'),'reading')
assert.equal(resolvePose(metaSkin,'compacting',true),'thinking')
assert.equal(resolvePose(metaSkin,'petted'),'idle-calm')
delete metaSkin.poses.reading
assert.equal(resolvePose(metaSkin,'compacting'),'thinking')
assert.deepEqual(normalizeMotion({sequences:{unknown:{loop:['reading']},reading:{fps:66,start:['bad','thinking']}}}),
  {sequences:{reading:{fps:4,start:['thinking']}}})
const image = await readFile(new URL('../icon.png',import.meta.url))
const archive = await makeSkinPack({id:'demo',persona:'Public character',sequences:{reading:{start:['idle-calm'],fps:5}},zh:'示例',en:'Example',speech,
  files:{'idle-calm':new File([image],'personal.png')}})
async function unpack(bytes) {
  const stream = Readable.from([bytes])
  stream.headers = {'content-type':'application/zip'}
  return parseImport(stream)
}
const source = await unpack(Buffer.from(await archive.arrayBuffer()))
source.manifest.privateNote = 'never publish'
const meta = {id:'demo',version:'1.0.1',author:'Example',github:'Alice',license:'CC0',rightsConfirmed:true,
  category:'animal',tags:['cat'],name:source.manifest.name,description:{zh:'示例',en:'Example'}}
const history=[]
const a={weight:1},b={weight:1},c={weight:4}
assert.equal(rotateChoice([a,b],history,()=>0),a)
assert.equal(rotateChoice([a,b],history,()=>0),b)
assert.equal(rotateChoice([a,c],[],()=>.3),c)
assert.equal(rotateChoice([a,c],[c],()=>.3),a)
assert.equal(history.length,2)
const reactions={petted:[{fps:3,weight:2,start:['thinking'],loop:['idle-calm'],end:['thinking'],zh:'你好',en:'Hello',effect:'heart'}]}
const multi=await makeSkinPack({id:'demo',zh:'示例',en:'Example',files:{'idle-calm':new File([image],'a.png')},reactions,pastimes:['peek','stretch']})
const authored=await unpack(Buffer.from(await multi.arrayBuffer()))
const offer=await prepareSubmission(meta,authored)
assert.equal(offer.manifest.minPluginVersion,'2.6.0')
assert.deepEqual(offer.manifest.motion.reactions,reactions)
assert.deepEqual(offer.manifest.motion.pastimes,['peek','stretch'])
assert.equal(normalizeMotion({reactions:{petted:[{loop:['invalid']}]}}).reactions,undefined)
const pack = await prepareSubmission(meta,source)
assert.deepEqual(pack.manifest.speech,speech)
assert.equal(pack.manifest.persona,'Public character')
assert.equal((await prepareSubmission({...meta,persona:'Private override'},source)).manifest.persona,'Public character')
assert.equal(pack.manifest.minPluginVersion,'2.0.0')
assert.equal(pack.manifest.motion.sequences.reading.fps,5)
assert.equal(pack.manifest.privateNote,undefined)
assert.deepEqual(pack.entries.map(e=>e[0]),['demo/manifest.json','demo/art-0.png'])
for (const bad of [{id:'deepseek'},{id:'whale'},{id:'../bad'},{version:'01.0.0'},{rightsConfirmed:false},{tags:['x'.repeat(21)]}])
  await assert.rejects(prepareSubmission({...meta,...bad},source))
const local = {headers:{host:'localhost:8000',origin:'http://localhost:8000','x-desk-pet':'submit'},socket:{remoteAddress:'127.0.0.1'}}
assert.ok(localOrigin(local))
assert.ok(!localOrigin({...local,socket:{remoteAddress:'192.0.2.1'}}))
assert.ok(!localOrigin({...local,headers:{...local.headers,origin:'https://example.org'}}))
let pendingId=false
const root = await mkdtemp(join(tmpdir(),'desk-pet-'))
try {
  const dir = join(root,'demo')
  await mkdir(dir)
  await writeFile(join(dir,'manifest.json'),JSON.stringify({...source.manifest,installSource:'local'}))
  await writeFile(join(dir,'idle-calm.png'),image)
  async function exportSkin(data,zip) {
    const body = new FormData()
    body.append('metadata',JSON.stringify(data))
    if (zip) body.append('pack',zip,'art.zip')
    const res = new Response(body)
    const req = Readable.fromWeb(res.body)
    req.headers = {'content-type':res.headers.get('content-type'),'x-desk-pet':'export'}
    let bytes
    await submissionRoute(req,{writeHead:code=>assert.equal(code,200),end:b=>{bytes=b}},root,
      (_,code,json)=>assert.fail(code+' '+JSON.stringify(json)))
    return (await unpack(bytes)).manifest
  }
  async function review(extra={}) {
    const body=new FormData()
    body.append('metadata',JSON.stringify({...meta,localId:'demo',publicPrompt:'Public character',...extra}))
    const response=new Response(body)
    const req=Readable.fromWeb(response.body)
    req.socket=local.socket
    req.headers={...local.headers,'content-type':response.headers.get('content-type'),'x-desk-pet':'review'}
    let reply
    await submissionRoute(req,{},root,(_,code,data)=>{reply={code,...data}})
    return reply
  }
  const checked=await review()
  assert.match(checked.fingerprint,/^[a-f0-9]{64}$/)
  assert.deepEqual(await review(),checked)
  assert.notEqual((await review({version:'1.0.2'})).fingerprint,checked.fingerprint)
  assert.equal((await review({publicPrompt:'outdated'})).error,'changed')
  assert.equal((await review({sourceRevision:'outdated'})).error,'changed')
  const privateLines = {en:{hello:'Personal line'}}
  const exported = await exportSkin({localId:'demo',personal:true,speech:privateLines})
  assert.deepEqual(exported.speech,privateLines)
  assert.equal(exported.installSource,undefined)
  assert.deepEqual((await exportSkin({...meta,localId:'demo'})).speech,speech)
  assert.deepEqual((await exportSkin(meta,archive)).speech,speech)
  assert.deepEqual((await exportSkin({...meta,localId:'demo',speech:privateLines})).speech,privateLines)
} finally { await rm(root,{recursive:true,force:true}) }

let old
let changes, existingPR, existingRef, created=0
async function api(endpoint,data) {
  if (endpoint.includes('per_page=100')) return pendingId?[{title:pendingId+' demo v9.1.0'}]:[]
  if (endpoint.includes('/pulls?')) return existingPR ? [{number:15}] : []
  if (endpoint.includes('/matching-refs/')) return existingRef ? [{ref:'refs/heads/'+endpoint.split('/').pop(),object:{sha:'saved'}}] : []
  if (endpoint.endsWith('/commits/saved')) return {tree:{sha:'test'},parents:[{sha:'base'}]}
  if (endpoint.endsWith('/git/refs')) created++
  if (endpoint==='user') return {login:'alice'}
  if (endpoint.endsWith('/commits/main')) return {sha:'base',commit:{tree:{sha:'tree'}}}
  if (endpoint.includes('recursive')) return {tree:old?[{path:'demo/old.png',type:'blob'}]:[]}
  if (endpoint.includes('/contents/')) return {content:Buffer.from(JSON.stringify(old)).toString('base64')}
  if (endpoint.endsWith('/forks')) return {}
  if (endpoint==='repos/alice/dsh-desk-pet-skins') return {parent:{full_name:'caticat/dsh-desk-pet-skins'}}
  if (endpoint.endsWith('/git/trees')) changes = data.tree
  if (endpoint.endsWith('/git/refs')) assert.match(data.ref,/^refs\/heads\/skin-demo-/)
  if (endpoint.endsWith('/pulls')) {
    assert.equal(data.draft,true)
    assert.equal(data.base,'main')
    assert.equal(data.title,'companion: demo v1.0.1')
    return {number:15}
  }
  return {sha:'test'}
}
await assert.rejects(submitPR(pack,async()=>({login:'other'})),/login/)
for (pendingId of ['skin:', 'companion:']) {
  await assert.rejects(submitPR(pack,api),/pendingId/)
}
pendingId=false
assert.equal((await submitPR(pack,api)).number,15)
assert.equal(changes.length,2)
existingPR = true
assert.equal((await submitPR(pack,api)).existing,true)
existingPR = false
existingRef = true
await submitPR(pack,api)
assert.equal(created,1)
existingRef = false
old = {github:'Bob',version:'1.0.0'}
await assert.rejects(submitPR(pack,api),/conflict/)
pack.update = true
await assert.rejects(submitPR(pack,api),/owner/)
old = {github:'Alice',version:'1.0.1'}
await assert.rejects(submitPR(pack,api),/version/)
old.version = '1.0.0'
await submitPR(pack,api)
assert.ok(changes.some(c=>c.path==='demo/old.png' && c.sha===null))
console.log('Community exports, speech, access checks and simulated PRs passed')
