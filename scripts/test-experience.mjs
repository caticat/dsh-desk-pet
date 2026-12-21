// Source-only tests. No host, model, network, or real browser storage.
import assert from 'node:assert/strict'
import { normalizeMotion } from '../actions.js'
globalThis.window={}
globalThis.dshRequire=()=>({})
const { idleChoices }=await import('../src/client/personality.js')
const { timing,playback,inspectMotion }=await import('../src/client/sequence.js')
const { companionPatch,backupSections }=await import('../src/client/controls.js')
const { hostRequest }=await import('../src/client/deadline.js')
const { store,behavior }=await import('../src/client/state.js')
const poses={'idle-calm':{body:'idle.png'}}
const motion=normalizeMotion({pastimes:['reading'],bindings:{reading:'idle-calm'}})
const profile={choices:['peek','stretch']}
const skin={poses,motion}
assert.deepEqual(idleChoices(skin,profile,false,true,true),['reading'])
assert.deepEqual(idleChoices(skin,profile,true,true,true),profile.choices)
delete motion.bindings
assert.deepEqual(idleChoices(skin,profile,false,true,false),['reading'])
assert.deepEqual(idleChoices(skin,profile,true,false,false),[])
const sequence={fps:1,start:['thinking','reading'],loop:['petted'],end:['idle-calm']}
const clock=timing('petted',sequence)
assert.equal(clock.ms,500)
const frames=playback({intro:sequence.start,loop:sequence.loop,end:sequence.end},clock)
assert.deepEqual(frames.map(f=>f.key),['thinking','reading','petted','idle-calm'])
assert.equal(frames.slice(0,3).reduce((n,f)=>n+f.ms,0),1500)
assert.equal(frames.at(-1).ms,800)
assert.equal(timing('petted',sequence,{durations:{petted:4000}}).ms,1000)
const repeated={intro:[],loop:['a','b','a','c']}
assert.equal(timing('petted',{fps:1},null,null,repeated).ms,375)
const report=inspectMotion({reactions:{reading:[sequence]}},poses,profile.choices)
assert.deepEqual(report.inactive,['reading'])
assert.equal(report.broken.length,1)
const backup=companionPatch({size:200,lines:{'one:zh:hello':'hi','one-a:zh:hello':'no'},personalities:{two:'quiet'}},'one')
assert.deepEqual(backup.lines,{'one:zh:hello':'hi'})
assert.deepEqual(backup.personalities,{})
assert.ok(!('size' in backup))
const merged=companionPatch(backup,'one',{lines:{'one:en:hello':'old','one-a:en:hello':'other'}})
assert.deepEqual(merged.lines,{'one:zh:hello':'hi','one-a:en:hello':'other'})
const partial={personalities:{one:'quiet'},lines:{}}
const previous={movement:{one:{seat:83}},lines:{'one:en:hello':'Keep'}}
const changes=backupSections(partial,partial,previous,'one')
assert.deepEqual(changes.map(row=>row.hasValues),[true,false])
const chosen=changes.filter(row=>row.hasValues).flatMap(row=>row.changed)
assert.deepEqual(companionPatch(partial,'one',previous,chosen),{personalities:{one:'quiet'}})
assert.deepEqual(backupSections(partial,partial,partial,'one'),[])
assert.throws(()=>backupSections({movement:{one:{sway:50}}},{},previous,'one'))
assert.deepEqual(normalizeMotion({whaleCorners:['petted','thinking','petted']}),{whaleCorners:['petted']})
store.put({pauseUntil:Date.now()+600000})
assert.equal(behavior({chatter:true},'chatter'),false)
assert.equal(behavior({animations:true},'animations'),true)
store.put({pauseUntil:null})
assert.equal(behavior({chatter:true},'chatter'),true)
let expire,signal
window.AbortController=AbortController
window.setTimeout=(fn,ms)=>{assert.equal(ms,15000);expire=fn}
window.clearTimeout=()=>{}
window.fetch=(_,options)=>{signal=options.signal;return new Promise(()=>{})}
const stalled=hostRequest('/test',{})
expire()
await assert.rejects(stalled,/chat.timeout/)
assert.ok(signal.aborted)
window.fetch=async()=>({ok:true,json:()=>new Promise(()=>{})})
const body=(await hostRequest('/test',{})).json()
expire()
await assert.rejects(body,/chat.timeout/)
window.fetch=async()=>({ok:true,json:async()=>42})
assert.equal(await (await hostRequest('/test',{})).json(),42)
console.log('Idle reuse, playback, diagnostics, scoped restore, temporary focus and deadlines passed')
