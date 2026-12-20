import { WorkingFx } from './artwork.js'
import { Timeline } from './sequence.js'
import { draftStore } from './draft.js'
import { LineEditor } from './line-editor.js'
import { Submission } from './community.js'
import { React, h } from './runtime.js'
import { poseKeys, actions, normalizeSpeech, petEffects } from '../../actions.js'
import { validNewSkinId, makeSkinPack } from '../../skin-pack.js'

function storageAvailable() {
  try { return !!window.indexedDB } catch { return false }
}

function bounds(img) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d')
  if(!ctx)return null
  ctx.drawImage(img,0,0,128,128)
  const bytes=ctx.getImageData(0,0,128,128).data
  let left=128,top=128,right=-1,bottom=-1
  for(let i=0;i<16384;i++) if(bytes[4*i+3]>=32) {
    const x=i%128,y=i>>7
    left=Math.min(x,left);right=Math.max(x,right)
    top=Math.min(y,top);bottom=Math.max(y,bottom)
  }
  return {height:bottom-top+1,center:(left+right)/2,bottom,edge:left===0||right===127||top===0||bottom===127}
}

export function SkinMaker({ t, busy, install, catalog=[], installed=[] }) {
  const [effectEvent,setEffectEvent]=React.useState('celebrating')
  const available = storageAvailable()
  const [storage,setStorage] = React.useState(available ? 'loading' : 'temporary')
  const ready = storage !== 'loading'
  const baseline = React.useRef(null)
  const [status,setStatus] = React.useState(available ? 'draft.loading' : 'draft.error')
  const [reset,setReset] = React.useState(false)
  const [draft,setDraft] = React.useState({})
  const [submission,setSubmission] = React.useState(null)
  const [meta, setMeta] = React.useState({ id: '', zh: '', en: '', personality: 'playful' })
  const [art, setArt] = React.useState({})
  const effect=meta.effects?.[effectEvent]||''
  const taken=[...catalog,...installed].some(item=>item.id===meta.id.trim().toLowerCase()) ||
    /^(whale|whale-hoodie|slime|previews|catalog-previews)$/i.test(meta.id.trim())
  const invalidId = !!meta.id && !validNewSkinId(meta.id)
  const [error, setError] = React.useState('')
  const [working, setWorking] = React.useState(false)
  React.useEffect(()=>setSubmission(null),[art,meta,draft])
  const urls = React.useRef(new Set())
  React.useEffect(() => () => {
    for (const url of urls.current) URL.revokeObjectURL(url)
    urls.current.clear()
  }, [])
  React.useEffect(()=>{
    if (!available) return
    let alive = true
    function temporary() {
      if (!alive) return
      alive = false
      setStorage('temporary')
      setStatus('draft.error')
    }
    const timeout = window.setTimeout(temporary, 8000)
    draftStore().then(saved=>{
      if (!alive) return
      window.clearTimeout(timeout)
      if (saved) {
        const restored = {}
        for (const [key,{file,size,box}] of Object.entries(saved.art)) {
          const url = URL.createObjectURL(file)
          urls.current.add(url)
          restored[key] = {file,size,url,box}
        }
        baseline.current = { meta:saved.meta, draft:saved.draft, art:restored }
        setMeta(saved.meta)
        setArt(restored)
        setDraft(saved.draft)
      } else baseline.current = { meta, draft, art }
      setStatus(saved ? 'draft.saved' : '')
      setStorage('ready')
    }).catch(()=>{window.clearTimeout(timeout);temporary()})
    return ()=>{alive=false;window.clearTimeout(timeout)}
  },[])
  React.useEffect(()=>{
    // Only a successful read followed by an edit may replace the existing draft.
    if (storage !== 'ready') return
    const initial = baseline.current
    if (initial && initial.meta === meta && initial.art === art && initial.draft === draft) return
    baseline.current = null
    const items = Object.fromEntries(Object.entries(art).map(([key,{file,size,box}])=>[key,{file,size,box}]))
    const empty = !Object.keys(items).length && !meta.id && !meta.en && !meta.zh &&
      !Object.keys(draft).length && !meta.persona && !meta.bindings && !meta.sequences && !meta.effects && meta.personality==='playful'
    let active = true
    setStatus('draft.saving')
    draftStore(empty ? null : {meta,draft,art:items}).then(()=>{
      if (active) setStatus(empty ? '' : 'draft.saved')
    }).catch(()=>{if(active)setStatus('draft.error')})
    return ()=>{active=false}
  },[storage,art,meta,draft])
  function clearDraft() {
    for (const url of urls.current) URL.revokeObjectURL(url)
    urls.current.clear()
    setMeta({id:'',zh:'',en:'',personality:'playful'})
    setDraft({})
    setArt({})
    setReset(false)
    setError('')
  }
  const base = art['idle-calm']?.box
  const warnings = Object.entries(art).filter(([,item])=>{
    const b=item.box
    return b && (b.edge || b.height<=0 || base && (Math.abs(b.center-base.center)>13 ||
      Math.abs(b.bottom-base.bottom)>13 || Math.abs(b.height-base.height)>base.height*.2))
  })
  const locked = busy || working || !ready
  function remove(key) {
    const copy = { ...art }
    URL.revokeObjectURL(copy[key].url)
    urls.current.delete(copy[key].url)
    delete copy[key]
    if (Object.values(meta.bindings || {}).includes(key)) {
      const bindings = Object.fromEntries(Object.entries(meta.bindings).filter(([,target])=>target!==key))
      setMeta(prev=>({...prev,bindings}))
    }
    setArt(copy)
    setError('')
  }
  async function choose(key, file) {
    if (!file || locked) return
    if (!/\.(png|gif|webp)$/i.test(file.name) || file.size > 4 * 1048576) return setError('skin.limits')
    const total = Object.entries(art).reduce((sum, [id, item]) => id === key ? sum : sum + item.file.size, file.size)
    if (total > 32 * 1048576) return setError('skin.limits')
    setWorking(true)
    const url = URL.createObjectURL(file)
    urls.current.add(url)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      const size = img.naturalWidth
      if (!size || size !== img.naturalHeight || Object.entries(art).some(([id, item]) => id !== key && item.size !== size))
        throw Error('size')
      const box=bounds(img)
      if(box && box.height<=0)throw Error('empty')
      if (art[key]) {
        URL.revokeObjectURL(art[key].url)
        urls.current.delete(art[key].url)
      }
      if (meta.bindings?.[key]) setMeta(prev=>({...prev,bindings:{...prev.bindings,[key]:''}}))
      setArt({ ...art, [key]: { file, url, size,box } })
      setError('')
    } catch {
      URL.revokeObjectURL(url)
      urls.current.delete(url)
      setError('maker.canvas')
    } finally {
      setWorking(false)
    }
  }
  async function build(save) {
    if(taken)return setError('maker.taken')
    setWorking(true)
    setError('')
    try {
      for (const seq of Object.values(meta.sequences||{})) {
        for (const list of Object.values(seq)) {
          if (Array.isArray(list) && list.some(key=>!art[key])) throw Error('maker.missingFrame')
        }
      }
      const files = Object.fromEntries(Object.entries(art).map(([key, item]) => [key, item.file]))
      const zip = await makeSkinPack({ ...meta, files, speech:draft })
      if (save === 'submit') return setSubmission(zip)
      if (!save) return install(zip)
      const link = document.createElement('a')
      link.href = URL.createObjectURL(zip)
      link.download = meta.id + '.zip'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    } catch (err) {
      setError(['maker.need','maker.manifestSize','maker.missingFrame','skin.limits','skin.badId','maker.format'].includes(err.message) ? err.message : 'maker.error')
    } finally {
      setWorking(false)
    }
  }
  return h('details', { name:'dp-import',className: 'dp-maker' },
    h('summary', null, t('maker.title')),
    h('p', { className: 'dp-note' }, t('maker.hint')),
    h('div',{className:'dp-head'},
      h('span',{className:'dp-note',role:'status'},status && t(status)),
      h('button',{type:'button',disabled:locked,'data-action':'clear-draft',onClick:()=>reset ? clearDraft() : setReset(true)},
        t(reset?'draft.sure':'draft.clear')),
      reset && h('button',{type:'button',onClick:()=>setReset(false)},t('sub.cancel'))),
    (taken || invalidId) && h('span',{role:'alert',className:'dp-note dp-invalid'},t(taken?'maker.taken':'v.idFormat')),
    h('div', { className: 'dp-maker-meta' },
      ['id','zh','en'].map(key => h('label', { key }, key === 'id' ? 'ID' : t('maker.' + key),
        h('input', { type: 'text', maxLength: 48, value: meta[key], disabled: locked,
          'aria-invalid':key==='id' && (taken || invalidId),placeholder: key === 'id' ? 'my-pet' : '', onChange: e => setMeta({ ...meta, [key]: e.target.value }) }))),
      h('label', null, t('profile.title'), h('select', { value: meta.personality, disabled: locked,
        onChange: e => setMeta({ ...meta, personality: e.target.value }) },
        ['playful','focused','quiet'].map(value => h('option', { key: value, value }, t('profile.' + value)))))),
    h('div', { className: 'dp-maker-grid' }, poseKeys.map(key => {
      const title = t('pose.' + key)
      const source = [meta.bindings?.[key], key, actions[key].fallback, 'idle-calm'].find(k=>art[k])
      const image = art[source]
      const reuse = source && source !== key ? t('maker.reuse')+' · '+t('pose.'+source) : ''
      return h('div', { key },
        h('button', { type: 'button', disabled: locked, 'data-make': key,
          'aria-label': t('maker.add') + ' · ' + title + (reuse ? ' · '+reuse : ''),
          onClick: e => e.currentTarget.nextElementSibling.click() },
          image ? h('img', { src: image.url, alt: '', width: 60, height: 60, style: { opacity: reuse ? .68 : 1 } }) :
            h('span', { style: { lineHeight: '60px', fontSize: 21 } }, '+'),
          title + (key === 'idle-calm' ? ' *' : ''),
          h('small',{className:'dp-note'},reuse || '\u00a0')),
        h('input', { type: 'file', hidden: true, accept: '.png,.webp,.gif', onChange: e => {
          choose(key, e.target.files?.[0])
          e.target.value = ''
        } }),
        art[key] && h('button', { type: 'button', disabled: locked, 'aria-label': t('maker.clear') + ' · ' + title,
          onClick: () => remove(key) }, '×'))
    })),
    warnings.length>0 && h('p',{role:'status'},t('v.warn')+' · '+warnings.map(([key])=>t('pose.'+key)).join(', ')),
    h('details',{name:'dp-making',className:'dp-bindings'},h('summary',null,t('bind.title')),
      h('p',{className:'dp-note'},t('bind.hint')),
      h('div',{className:'dp-maker-meta'},poseKeys.map(key=>h('label',{key},t('pose.'+key),
        h('select',{value:art[meta.bindings?.[key]] ? meta.bindings[key] : '',disabled:locked,'data-bind':key,
          onChange:e=>setMeta({...meta,bindings:{...meta.bindings,[key]:e.target.value}})},
          h('option',{value:''},t('bind.default')),
          poseKeys.filter(k=>k!==key && art[k]).map(k=>h('option',{key:k,value:k},t('pose.'+k)))))))),
    ready && h('details',{className:'dp-lines',name:'dp-making'},
      h('summary',null,t('fx.title')),
      h('p',{className:'dp-note'},t('fx.hint')),
      h('div',{className:'dp-actions'},
        h('select',{'data-action':'effect-event','aria-label':t('bind.event'),value:effectEvent,onChange:e=>setEffectEvent(e.target.value)},
          poseKeys.map(key=>h('option',{key,value:key},t('pose.'+key)))),
        h('select',{'data-action':'effect-kind','aria-label':t('fx.title'),disabled:locked,value:effect,onChange:e=>{
          const effects={...meta.effects}
          if(e.target.value)effects[effectEvent]=e.target.value
          else delete effects[effectEvent]
          setMeta({...meta,effects})
        }},['',...petEffects].map(key=>h('option',{key,value:key},t('fx.'+(key||'auto'))))),
        effect && h('button',{type:'button',disabled:locked,onClick:()=>{
          const effects={...meta.effects}
          delete effects[effectEvent]
          setMeta({...meta,effects})
        }},t('fx.reset')),
        h('div',{style:{position:'relative',width:104,height:104}},
          h('img',{width:104,height:104,alt:'',src:(art[meta.bindings?.[effectEvent]]||art[effectEvent]||art[actions[effectEvent]?.fallback]||art['idle-calm'])?.url}),
          h(WorkingFx,{effect,pose:effectEvent,level:actions[effectEvent].level})))),
    ready && h(Timeline,{meta,setMeta,art,t}),
    h('details',{name:'dp-making',className:'dp-lines'},h('summary',null,t('role.public')),
      h('p',{className:'dp-note'},t('role.author')),
      h('textarea',{className:'dp-prompt','data-action':'maker-persona','aria-label':t('role.public'),rows:5,
        disabled:locked,value:meta.persona||'',onChange:e=>setMeta({...meta,persona:e.target.value})})),
    ready && h(LineEditor,{skin:{id:'',motion:{personality:meta.personality}},name:meta.zh || meta.en || meta.id || t('maker.title'),draft,onEdit:setDraft,t}),
    h('div', { className: 'dp-actions' },
      h('button',{type:'button',disabled:locked || taken || invalidId,'data-action':'maker-submit',onClick:()=>build('submit')},t('sub.open')),
      h('span', null, t('maker.count',{count:Object.keys(art).length})),
      h('button', { type: 'button', disabled:locked || taken || invalidId,'data-action':'maker-export', onClick: () => build(true) }, t('maker.export')),
      h('button', { type: 'button', disabled:locked || taken || invalidId,'data-action':'maker-install', onClick: () => build(false) }, t('maker.install'))),
    submission && h(Submission,{skin:{id:meta.id,persona:meta.persona,name:{zh:meta.zh,en:meta.en},speech:normalizeSpeech(draft)},
      pack:submission,preview:art['idle-calm']?.url,t,catalog}),
    error && h('span', { role: 'alert', className: 'dp-note' }, t(error)))
}
