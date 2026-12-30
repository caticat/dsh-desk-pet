import { localSpeech } from './line-editor.js'
import { React, h } from './runtime.js'
import { writeSettings, useSnapshot } from './state.js'
import { routeBase, loadSkins } from './skins.js'

const repo = 'caticat/dsh-desk-pet-skins'
const home = 'https://github.com/' + repo
const login = /^[a-z0-9][a-z0-9-]{0,38}$/i
export const categories = ['character','animal','fantasy','other']

export function link(url, label) {
  return h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', className: 'dp-link' }, label)
}

export function selector(label, keys, value, onChange, title, id) {
  return h('select', { 'aria-label':label, 'data-action':id, value, onChange:e=>onChange(e.target.value) },
    keys.map(key=>h('option',{ key,value:key },title(key))))
}

function nextVersion(current) {
  const parts = typeof current === 'string' ? current.split('.') : null
  return parts?.length === 3 ? parts[0]+'.'+parts[1]+'.'+(Number(parts[2])+1) : '1.0.0'
}

export function Submission({ skin, pack, preview, t, catalog, target, account = '' }) {
  const settings = useSnapshot(['settings']).settings
  const [approvedLines,setApprovedLines] = React.useState(null)
  const custom = !pack && Object.entries(settings.lines).some(([key,line])=>key.startsWith(skin.id+':') && line.trim())
  const personal = custom ? localSpeech(skin,settings.lines) : null
  const content = JSON.stringify([skin.id,skin.version,skin.revision,skin.speech,skin.persona,personal])
  const include = custom && approvedLines === content
  const speech = include ? personal : skin.speech || {}
  const previous = target
  const original = previous || skin
  const [fields,setFields] = React.useState(() => ({
    id:original.id, github:account || original.github || '', author:original.author || '',
    zh:original.name?.zh || '', en:original.name?.en || '',
    descZh:original.description?.zh || '', descEn:original.description?.en || '',
    category:original.category || 'other', tags:(original.tags || []).join(', '), license:original.license || '',
    version:previous ? nextVersion(previous.version) : skin.version || '1.0.0', rightsConfirmed:false,
  }))
  const [review,setReview] = React.useState(false)
  const [confirmedContent,setConfirm] = React.useState(null)
  const confirm = confirmedContent?.content === content
  React.useEffect(() => {
    setApprovedLines(null)
    setConfirm(null)
  }, [content])
  const [busy,setBusy] = React.useState(false)
  const [message,setMessage] = React.useState('')
  const [url,setUrl] = React.useState('')
  const name = fields.github.trim()
  const valid = login.test(name)
  function change(key,value) {
    setFields({ ...fields,[key]:value })
    setConfirm(null)
    setMessage('')
    setUrl('')
  }
  function field(key,maxLength) {
    return h('label',{ key },key === 'id' ? 'ID' : t('sub.' + key),
      h(key.startsWith('desc')?'textarea':'input',{ 'data-submission':key, readOnly:key==='id' && !!previous, value:fields[key], maxLength, rows:3,
        onChange:e=>change(key,e.target.value) }))
  }
  async function send(publish) {
    if (busy) return
    if (!previous && catalog.some(item=>item.id===fields.id.trim())) return setMessage('sub.conflict')
    if (previous && previous.github?.toLowerCase()!==name.toLowerCase()) return setMessage('sub.owner')
    if (previous && fields.version.trim().localeCompare(previous.version,'en',{numeric:true})<=0) return setMessage('sub.badVersion')
    if (!valid || !fields.rightsConfirmed || ['author','zh','en','descZh','descEn','license'].some(k=>!fields[k].trim()))
      return setMessage('sub.invalid')
    const checking = publish && !confirm
    setBusy(true)
    setConfirm(null)
    setMessage('')
    try {
      const form = new FormData()
      form.append('metadata',JSON.stringify({
        fingerprint:confirmedContent?.fingerprint,publicPrompt:skin.persona,sourceRevision:skin.revision,
        id:fields.id.trim(), update:!!previous, localId:skin.id, speech, github:name, author:fields.author.trim(),
        description:{ zh:fields.descZh.trim(), en:fields.descEn.trim() },
        name:{ zh:fields.zh.trim(),en:fields.en.trim() }, tags:[...new Set(fields.tags.split(/[,，]/).map(v=>v.trim()).filter(Boolean))],
        rightsConfirmed:fields.rightsConfirmed, license:fields.license.trim(), version:fields.version.trim(), category:fields.category,
      }))
      if (pack) form.append('pack',pack,'source.zip')
      const res = await window.fetch(routeBase()+'/skins/submission',{
        method:'POST',headers:{ 'X-Desk-Pet':checking ? 'review' : publish ? 'submit' : 'export' },body:form,
      })
      if (!res.ok) {
        const { error } = await res.json()
        if (error==='changed') setConfirm(null)
        return setMessage('sub.' + (error === 'version' ? 'badVersion' : error === 'github' ? 'failed' : error))
      }
      if (checking) {
        const {fingerprint}=await res.json()
        if (!fingerprint) throw Error()
        setConfirm({content,fingerprint})
        return
      }
      writeSettings({ contributor:name })
      if (publish) {
        const pr = await res.json()
        if (!Number.isSafeInteger(pr.number)) throw Error()
        if (pr.existing) setMessage('sub.existing')
        setUrl(home+'/pull/'+pr.number)
      } else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(await res.blob())
        a.download = fields.id+'.zip'
        a.click()
        window.setTimeout(()=>URL.revokeObjectURL(a.href),30000)
        setMessage('sub.saved')
      }
    } catch { setMessage('sub.failed') }
    finally { setBusy(false) }
  }
  return h('fieldset',{ className:'dp-submit',disabled:busy },
    h('legend',null, previous ? t('sub.revision',previous) : t('sub.new')),
    h('div',{className:'dp-source'},preview && h('img',{src:preview,alt:'',width:68,height:68}),t('sub.note')),
    h('div',{className:'dp-maker-meta',hidden:review},field('id',48),field('version',32),field('zh',48),field('en',48),
      field('descZh',160),field('descEn',160),field('github',39),field('author',48),field('license',120),
      h('label',null,t('sub.category'),selector(t('sub.category'),categories,fields.category,v=>change('category',v),k=>t('skin.'+k),'submit-category')),
      field('tags',126)),
    !review && h('button',{type:'button','data-action':'review-submission',onClick:()=>setReview(true)},t('sub.next')),
    review && h('div',null,h('strong',null,fields.id+' · '+fields.version+' · @'+name),
      h('p',null,fields.zh+' / '+fields.en),h('p',null,fields.descZh),h('p',null,fields.descEn),
      h('p',null,fields.author+' · '+fields.license+' · '+t('skin.'+fields.category)+' · '+fields.tags),
      h('button',{type:'button',onClick:()=>{setReview(false);change('rightsConfirmed',false)}},t('sub.edit'))),
    h('div',{hidden:!review},
    skin.persona && h('details',{open:true},h('summary',null,t('role.public')),
      h('pre',{className:'dp-prompt'},skin.persona)),
    custom && h('label',{className:'dp-consent'},h('input',{type:'checkbox','data-action':'include-lines',checked:include,
      onChange:e=>{setApprovedLines(e.target.checked ? content : null);setConfirm(null);setUrl('');setMessage('')}}),t('sub.include')),
    h('details',{open:include},h('summary',null,t('sub.lines')),
      Object.keys(speech).length ? Object.entries(speech).map(([lang,lines])=>h('div',{key:lang,lang},
        Object.entries(lines).map(([key,line])=>h('div',{key},lang+' · '+key+' — '+[].concat(line).join(' · '))))) : t('sub.noLines')),
    h('label',{className:'dp-consent'},h('input',{type:'checkbox',checked:fields.rightsConfirmed,
      onChange:e=>change('rightsConfirmed',e.target.checked)}),t('sub.rights')),
    confirm && h('strong',null,t('sub.public',{user:name})),
    h('div',{className:'dp-actions'},
      !url && h('button',{ type:'button','data-action':'submit-pr',disabled:!fields.rightsConfirmed,onClick:()=>send(true) },
        t(busy ? 'sub.wait' : confirm ? 'sub.confirm' : 'sub.cliButton')),
      confirm ? h('button',{type:'button',onClick:()=>setConfirm(null)},t('sub.cancel')) :
        h('button',{type:'button','data-action':'submit-zip',disabled:!fields.rightsConfirmed,onClick:()=>send(false)},t('sub.export')),
      url && link(url,t('sub.done'))),
    message && h('span',{role:'status',className:'dp-note'},t(message)),
    h('details',null,h('summary',null,t('sub.manual')),h('p',null,t('sub.steps')),
      h('code',null,'companion: '+fields.id+' v'+fields.version),
      h('div',{className:'dp-actions'},link(home+'/fork',t('sub.forkLink')),
        valid && link('https://github.com/'+name+'/dsh-desk-pet-skins/upload/main',t('sub.upload')),
        valid && link(home+'/compare/main...'+name+':dsh-desk-pet-skins:main?expand=1&title='+encodeURIComponent('companion: '+fields.id+' v'+fields.version),t('sub.compare'))))))
}

