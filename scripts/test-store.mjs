import { makeSkinPack } from '../skin-pack.js'
// Integration checks run in a disposable DSH home, without network access.
import assert from 'node:assert/strict'
import os from 'node:os'
import fs from 'node:fs'
import path from 'node:path'
import { Readable, Writable } from 'node:stream'
import { fileURLToPath } from 'node:url'

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'desk-pet-store-'))
const originalHome = os.homedir
const originalFetch = globalThis.fetch
os.homedir = () => home
const { handleDeskPetRequest, apply } = await import('../index.js')
os.homedir = originalHome
const image = fs.readFileSync(fileURLToPath(new URL('../assets/skins/catalog-previews/sakiko.png', import.meta.url)))
const poses = Object.fromEntries('idle-calm idle-full idle-anxious idle-critical thinking working-calm working-stressed waiting grabbed'.split(' ').map(key => [key, { body: 'art/body.png' }]))
const local = { id: 'sample', poses }
let version = '1.0.0'
let requests = 0
let invalid = false
let offline = false
globalThis.fetch = async url => {
  requests++
  if (offline) throw Error('offline')
  const item = { id: 'test-store', version, name: { en: 'Example' }, revision: version[0].repeat(40) }
  if (url.endsWith('/catalog.json')) return Response.json({ skins: [{ ...item, thumbnail: image.toString('base64') }] })
  if (url.endsWith('/manifest.json')) return Response.json({ ...item, poses: { ...poses, reading: { body: 'book.png' } } })
  assert(url.endsWith('/art/body.png') || url.endsWith('/book.png'))
  return new Response(invalid ? 'invalid' : image)
}

async function call(route, body, type = 'application/json', expected = 200) {
  if (body instanceof FormData) {
    const form = new Response(body)
    type = form.headers.get('content-type')
    body = Buffer.from(await form.arrayBuffer())
  }
  if(typeof body==='string') body=Buffer.from(body)
  const req = Readable.from(body ? [body] : [])
  Object.assign(req, { url: '/dsh-desk-pet/skins' + route, headers: { 'content-type': type }, method: body ? 'POST' : 'GET' })
  let status, data
  await handleDeskPetRequest(req, { writeHead(s) { status = s }, end(raw) { data = JSON.parse(raw) } })
  assert.equal(status, expected, JSON.stringify(data))
  return data
}

function folder(manifest, status = 200) {
  const form = new FormData()
  form.append('manifest.json', new Blob([JSON.stringify(manifest)]), 'manifest.json')
  form.append('art/body.png', new Blob([image]), 'body.png')
  return call('/import', form, null, status)
}