export function PersonalExport({skin,t,settings}) {
  const [state,setState] = React.useState('')
  async function save() {
    setState('sub.wait')
    try {
      const form = new FormData()
      form.append('metadata',JSON.stringify({personal:true,localId:skin.id,speech:localSpeech(skin,settings.lines)}))
      const res = await window.fetch(routeBase()+'/skins/submission',{
        method:'POST',headers:{'X-Desk-Pet':'export'},body:form,
      })
      if (!res.ok) throw Error()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(await res.blob())
      a.download = skin.id+'.zip'
      a.click()
      window.setTimeout(()=>URL.revokeObjectURL(a.href),30000)
      setState('')
    } catch { setState('maker.error') }
  }
  return h('div',{className:'dp-actions'},h('button',{type:'button','data-action':'personal-export',
    disabled:state==='sub.wait',onClick:save},t('sub.personal')),state && t(state))
}

function status(pr, catalog) {
  if (pr.state === 'open') return pr.draft ? 'draft' : 'openPR'
  if (!pr.pull_request?.merged_at) return 'closed'
  const match = /^(?:skin|companion): ([a-z0-9_-]+) v(\d+\.\d+\.\d+)$/i.exec(pr.title)
  return match && catalog.some(item=>item.id===match[1] && item.version.localeCompare(match[2],'en',{numeric:true})>=0)
    ? 'listed' : 'merged'
}

export function Contributions({t, catalog, installed, label,create}) {
  const settings = useSnapshot(['settings']).settings
  const [account,setAccount] = React.useState(settings.contributor)
  const [history,setHistory] = React.useState(null)
  const [busy,setBusy] = React.useState(false)
  const [source,setSource] = React.useState('')
  const [target,setTarget] = React.useState(null)
  const local = installed.filter(s=>!s.builtin && !s.fromStore && !s.needsRepair)
  const skin = local.find(s=>s.id===source)
  const owned = catalog.filter(s=>account && s.github?.toLowerCase()===account.toLowerCase())
  const stale = target && !owned.some(s=>s.id===target.id && s.version===target.version && s.revision===target.revision)
  const query = encodeURIComponent('repo:'+repo+' is:pr author:'+account)
  async function refresh() {
    setBusy(true)
    setHistory(null)
    try {
      const r = await window.fetch('https://api.github.com/search/issues?q='+query+'&sort=updated&order=desc&per_page=50',
        { credentials:'omit',referrerPolicy:'no-referrer' })
      if (!r.ok) throw Error()
      const {items} = await r.json()
      setHistory(items)
      writeSettings({contributor:account})
    } catch { setHistory(false) }
    finally { setBusy(false) }
  }
  return h('div',{className:'dp-community dp-contributions'},
    h('section',{className:'dp-detail'},
    h('strong',null,t('sub.activity')),
    h('span',{className:'dp-note'},t('sub.history')),
    h('div',{className:'dp-actions'},
      h('input',{type:'text','data-action':'submission-login',disabled:busy,maxLength:39,placeholder:t('sub.github'),'aria-label':t('sub.github'),value:account,
        onChange:e=>{setAccount(e.target.value.trim());setHistory(null);setTarget(null)}}),
      h('button',{type:'button','data-action':'lookup-pr',disabled:busy || !login.test(account),onClick:refresh},t(busy?'sub.wait':'sub.lookup')),
      h('button',{type:'button','data-action':'refresh-submissions',onClick:()=>loadSkins('?refresh=1')},t('sub.refresh')),
      login.test(account) && link(home+'/pulls?q='+query,t('sub.link'))),
    history === false && h('p',{role:'status'},t('sub.failed')),
    history?.length === 0 && h('p',null,t('sub.none')),
    Array.isArray(history) && history.map(pr=>h('div',{key:pr.number,className:'dp-item dp-head'},
      link(home+'/pull/'+pr.number,'#'+pr.number+' '+pr.title),t('sub.'+status(pr,catalog))))),
    h('section',{className:'dp-detail'},
    h('strong',null,t('sub.prepare')),
    h('span',{className:'dp-note'},t('sub.choose')),
    !local.length && h('button',{type:'button',onClick:create},t('sub.start')),
    local.length>0 && h('div',{className:'dp-actions'},
      selector(t('sub.source'),['',...local.map(s=>s.id)],source,setSource,k=>k? label(local.find(s=>s.id===k).name)||k : t('sub.source'),'local-source'),
      selector(t('sub.update'),['',...(stale ? ['!'] : []),...owned.map(s=>s.id)],
        stale ? '!' : target?.id || '',v=>{if(v!=='!')setTarget(owned.find(s=>s.id===v))},k=>k==='!' ? t('sub.update') : k||t('sub.new'),'update-id')),
    stale && h('span',{role:'status'},t('sub.stale'))),
    skin && !stale && h(Submission,{key:[skin.id,skin.version,target?.id,target?.version,target?.revision,account].join(':'),skin,preview:skin.thumbUrl,t,catalog,target,account}))
}