try {
  async function project(headers,expected) {
    let status, data
    await handleDeskPetRequest({url:'/dsh-desk-pet/pet-project',method:'POST',headers},
      { writeHead(s){status=s},end(body){data=JSON.parse(body)} })
    assert.equal(status,expected)
    return data.path
  }
  const marker = {'x-dsh-desk-pet':'project'}
  const root = path.join(home,'DSH Desk Pet','伙伴')
  await project({},403)
  await project({...marker,'sec-fetch-site':'cross-site'},403)
  assert.equal(fs.existsSync(root),false)
  const directory=await project(marker,200)
  assert.equal(directory,fs.realpathSync.native(root))
  assert.equal(await project(marker,200),directory)
  assert.deepEqual(fs.readdirSync(root),[])
  // Simulate an upgrade without moving a project or splitting its history.
  const legacyHome=path.join(home,'legacy')
  const oldRoot=path.join(legacyHome,'DSH Desk Pet','宠物')
  fs.mkdirSync(oldRoot,{recursive:true})
  os.homedir=()=>legacyHome
  try {
    const legacy=await import('../index.js?upgrade')
    await legacy.handleDeskPetRequest({url:'/dsh-desk-pet/pet-project',method:'POST',headers:marker},
      {writeHead(n){assert.equal(n,200)},end(body){assert.equal(JSON.parse(body).path,fs.realpathSync.native(oldRoot))}})
    const legacyPath=fs.realpathSync.native(oldRoot)
    // DSH 0.4 keeps the directory in the workspace's default environment.
    const legacyEnvironments=new Map([['env-legacy',legacyPath]])
    const workspace={id:'keep-id',defaultEnvironmentId:'env-legacy',title:'宠物',sessionIds:['whale','sakiko']}
    const other={id:'other',title:'Personal'}
    const calls=[]
    const registry={resolveByPath:p=>p===legacyPath?workspace:null,list:()=>[workspace,other],
      environments:{mainDirectory:id=>legacyEnvironments.get(id)}}
    const controller={async rename(req){calls.push(req);workspace.title=req.title}}
    const legacyCtx={webServer:{register(){}},get:key=>({workspaceRegistry:registry,workspaceController:controller})[key]}
    const open=()=>legacy.handleDeskPetRequest({url:'/dsh-desk-pet/pet-project',method:'POST',headers:marker},
      {writeHead(n){assert.equal(n,200)},end(body){assert.equal(JSON.parse(body).path,legacyPath)}},legacyCtx)
    legacy.apply(legacyCtx)
    for(let i=0;i<50 && !calls.length;i++) await new Promise(done=>setTimeout(done,5))
    assert.equal(workspace.title,'伙伴','rename when the plugin starts, before opening any chat')
    await open()
    assert.deepEqual(calls,[{workspaceId:'keep-id',title:'伙伴'}])
    assert.deepEqual(workspace.sessionIds,['whale','sakiko'])
    workspace.title='My team'
    await open()
    assert.equal(workspace.title,'My team')
    workspace.title='宠物'
    other.title='伙伴'
    await open()
    assert.equal(calls.length,1)
    other.title='Personal'
    legacyEnvironments.set('env-legacy',path.dirname(legacyPath))
    await open()
    assert.equal(calls.length,1)
    legacyEnvironments.set('env-legacy',legacyPath)
    controller.rename=async()=>{throw Error('offline')}
    await open()
    assert.equal(workspace.title,'宠物')
    delete controller.rename
    workspace.setTitle=async title=>{workspace.title=title}
    await open()
    assert.equal(workspace.title,'伙伴')
    assert.deepEqual(fs.readdirSync(path.dirname(oldRoot)),['宠物'])
    console.log('Companion workspace title upgrades preserve IDs, paths, chats and custom titles')
  } finally { os.homedir=originalHome }
  // Test the actual HTTP handler and DSH prompt hook with isolated workspace membership.
  const petEnvironments=new Map([['env-pets',directory]])
  const petRegistry={environments:{mainDirectory:id=>petEnvironments.get(id)},
    get:key=>key==='pets'?petProject:null}
  const petProject={id:'pets',defaultEnvironmentId:'env-pets',sessionIds:['whale-chat','slime-chat','ordinary']}
  const hooks = new Map()
  const selection={provider:'work',model:'flash',reasoningEffort:'max'}
  const choices=new Map()
  const services={
    agentDefaultModel:{currentSelection:()=>selection,saveSelection:()=>assert.fail('global default must stay unchanged')},
    llm:{listProviders:()=>[{id:'work',privateKey:'hidden'}],listModels:()=>[{id:'flash',secret:'hidden'}],
      isModelInCatalog:(p,m)=>p==='work' && m==='flash',resolveCallConfig:async()=>({}),
      resolveModelInfo:()=>({reasoning:{efforts:[{id:'low'},{id:'max'}],defaultEffort:'low'}})},
    agents:{get:id=>({id,model:{current:()=>choices.get(id)||selection,select:next=>choices.set(id,next)}})}
  }
  const ctx={
    get:name=>name==='workspaceRegistry'?{...petRegistry,resolveByPath:p=>p===directory?petProject:null}:services[name],
    webServer:{register(){}},on(name,fn){hooks.set(name,fn);return ()=>hooks.delete(name)}
  }
  apply(ctx)
  const longPrompt='  # Character {{notAVariable}}\n\n- 自然交流\n'.repeat(2200)
  async function bind(sessionId,skin,address,expected=200) {
    const req=Readable.from([Buffer.from(JSON.stringify({
      workspaceId:'pets',sessionId,skin,role:{name:skin,address,prompt:longPrompt}
    }))])
    Object.assign(req,{url:'/dsh-desk-pet/pet-role',method:'POST',headers:{'x-dsh-desk-pet':'role'}})
    let status
    await handleDeskPetRequest(req,{writeHead(n){status=n},end(){}},ctx)
    assert.equal(status,expected)
  }
  const assemble=async (id,origin='user')=>{
    const base={contexts:[{name:'cwd',text:'work'}]}
    const output=await hooks.get('system-prompt/assemble')(base,{session:{id,header:{origin}}},async()=>base)
    assert.equal(output.contexts[0].name,'cwd')
    return output.contexts[1]
  }
  await bind('work','whale','Never',400)
  await bind('whale-chat','whale','June')
  await bind('slime-chat','slime','Alex')
  await bind('whale-chat','slime','Wrong',400)
  const [one,two]=await Promise.all([assemble('whale-chat'),assemble('slime-chat')])
  assert.equal(one.interpolate,false)
  assert.ok(one.text.endsWith(longPrompt))
  assert.match(one.text,/June/)
  assert.doesNotMatch(one.text,/Alex/)
  assert.match(two.text,/Alex/)
  assert.equal(await assemble('ordinary'),undefined)
  assert.equal(await assemble('work'),undefined)
  assert.equal(await assemble('whale-chat','subagent'),undefined)
  await bind('whale-chat','whale','New address')
  apply(ctx)
  assert.match((await assemble('whale-chat')).text,/New address/)
  let history
  await handleDeskPetRequest({url:'/dsh-desk-pet/pet-project',method:'POST',headers:{...marker,'x-pet-skin':'whale'}},
    {writeHead(n){assert.equal(n,200)},end(bytes){history=JSON.parse(bytes)}},ctx)
  assert.deepEqual(history,{path:directory,history:['whale-chat']})
  // A directory read through the environment is the only membership proof on 0.4.
  petEnvironments.set('env-pets',path.dirname(directory))
  await bind('whale-chat','whale','Off directory',400)
  petEnvironments.set('env-pets',directory)
  petProject.sessionIds.push('older-chat')
  await bind('older-chat','whale','Prior address')
  assert.match((await assemble('whale-chat')).text,/Prior address/)
  await bind('whale-chat','whale','New address')
  assert.match((await assemble('older-chat')).text,/New address/)
  async function model(op,choice,expected=200){
    const req=Readable.from([Buffer.from(JSON.stringify({op,choice,skin:'whale',sessionId:'whale-chat'}))])
    Object.assign(req,{url:'/dsh-desk-pet/pet-models',method:'POST',headers:{'x-dsh-desk-pet':'models'}})
    let result
    await handleDeskPetRequest(req,{writeHead(n){assert.equal(n,expected)},end(bytes){result=JSON.parse(bytes)}},ctx)
    return result
  }
  assert.deepEqual(await model('owner'),{owner:'whale'})
  assert.equal((await model('status')).selected,null)

  const models=await model('list')
  assert.deepEqual(models.defaults,selection)
  assert.equal(JSON.stringify(models).includes('hidden'),false)
  assert.deepEqual((await model('efforts',selection)).efforts,['low','max'])
  await model('save',{...selection,reasoningEffort:'bad'},400)
  assert.equal(choices.size,0)
  const low={...selection,reasoningEffort:'low'}
  assert.deepEqual((await model('save',low)).current,low)
  assert.deepEqual(choices.get('older-chat'),low)
  assert.equal(choices.has('slime-chat'),false)
  assert.equal(selection.reasoningEffort,'max')
  async function resetPersona(extra={},expected=200) {
    const req=Readable.from([Buffer.from(JSON.stringify({skin:'whale',role:{name:'Whale',address:'',prompt:'Original preset'}}))])
    Object.assign(req,{url:'/dsh-desk-pet/pet-role/reset',method:'POST',headers:{'x-dsh-desk-pet':'reset-role',...extra}})
    await handleDeskPetRequest(req,{writeHead(n){assert.equal(n,expected)},end(){}},ctx)
  }
  await resetPersona({'sec-fetch-site':'cross-site'},403)
  assert.match((await assemble('whale-chat')).text,/New address/)
  const rename=fs.promises.rename
  let interrupted=false
  try {
    fs.promises.rename=async(a,b)=>{
      if(!interrupted && String(b).endsWith(Buffer.from('whale-chat').toString('hex')+'.json')){
        interrupted=true
        throw Error('simulated write failure')
      }
      return rename(a,b)
    }
    await resetPersona({},400)
  } finally {fs.promises.rename=rename}
  assert(interrupted)
  assert.match((await assemble('older-chat')).text,/New address/)
  assert.deepEqual(choices.get('older-chat'),low)
  assert.equal((await model('status')).linked,true)
  await resetPersona()
  assert.deepEqual(choices.get('older-chat'),selection)
  for(const id of ['whale-chat','older-chat']) {
    const persona=(await assemble(id)).text
    assert.match(persona,/Original preset/)
    assert.doesNotMatch(persona,/New address|Prior address/)
  }
  assert.match((await assemble('slime-chat')).text,/Alex/)
  await bind('ordinary','my-creation','Pat')
  petProject.sessionIds=[]
  assert.equal(await assemble('whale-chat'),undefined)
  console.log('Pet project, role persistence and model context isolation passed')
  const file = new File([image], 'original.png')
  const draft = { id:'my-creation',effects:{reading:'heart'},persona:'## Public\nFriendly', speech:{zh:{hello:'你好'},en:{reading:'Page two!'}}, zh: '示例', en: 'Demo', personality: 'quiet', files: { 'idle-calm': file, reading: file } }
  const pack = await makeSkinPack({...draft,bindings:{waiting:'reading',executing:'reading',error:'thinking'}})
  const imported = (await call('/import', Buffer.from(await pack.arrayBuffer()), 'application/zip')).skin
  assert.deepEqual(imported.motion.bindings,{waiting:'reading',executing:'reading'})
  assert.deepEqual(imported.speech,draft.speech)
  assert.equal(imported.persona,draft.persona)
  await assert.rejects(makeSkinPack({...draft,persona:longPrompt}),/maker.manifestSize/)
  assert.equal(imported.name.zh, '示例')
  assert.equal(imported.motion.personality, 'quiet')
  assert.equal(imported.motion.effects.reading,'heart')
  assert.equal(imported.poses.waiting.body, imported.poses['idle-calm'].body)
  assert.notEqual(imported.poses.reading.body, imported.poses.waiting.body)
  await assert.rejects(makeSkinPack({ ...draft, files: {} }), /maker.need/)
  await assert.rejects(makeSkinPack({ ...draft, id: 'whale' }), /skin.badId/)
  await assert.rejects(makeSkinPack({ ...draft, files: { 'idle-calm': new File([image], 'wrong.gif') } }), /maker.format/)
  petProject.sessionIds=['ordinary','whale-chat']
  assert.match((await assemble('ordinary')).text,/Pat/)
  const unlink=fs.promises.unlink
  let blocked=false
  try {
    fs.promises.unlink=async file=>{
      if(String(file).endsWith('persona-my-creation.json')){blocked=true;throw Error('simulated failure')}
      return unlink(file)
    }
    await handleDeskPetRequest({url:'/dsh-desk-pet/skins/my-creation',method:'DELETE',headers:{'x-dsh-desk-pet':'clear-settings'}},
      {writeHead(n){assert.equal(n,500)},end(){}},ctx)
  } finally {fs.promises.unlink=unlink}
  assert(blocked)
  assert((await call('')).skins.some(s=>s.id==='my-creation'))
  assert.match((await assemble('ordinary')).text,/Pat/)
  await handleDeskPetRequest({url:'/dsh-desk-pet/skins/my-creation',method:'DELETE',headers:{'x-dsh-desk-pet':'clear-settings'}},
    {writeHead(n){assert.equal(n,200)},end(){}},ctx)
  assert.equal(await assemble('ordinary'),undefined)
  assert.match((await assemble('whale-chat')).text,/Original preset/)
  const initial = await call('')
  const live=initial.skins.find(s=>s.id==='deepseek-live2d')
  assert.ok(live?.builtin && live.renderer==='live2d')
  const groups=JSON.parse(fs.readFileSync(new URL('../assets/skins/deepseek-live2d/DeepSeek.model3.json',import.meta.url))).FileReferences.Motions
  const clips=new Set(Object.values(live.model.clips))
  assert.equal(clips.size,19)
  for(const clip of clips){
    const [group,index]=clip.split(':')
    assert.ok(groups[group]?.[Number(index)],clip)
  }
  async function sheetStatus(file,route='recorded/'){
    return new Promise((resolve,reject)=>{
      let status,bytes=0
      const res=new Writable({write(chunk,encoding,done){bytes+=chunk.length;done()}})
      res.writeHead=n=>{status=n}
      res.on('error',reject).on('finish',()=>resolve({status,bytes}))
      handleDeskPetRequest({url:'/dsh-desk-pet/'+route+file,method:'GET',headers:{}},res).catch(reject)
    })
  }
  const idleSheet=await sheetStatus('Idle.webp?v=test')
  assert.equal(idleSheet.status,200)
  assert.ok(idleSheet.bytes>0)
  assert.equal((await sheetStatus('preview.png')).status,404)
  assert.equal((await sheetStatus('Unknown.webp')).status,404)
  assert.equal(typeof live.recorded,'boolean')
  assert.ok(live.sheets.intro.includes('Read:0'))
  assert.equal((await sheetStatus('Read.intro.webp?v=1')).status,200)
  assert.equal((await sheetStatus('Unknown.intro.webp')).status,404)
  assert.equal((await sheetStatus('../Read.intro.webp')).status,404)
  const blenderSkin=initial.skins.find(s=>s.id==='deepseek-3d')
  const glb=await sheetStatus('whale.glb','model/deepseek-3d/')
  assert.equal(glb.status,200)
  assert.equal(glb.bytes,fs.statSync('assets/skins/deepseek-3d/whale.glb').size)
  assert.equal((await sheetStatus('unknown.glb','model/deepseek-3d/')).status,404)
  assert.ok(blenderSkin?.builtin && blenderSkin.renderer==='glb')
  assert.equal(new Set(Object.values(blenderSkin.model.clips)).size,6)
  assert.ok(!initial.skins.some(s=>s.id.startsWith('ai-')))
  assert.deepEqual(initial.skins.slice(0,3).map(s=>s.name.zh),['Deepseek','Deepseek(*)','Claude(Deepseek)'])
  for (const id of ['deepseek','whale', 'whale-hoodie']) {
    const skin = initial.skins.find(s => s.id === id)
    assert.equal(Object.keys(skin.poses).length, 19)
    for (const pose of Object.values(skin.poses)) {
      for (const src of Object.values(pose)) assert(src.endsWith('?v=' + skin.version))
    }
    for (const key of ['reading', 'compacting', 'executing']) {
      const base = skin.poses[key === 'executing' ? 'working-calm' : 'idle-calm']
      assert(base.blink && skin.poses[key].blink === base.blink)
      assert.equal(skin.poses[key].ahoge, base.ahoge)
    }
  }
  let sample
  await handleDeskPetRequest({ url: '/dsh-desk-pet/skins/template.zip', method: 'GET' }, {
    writeHead(status) { assert.equal(status, 200) }, end(bytes) { sample = bytes },
  })
  const template = (await call('/import', sample, 'application/zip')).skin
  assert.equal(template.id, 'my-pet')
  assert.equal(Object.keys(template.poses).length, 19)
  assert.equal(template.motion.bindings.compacting,'reading')
  assert.deepEqual(template.motion.sequences.reading.start,['thinking'])
  assert.equal(template.minPluginVersion,'2.0.0')
  assert.equal(template.speech.zh.hello.length,3)
  assert.equal(template.motion.strips.reading.frames,16)
  const manage=(action,id,copyId,status=200)=>call('/manage',JSON.stringify({action,id,copyId}),'application/json',status)
  assert.equal((await manage('copy','whale','whale-copy')).skin.fromStore,false)
  await manage('copy','whale','whale-copy',400)
  await manage('copy','slime','slime-copy',400)
  await manage('rollback','missing',null,400)
  await folder({...local,id:'future',minPluginVersion:'3.0.0'},400)
  await call('/import?replace=other',sample,'application/zip',400)
  const replacement = await makeSkinPack({...draft,id:'my-pet',zh:'第二版'})
  await call('/import?replace=my-pet',Buffer.from(await replacement.arrayBuffer()),'application/zip')
  assert.notEqual((await manage('rollback','my-pet')).skin.name.zh,'第二版')
  assert.equal((await manage('rollback','my-pet')).skin.name.zh,'第二版')
  assert.equal((await folder(local)).skin.fromStore, false)
  await folder(local, 400)
  const custom = await folder({ ...local, id: 'timed', motion: {
    tempo: .85, sleepAfterMs: 20000, durations: { petted: 2250, reading: -1, error: 99999, fake: 2000 },
  } })
  assert.deepEqual(custom.skin.motion, { tempo:.85, sleepAfterMs: 20000, durations: { petted: 2250 } })
  const layered = { ...poses, reading: { body: 'art/body.png', fxL: 'page.png' } }
  const strip = fs.readFileSync(new URL('../assets/skins/whale/page-strip.png', import.meta.url))
  const animatedBody=new File([strip],'body.png')
  const clip={layer:'body',frames:16,fps:10}
  const zip=await makeSkinPack({...draft,id:'maker-strip',files:{'idle-calm':animatedBody},art:{'idle-calm':{clip,still:file}}})
  const unpacked=(await call('/import',Buffer.from(await zip.arrayBuffer()),'application/zip')).skin
  assert.deepEqual(unpacked.motion.strips.waiting,clip)
  assert.notEqual(unpacked.preview.split('?')[0],unpacked.poses.waiting.body.split('?')[0])
  console.log('Interrupted reset and multi-frame maker ZIP round trip passed')
  for (const frames of [15, 16]) {
    const form = new FormData()
    const motion = { personality: 'quiet', pastimes: ['peek', 'reading'], strips: { reading: { layer: 'fxL', frames, fps: 8 } } }
    form.append('manifest.json', new Blob([JSON.stringify({ id: 'animated', poses: layered, motion })]), 'manifest.json')
    form.append('art/body.png', new Blob([image]), 'body.png')
    form.append('page.png', new Blob([strip]), 'page.png')
    const result = await call('/import', form, null, frames === 16 ? 200 : 400)
    if (frames === 16) assert.deepEqual(result.skin.motion, motion)
    else assert.match(result.error, /Invalid strip/)
  }
  const mixed = await folder({ ...local, id: 'mixed', preview: 'cover.png',
    motion: { strips: { thinking: { layer: 'body', frames: 2, fps: 4 } } } }, 400)
  assert.match(mixed.error, /Invalid strip/)
  await folder({ ...local, id: 'whale' }, 400)
  await folder({ ...local, id: 'incomplete', poses: {} }, 400)
  await folder({ ...local, id: 'broken', preview: 'missing.png' }, 400)
  await folder({ ...local, id: 'unsafe', preview: '../image.png' }, 400)
  await call('/import', Buffer.from('bad zip'), 'application/zip', 400)
  if (process.argv[2]) {
    const result = await call('/import', fs.readFileSync(process.argv[2]), 'application/zip')
    assert(Object.keys(result.skin.poses).length >= 9)
    console.log('ZIP imported', Object.keys(result.skin.poses).length, 'poses')
  }
  const damagedStrip = path.join(home, '.dsh/desk-pet-skins/animated/page.png')
  fs.writeFileSync(damagedStrip, image)
  const damaged = (await call('')).skins.find(s => s.id === 'animated')
  assert(damaged.needsRepair && damaged.poses.reading.body && !damaged.poses.reading.fxL)
  assert.equal(requests, 0)
  assert.equal((await call('?store=1')).catalog[0].id, 'test-store')
  await call('?store=1')
  assert.equal(requests, 1)
  const download = (status) => call('/download', Buffer.from('{"id":"test-store"}'), 'application/json', status)
  assert.equal((await download()).skin.version, '1.0.0')
  assert.equal((await call('')).catalog[0].update, false)
  const book = path.join(home, '.dsh/desk-pet-skins/test-store/book.png')
  fs.unlinkSync(book)
  const legacy = await call('')
  assert.equal(legacy.catalog[0].update, true)
  assert(!legacy.skins.find(s => s.id === 'test-store').poses.reading)
  await download()
  assert(fs.existsSync(book))
  const body = path.join(home, '.dsh/desk-pet-skins/test-store/art/body.png')
  for (const damage of [() => fs.unlinkSync(body), () => fs.writeFileSync(body, Buffer.alloc(120))]) {
    damage()
    const broken = await call('')
    assert.equal(broken.catalog[0].update, true)
    assert.equal(broken.catalog[0].repair, true)
    assert(!broken.skins.find(s => s.id === 'test-store').poses['idle-calm'])
    await download()
    assert.deepEqual(fs.readFileSync(body), image)
  }
  version = '2.0.0'
  assert.equal((await call('?refresh=1')).catalog[0].update, true)
  invalid = true
  await download(502)
  assert.equal((await call('')).skins.find(s => s.id === 'test-store').version, '1.0.0')
  invalid = false
  assert.equal((await download()).skin.version, '2.0.0')
  assert.equal((await call('')).skins.find(s=>s.id==='test-store').backupVersion,'1.0.0')
  assert.equal((await manage('rollback','test-store')).skin.version,'1.0.0')
  assert.equal((await manage('rollback','test-store')).skin.version,'2.0.0')
  const priorFetch=globalThis.fetch
  let started
  const pending = new Promise(r=>{started=r})
  globalThis.fetch=(url,options)=>url.endsWith('/book.png')?new Promise((_,reject)=>{
    started()
    options.signal.addEventListener('abort',()=>reject(Error('cancelled')))
  }):priorFetch(url,options)
  const task=call('/download',JSON.stringify({id:'test-store',key:'testing-123'}),'application/json',502)
  await pending
  const progress=await call('/progress?key=testing-123')
  assert.equal(progress.done,1)
  assert.equal(progress.total,2)
  await call('/progress?key=testing-123','{}')
  assert.equal((await task).error,'Cancelled')
  assert.equal((await call('')).skins.find(s=>s.id==='test-store').version,'2.0.0')
  globalThis.fetch=priorFetch
  version = '1.9.9'
  assert.equal((await call('?refresh=1')).catalog[0].update, false)
  assert.match((await download(502)).error, /downgrade/)
  assert.equal((await call('')).skins.find(s => s.id === 'test-store').version, '2.0.0')
  version = '2.0.0'
  await call('?refresh=1')
  offline = true
  const cached = await call('?refresh=1')
  assert(cached.offline && cached.catalog[0].version === version && !cached.catalog[0].update)
  console.log('Import validation, offline catalog, update and rollback passed')
} finally {
  globalThis.fetch = originalFetch
  fs.rmSync(home, { recursive: true, force: true })
}
