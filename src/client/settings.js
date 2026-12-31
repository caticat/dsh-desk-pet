import {ModeSettings} from './mode-switch.js'
import {VoiceSetup} from './voice-setup.js'
import {place,placement} from './desktop.js'
import {Stats} from './stats.js'
import {SettingsSearch} from './settings-search.js'
import { PetChat, deletePet, resetPet } from './pet-chat.js'
import { Manager, Maintenance } from './controls.js'
import { Submission, Contributions, PersonalExport, categories, selector, link } from './community.js'
import { SkinMaker } from './maker.js'
import { settingsCSS } from './settings-style.js'
import { LineEditor } from './line-editor.js'
import { Speech, idleRange, phrase, skinProfile } from './personality.js'
import { PosePreview } from './preview.js'
import { poseKeys, required as BASE_POSES, optionalPoses as EXTRA_POSES } from '../../actions.js'
import { React, h, services } from './runtime.js'
import { store, behavior, pausedByFocus, SIZE_MIN, SIZE_MAX, DEFAULT_THRESHOLDS, normalizeSkin, normalizeThresholds, clampSize, writeSettings, useSnapshot } from './state.js'
import { appearance, profileList, variants, skinMeta, BUILTIN_SKINS, routeBase, mountPath, loadSkins, downloadSkin, importError, importSkin, removeSkin, useSkins } from './skins.js'
import { PetArt } from './artwork.js'
import { notificationAccess, requestNotificationPermission, sendTestNotification } from './notifications.js'

var STACK = { display: 'flex', flexDirection: 'column', gap: '12px' }
var ROW = { display: 'flex', alignItems: 'center', gap: '10px' }
var PRIMARY = { color: 'var(--dsw-alias-label-primary)' }
var SECONDARY = {
  color: 'var(--dsw-alias-label-secondary)',
  display: 'block',
  fontSize: '12px',
  lineHeight: '1.5',
}
var NUM_INPUT = {
  width: '56px',
  padding: '3px 6px',
  fontSize: '12px',
  borderRadius: '6px',
  border: '1px solid var(--dsw-alias-border-l1)',
  background: 'var(--dsw-alias-bg-layer-2)',
  color: 'var(--dsw-alias-label-primary)',
}
var SKIN_THUMB = {
  width: '100%',
  height: '88px',
  borderRadius: '8px',
  objectFit: 'contain',
  imageRendering: 'auto',
}
const icons = {
  refresh:'M20 11a8 8 0 1 0-2 6 M20 4v7h-7',
  skin: 'M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M15 9h.1',
  display: 'M3 7h4m4 0h10M3 17h10m4 0h4 M7 5h4v4H7z M13 15h4v4h-4z',
  behavior: 'M12 21C8 18 3 14 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5-5 9-9 12z',
  placement: 'M12 2v4m0 12v4M2 12h4m12 0h4 M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  tools: 'M5 8a8 8 0 1 1-1 8 M5 3v5h5 M12 8v4l3 2',
  motion: 'M12 3l2.1 6.9L21 12l-6.9 2.1L12 21l-2.1-6.9L3 12l6.9-2.1z M19 2v5 M16.5 4.5h5',
  notifications: 'M5 11a7 7 0 0 1 14 0l2 6H3z M10 20q2 2 4 0 M12 2v2',
}
function glyph(icon) {
  return h('svg', { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
      h('path', { d: icons[icon] }))
}
function heading(icon, label) {
  return h('span', { className: 'dp-heading' }, glyph(icon), label)
}

// Skin names and blurbs are shipped by the skin itself (both languages), so
// the panel picks with the same rule the rest of the module uses.
function skinText(value) {
  if (!value) return ''
  if (typeof value === 'string') return value
  if (typeof value !== 'object') return ''
  var lang = services.language?.() || 'en'
  var text = value[lang] || value.en || value.zh
  return typeof text === 'string' ? text : ''
}

function SkinPreview(props) {
  var failed = React.useState(false)
  if (props.kind === 'slime') return h(PetArt, { level: 'calm', size: 88, preview: true })
  if (!props.src || failed[0]) {
    return h('span', { style: { ...SECONDARY, display:'grid',placeItems:'center',minHeight:88,textAlign:'center' } }, props.unavailable)
  }
  return h('img', {
    loading:'lazy',decoding:'async',src: props.src, alt: '', style: SKIN_THUMB, draggable: false,
    onError: function () { failed[1](true) },
  })
}

function LocalPreferences({id,name,t,busy,onReset}) {
  const [state,setState]=React.useState('')
  const waiting=state==='local.wait'
  async function confirm() {
    if (waiting || busy) return
    setState('local.wait')
    try {
      const saved=await resetPet(id,t)
      onReset()
      setState(saved?'local.done':'local.failed')
    } catch { setState('local.failed') }
  }
  return h('div',{className:'dp-local'},
    state==='confirm' || waiting ? h('div',null,
      h('strong',null,t('local.ask',{name})),
      h('div',{className:'dp-note'},t('local.scope')),
      h('div',{className:'dp-actions'},
        h('button',{type:'button','data-action':'cancel-reset-pet',disabled:waiting,onClick:()=>setState('')},t('skin.cancel')),
        h('button',{type:'button','data-action':'confirm-reset-pet',disabled:waiting || busy,onClick:confirm},t(waiting?state:'local.confirm')))) :
    h('div',{className:'dp-head'},
      h('span',{className:'dp-note',role:'status'},t(state || 'local.hint')),
      h('button',{type:'button','data-action':'reset-pet',disabled:busy,onClick:()=>setState('confirm')},t('local.reset'))))
}

function SkinPicker(props) {
  var t = props.t
  var snapshot = useSkins()
  var tab = props.tab
  const inSkins = tab[0] !== 'preferences'
  var notice = React.useState('')
  const [creation,setCreation]=React.useState(null)
  const feedbackNode=React.useRef(null)
  React.useEffect(()=>{
    if(notice[0])feedbackNode.current?.scrollIntoView?.({block:'nearest'})
  },[notice[0]])
  const lastSection = React.useRef('installed')
  var refresh = React.useState(0)
  var installed = snapshot.list || BUILTIN_SKINS
  var catalog = snapshot.catalog || []
  const [resetVersion,setResetVersion]=React.useState(0)
  const [clearPersonal,setClearPersonal] = React.useState(false)
  const [removing, setRemoving] = React.useState(null)
  const [query, setQuery] = React.useState('')
  const [filter, setFilter] = React.useState('all')
  const {settings,rigStatus} = useSnapshot(['settings','rigStatus','pauseUntil'])
  const favorites = settings.favorites
  const [category,setCategory] = React.useState('category')
  const [author,setAuthor] = React.useState('')
  const [roll,setRoll] = React.useState(false)
  const [sheet,setSheet] = React.useState('')
  const [sheetError,setSheetError] = React.useState(false)
  const [tag,setTag] = React.useState('')
  const [order,setOrder] = React.useState('featured')
  const [search,setSearch]=React.useState('')
  const [compact,setCompact]=React.useState(false)
  const [sort,setSort]=React.useState('default')
  const tags = [...new Set(catalog.flatMap(item=>item.tags || []))]
  React.useEffect(() => {
    if (tag && !catalog.some(item => item.tags?.includes(tag))) setTag('')
  }, [tag, catalog])
  const byId = new Map(installed.map(skin => [skin.id, skin]))
  const updates = catalog.filter(item => item.update && byId.has(item.id))
  const visible = catalog.filter(item => {
    if (author && item.github!==author) return false
    if (filter === 'updates' && !(item.update && byId.has(item.id))) return false
    if (filter === 'available' && byId.has(item.id)) return false
    if (filter === 'favorites' && !favorites.includes(item.id)) return false
    if (category !== 'category' && category !== item.category) return false
    if (tag && !item.tags?.includes(tag)) return false
    const names = [item.id, item.author, item.github, ...(item.tags || []), skinText(item.name), item.name?.zh, item.name?.en]
    return names.join(' ').toLowerCase().includes(query.trim().toLowerCase())
  })
  if (order === 'newest') visible.sort((a,b)=>(b.updated||0)-(a.updated||0))
  if (order === 'byName') visible.sort((a,b)=>skinText(a.name).localeCompare(skinText(b.name),services.language()))
  var busy = !!snapshot.busy || snapshot.refreshing
  var nameStyle = { fontSize: '12px', textAlign: 'center', overflowWrap: 'anywhere' }

  // The plugin loads the installed list once. Opening settings must not
  // supersede a pending download or catalog refresh.
  const filtered = query || author || tag || category !== 'category' || filter !== 'all' || order !== 'featured'
  function resetStore(next = 'all') {
    setQuery('')
    setAuthor('')
    setFilter(next)
    setTag('')
    setCategory('category')
    setOrder('featured')
    setSheet('')
    setRoll(false)
  }

  function openMaker(advanced){
    show('import',false)
    setCreation({advanced})
  }
  function show(section, force) {
    if(section!=='import')setCreation(null)
    if (!force && section === tab[0]) return
    if(section==='installed' && !force)setSearch('')
    if (section === 'preferences' && tab[0]!=='preferences') lastSection.current = tab[0]
    setSheet('')
    setRoll(false)
    setSheetError(false)
    notice[1]('')
    setRemoving(null)
    tab[1](section)
    refresh[1](refresh[0] + 1)
    if (section === 'store' || section === 'mine') loadSkins(force ? '?refresh=1' : '?store=1')
    else if (section === 'installed' && force) loadSkins('?refresh=1')
  }

  function run(promise, okKey, selectInstalled) {
    notice[1]('')
    promise.then(function (result) {
      if (selectInstalled) {setCreation(null);setSearch('');tab[1]('installed')}
      notice[1](okKey==='skin.imported' && result ? {imported:result} : t(okKey))
    }).catch(function (error) {
      var message = String(error.message || error)
      notice[1](message==='Cancelled'?t('v.cancelled'):t('skin.error') + ' · ' + importError(message, t))
    })
  }

  function preview(skin, src) {
    return h(SkinPreview, {
      key: skin.id + ':' + src + ':' + refresh[0], kind: skin.kind, src: src,
      unavailable: t('skin.noPreview'),
    })
  }

  function action(label, key, onClick, id) {
    return h('button', {
      type: 'button', 'data-action': key, 'data-skin': id, disabled: !!busy, onClick: onClick,
      title:key==='reinstall'?t('skin.redownloadHint'):undefined,
    }, label)
  }

  function feedback() {
    const result=notice[0]
    if(!result)return null
    const id=result.imported
    if(!id)return h('div',{ref:feedbackNode,className:'dp-feedback',role:'status'},result)
    const item=byId.get(id)
    if(!item)return h('div',{role:'status',ref:feedbackNode,className:'dp-feedback'},t('ui.refreshImport',{id}))
    const name=skinText(item.name)||id
    return h('div',{ref:feedbackNode,className:'dp-feedback dp-head',role:'status'},
      h('span',null,t(props.current===id?'skin.enabled':'skin.justImported',{name})),
      props.current!==id && action(t('skin.activate'),'activate-import',()=>{
        setRemoving(null)
        writeSettings({skin:normalizeSkin(id)})
      },id))
  }

  React.useEffect(()=>{setSearch('')},[props.current])
  const removeTrigger = React.useRef(null)
  React.useEffect(() => {
    if (removing && removing !== byId.get(props.current)) setRemoving(null)
  }, [props.current, installed, removing])
  function cancelRemoval() {
    setRemoving(null)
    removeTrigger.current?.focus?.()
  }

  function removalPanel(skin) {
    const name = skinText(skin.name) || skin.id
    const question = t('skin.removePrompt', { name })
    return h('div', { className: 'dp-confirm', role: 'group', 'aria-label': question,
      onKeyDown: event => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          cancelRemoval()
        }
      } },
      h('div',{className:'dp-head'},h('strong',null,question),
        h('span',{className:'dp-status'},skin.id + (skin.version ? ' · v'+skin.version : ''))),
      h('span',{className:'dp-note'},t('chat.retain')+(skin.backupVersion?' '+t('v.eraseBackup'):'')),
      h('div',{className:'dp-actions'},
        h('label',{className:'dp-toggle'},h('input',{type:'checkbox',role:'switch',checked:clearPersonal,
          'data-action':'clear-personal',onChange:e=>setClearPersonal(e.target.checked)}),t('chat.clear')),
        h('button',{type:'button',autoFocus:true,'data-action':'cancel-remove',onClick:cancelRemoval},t('skin.cancel')),
        action(t('skin.confirmRemove'),'confirm-remove',()=>{
          if (store.get().settings.skin !== skin.id || busy || skinMeta(skin.id)!==skin) return
          setRemoving(null)
          run(deletePet(skin.id,clearPersonal,removeSkin),'skin.removed')
        },skin.id)))
  }

  function installedPanel() {
    const skin = byId.get(props.current)
    const update = updates.find(item => item.id === props.current)
    const family=skin?.builtin && variants.includes(skin.id)
    const art=appearance(skin,settings,installed)
    const profiles=variants.filter(id=>byId.get(id)?.builtin)
    const choices=profileList(installed)
    const many=choices.length>4
    const shown=many ? choices.filter(item=>[item.id,item.name?.zh,item.name?.en,skinText(item.name)].join(' ').toLowerCase().includes(search.trim().toLowerCase())) : choices
    if(many && sort==='name')shown.sort((a,b)=>skinText(a.name).localeCompare(skinText(b.name)))
    if(many && sort==='active')shown.sort((a,b)=>Number(b.id===props.current)-Number(a.id===props.current))
    const local = skin?.builtin === false && !skin.fromStore && !skin.needsRepair
    return h('div', { style: STACK },
      h('div',{className:'dp-head dp-start'},
        h('span',{className:'dp-note'},t('skin.activeHelp')),
        action('+ '+t('maker.title'),'start-making',()=>openMaker(false))),
      many && h('div',{className:'dp-search'},
        h('input',{type:'search',value:search,'aria-label':t('hub.search'),placeholder:t('hub.search'),onChange:e=>{setSearch(e.target.value);setRemoving(null)}}),
        selector(t('skin.order'),['default','active','name'],sort,setSort,key=>t('hub.'+key),'local-order'),
        h('button',{type:'button','aria-pressed':compact,onClick:()=>setCompact(!compact)},t('hub.compact'))),
      !shown.length && h('span',{className:'dp-note'},t('skin.empty')),
      h('div', { className: 'dp-cards'+(many && compact?' dp-compact':'') }, shown.map(function (skin) {
        const active = skin.id === props.current
        const removable = active && skin.builtin === false
        const name = skin.builtin && variants.includes(skin.id) ? 'DeepSeek' : skinText(skin.name) || skin.id
        const version = !skin.builtin && skin.version ? ' · v' + skin.version : ''
        const question = t('skin.removePrompt', { name })+(skin.backupVersion?' '+t('v.eraseBackup'):'')
        const status = skin.needsRepair ? 'skin.damaged' : active ? 'skin.active' : skin.builtin ? 'skin.builtin' :
          skin.fromStore ? 'skin.downloadedLabel' : 'skin.local'
        return h('div', { key: skin.id, className: 'dp-choice' },
          h('button', {
            type: 'button', 'data-skin': skin.id, 'data-skin-active': active ? 'true' : 'false',
            'aria-pressed': active, title: skinText(appearance(skin,settings,installed).description), className: 'dp-card',
            onClick: () => {
              setRemoving(null)
              notice[1]('')
              writeSettings({ skin: normalizeSkin(skin.id) })
            },
          },
            preview(skin, appearance(skin,settings,installed).thumbUrl),
            h('span', { style: nameStyle }, name.length>12 && name.includes('(') ? [name.slice(0,name.indexOf('(')),h('wbr',{key:'break'}),name.slice(name.indexOf('('))] : name),
            h('span', { className: 'dp-status' }, t(status) + version)),
          removable && h('button', {
            type: 'button', className: 'dp-trash', 'data-action': 'remove-skin', 'data-skin': skin.id,
            ref:removeTrigger, title: question, 'aria-label': question, 'aria-expanded':removing===skin, disabled: busy, onClick: () => { setClearPersonal(false);setRemoving(skin) },
          }, h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
            strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
            h('path', { d: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7' }))))
      })),
      skin && removing===skin && !skin.builtin && removalPanel(skin),
      skin && h('section',{className:'dp-detail dp-current', key:'detail-'+skin.id},
      h('div', { className:'dp-identity' },
      h('div',{className:'dp-head'},
        h('div',{className:'dp-name'},
          h('strong',null,family?'DeepSeek':skinText(skin.name)||skin.id),
          skin.version && h('span',{className:'dp-version'},'v'+skin.version)),
        update && action(t(update.repair?'skin.reviewRepair':'skin.reviewUpdate'),'review-update',()=>{
          resetStore('updates')
          setQuery(skin.id)
          show('store',false)
        }),
        skin.github && link('https://github.com/'+skin.github,t('skin.author',{author:skin.author||skin.github}))),
      family && h('div',{style:STACK},
        h('label',{className:'dp-head'},t('rig.look'),
          selector(t('rig.look'),profiles,art.id,id=>writeSettings({appearances:{...settings.appearances,[skin.id]:id}}),id=>t('rig.'+id),'appearance')),
        h('span',{className:'dp-note'},t('rig.shared'))),
      family && art.id==='deepseek-live2d' && art.rig && !art.rig.recorded &&
        h('label',{className:'dp-head'},t('rig.force'),h('input',{type:'checkbox','data-action':'recorded-only',
          checked:settings.recordedOnly,onChange:e=>writeSettings({recordedOnly:e.target.checked})})),
      art.rig && h('label',{className:'dp-head'},t('rig.quality'),
        selector(t('rig.quality'),['eco','balanced','high'],settings.rigQuality,rigQuality=>writeSettings({rigQuality}),id=>t('rig.'+id),'rig-quality')),
      art.rig && rigStatus?.id===art.id && h('span',{className:'dp-note',role:'status'},
        [t('rig.'+rigStatus.mode),rigStatus.reason && t('rig.'+rigStatus.reason)].filter(Boolean).join(' · '),
        rigStatus.mode==='recorded' && !art.rig.sheets?.hd?.length && h('div',null,t('rig.recordedSize')),
        ['sheet','context','fallback'].includes(rigStatus.reason) && h('button',{type:'button','data-action':'rig-retry',
          onClick:()=>store.put({rigRetry:(store.get().rigRetry||0)+1})},t('rig.retry'))),
      !family && skin.description && h('span',{className:'dp-note'},skinText(skin.description)),
      h('div',{className:'dp-note','data-action':'skin-overview'},
        t('profile.'+(Object.hasOwn(settings.personalities,skin.id)?settings.personalities[skin.id]:skinProfile(skin)))+' · '+
        (family && art.rig?t('rig.info',{n:new Set(Object.values(art.rig.clips)).size}):skin.kind==='slime'?t('skin.slime'):t(Object.keys(settings.poseOverrides[skin.id]||{}).length || Object.keys(settings.effectOverrides[skin.id]||{}).length ? 'pet.stats':'pet.baseStats',{
          n:poseKeys.filter(key=>skin.poses?.[key]?.body).length,total:poseKeys.length,
          clips:Object.keys(skin.motion?.strips||{}).length,
          custom:Object.keys(settings.poseOverrides[skin.id]||{}).length+Object.keys(settings.effectOverrides[skin.id]||{}).length
        }))),
      skin.minPluginVersion && h('span',{className:'dp-note'},t('meta.title')+' ≥ '+skin.minPluginVersion)),

      h(PetChat,{key:'chat-'+skin.id,skin:skin.id,t,resetVersion}),
      h(ModeSettings,{key:'mode-'+skin.id+'-'+resetVersion,skin:skin.id,settings,t}),
      h(VoiceSetup,{key:'voice-'+skin.id,skin:skin.id,t,disabled:busy,preferences:true}),
      h(PosePreview, { key:'preview-'+props.current+resetVersion, current: props.current, t, skins: installed.map(skin => ({ ...skin, label: skinText(skin.name) })),
        profile:h('label', { className: 'dp-head dp-profile' },
        h('span', { className: 'dp-caption' }, t('profile.title')),
        h('select', { 'data-action': 'personality', style: { ...NUM_INPUT, width: 'auto', minHeight: 30 },
          value: Object.hasOwn(settings.personalities, skin.id) ? settings.personalities[skin.id] : 'auto',
          onChange: event => {
            const personalities = { ...settings.personalities }
            if (event.target.value === 'auto') delete personalities[skin.id]
            else personalities[skin.id] = event.target.value
            writeSettings({ personalities })
          } }, ['auto', 'playful', 'focused', 'quiet'].map(value =>
            h('option', { key: value, value }, t('profile.' + value) + (value === 'auto' ? ' · ' + t('profile.' + skinProfile(skin)) : '')))),
        h('span', { className: 'dp-note', style: { width: '100%' } },
          t('profile.hint', { range: idleRange(skin) }))),
      }),
      h(LineEditor,{key:'lines-'+skin.id+'-'+resetVersion,skin,name:skinText(skin.name)||skin.id,settings,t,tools:props.tools}),
      h(LocalPreferences,{key:'local-'+skin.id,id:skin.id,name:skinText(skin.name)||skin.id,t,busy,onReset:()=>setResetVersion(n=>n+1)}),
      h(Manager,{key:'manage-'+skin.id,skin,t,busy,run,catalog}),
      local && h(PersonalExport,{key:'export-'+skin.id,skin,t,settings}),
      local && h('details',{name:'dp-installed',key:'submit-'+skin.id},h('summary',null,t('sub.open')+' · '+skinText(skin.name)),
        h(Submission,{skin,preview:skin.thumbUrl,t,catalog,account:settings.contributor})))
    )
  }

  function storeCard(item) {
    const id = item.id
    const existing = byId.get(id)
    const updating = existing && item.update
    const favorite = favorites.includes(id)
    const expanded = sheet === id
    const version = item.version && (updating && existing.version && !item.repair
      ? 'v' + existing.version + ' → v' + item.version : 'v' + item.version)
    const canReinstall = existing?.fromStore && !updating && !item.incompatible && item.version === existing.version
    const status = item.incompatible ? 'v.incompatible' : existing && !updating
      ? (!existing.fromStore ? 'skin.idConflict' : existing.version === item.version ? 'skin.current' : 'skin.installed') : null
    const downloadLabel = snapshot.busy === id ? 'skin.downloading' :
      !updating ? 'skin.download' : item.repair ? 'skin.repair' : 'skin.update'
    const resource = 'caticat/dsh-desk-pet-skins/main/previews/' + id
    return h('div',{key:id,className:'dp-listing','data-catalog-skin':id},
      h('div',{className:'dp-cover'},preview(item, mountPath(item.preview))),
      h('div',{className:'dp-description'},
        h('div',{className:'dp-name'},h('strong',null,skinText(item.name)||id),
          version && h('span',{className:'dp-version'},version)),
        item.github && h('button',{type:'button','data-action':'view-author',onClick:()=>{resetStore();setAuthor(item.github)}},
          t('skin.author',{author:item.author||item.github})),
        h('span',{className:'dp-note'},skinText(item.description))),
      h('button',{type:'button',className:'dp-fav','data-action':'favorite',
        'aria-label':t('skin.favorite')+' · '+skinText(item.name),'aria-pressed':favorite,
        onClick:()=>writeSettings({favorites:favorite ? favorites.filter(key=>key!==id) : [...favorites,id]})},favorite?'★':'☆'),
      h('div',{className:'dp-listing-actions'},
        h('button',{type:'button','data-action':'view-sheet','aria-expanded':expanded,
          onClick:()=>{setSheetError(false);setRoll(false);setSheet(expanded?'':id)}},t(expanded?'preview.close':'preview.all')),
        existing?.fromStore && !existing.needsRepair && !updating && !item.incompatible && existing.id!==props.current &&
          action(t('skin.activate'),'activate-store',()=>{
            writeSettings({skin:normalizeSkin(id)})
            show('installed',false)
          },id),
        status ? h('span',{className:'dp-note'},t(status==='skin.current' && props.current===id?'skin.active':status)) :
          action(t(downloadLabel),'download-skin',()=>run(downloadSkin(id,!existing),'skin.downloaded',!existing),id)),
      h('details',{className:'dp-store-info',name:'dp-catalog'},
        h('summary',null,t(updating?'hub.changes':'skin.more')),
        updating && !item.changelog && h('p',{className:'dp-note'},t('hub.noNotes')),
        item.changelog && h('p',{className:'dp-note'},item.changelog),
        updating && h('p',{className:'dp-note'},t('hub.diff',{before:Object.keys(existing.poses||{}).length,after:item.poseCount??'?',old:Object.keys(existing.motion?.strips||{}).length,next:item.stripCount??'?'})),
        item.minPluginVersion && h('span',{className:'dp-note'},t('meta.title')+' ≥ v'+item.minPluginVersion),
        !!item.poseCount && h('span',{className:'dp-note'},t('skin.count',item)),
        !!Object.keys(item.fallbacks||{}).length && h('span',{className:'dp-note'},
          Object.entries(item.fallbacks).map(([from,to])=>t('pose.'+from)+' → '+t('pose.'+to)).join(' · ')),
        item.tags?.length > 0 && h('span',{className:'dp-tags'},item.tags.map(tag=>'#'+tag).join(' ')),
        item.license && link('https://github.com/caticat/dsh-desk-pet-skins/tree/'+(item.revision||'main')+'/'+id,item.license),
        canReinstall && action(t('v.reinstall'),'reinstall',()=>run(downloadSkin(id,false),'v.done'),id)),
      expanded && h('section',{className:'dp-sheet'},
        h('div',{className:'dp-head'},
          link('https://github.com/caticat/dsh-desk-pet-skins/blob/main/previews/'+id+'-16.png',t('skin.sheet')),
          item.animatedPreview && h('button',{type:'button',onClick:()=>{setSheetError(false);setRoll(!roll)}},t(roll?'preview.pause':'preview.play'))),
        sheetError ? h('div',{className:'dp-head',role:'status'},t('skin.reloadFail'),
          action(t('v.retry'),'retry-sheet',()=>{setRoll(false);setSheetError(false)})) :
        h('img',{key:id+roll,onError:()=>setSheetError(true),alt:t('preview.all'),referrerPolicy:'no-referrer',
          src:'https://raw.githubusercontent.com/'+resource+(roll?'-poses.gif':'-16.png')})))
  }

  function storePanel() {
    const retry = snapshot.retry
    const activate = retry?.activate && retry.previous === props.current && !byId.has(retry.id)
    const empty = query.trim() || author || tag || category !== 'category' ? 'skin.empty' :
      filter === 'updates' ? 'skin.noUpdates' : filter === 'favorites' ? 'skin.noFavorites' :
      filter === 'available' ? 'skin.allInstalled' : 'skin.empty'
    return h('div', { style: STACK },
      updates.length>0 && h('button',{type:'button','data-action':'store-updates',disabled:busy,onClick:()=>resetStore('updates')},t('skin.updates')+' · '+updates.length),
      snapshot.job && h('div',{className:'dp-head'},
        h('progress',{value:snapshot.progress?.done,max:snapshot.progress?.total||1}),
        snapshot.progress && snapshot.progress.done+' / '+snapshot.progress.total,
        h('button',{type:'button',disabled:snapshot.progress?.committing,onClick:()=>window.fetch(snapshot.job,{method:'POST'}).catch(()=>{})},t('sub.cancel'))),
      retry && catalog.some(item=>item.id===retry.id && !item.incompatible && (!byId.has(item.id) || byId.get(item.id).fromStore)) &&
        action(t('v.retry')+' · '+retry.id,'retry-download',()=>run(downloadSkin(retry.id,activate),'skin.downloaded',activate)),
      author && link('https://github.com/'+author,'@'+author),
      h('div', { className:'dp-search' },
        h('input', { type: 'search', placeholder: t('skin.search'), 'aria-label': t('skin.search'),
          'data-action': 'store-search', value: query, style: { ...NUM_INPUT, width: 'auto', minWidth: 100, flex: '1 1 175px' },
          onChange: event => setQuery(event.target.value) }),
        h('select', { 'aria-label': t('skin.filter'), 'data-action': 'store-filter', value: filter,
          style: { ...NUM_INPUT, width: 'auto' }, onChange: event => setFilter(event.target.value) },
          ['all', 'available', 'updates','favorites'].map(key => h('option', { key, value: key },
            t('skin.' + key) + (key === 'updates' ? ' (' + updates.length + ')' : ''))))),
      h('details',{className:'dp-community dp-filters',name:'dp-catalog'},h('summary',null,t('skin.advanced')+((tag || category!=='category' || order!=='featured')?' •':'')),h('div',{className:'dp-actions'},
        selector(t('skin.category'),['category',...categories],category,setCategory,k=>t('skin.'+k),'store-category'),
        selector(t('skin.filterTag'),['',...tags],tag,setTag,k=>k||t('skin.filterTag'),'store-tag'),
        selector(t('skin.order'),['featured','byName','newest'],order,setOrder,k=>t('skin.'+k),'store-order'))),
      !visible.length && !busy && !snapshot.error && !(snapshot.offline && !catalog.length)
        ? h('div',{className:'dp-empty',role:'status','data-empty':empty},glyph('skin'),
          h('span',null,t(empty)),!!filtered && action(t('skin.reset'),'store-reset',()=>resetStore()))
        : !!filtered && h('div',{className:'dp-head'},
          h('span',{className:'dp-note',role:'status'},t('skin.matches',{count:visible.length})),
          action(t('skin.reset'),'store-reset',()=>resetStore())),
      visible.map(storeCard),
      h('div',{className:'dp-panel'},
        h('p',{className:'dp-note'},t('skin.refreshHint')),
        props.toggle('updateAlerts'))
    )
  }

  function importPanel() {
    function picker(kind) {
      var input = {
        type: 'file', style: { display: 'none' },
        onChange: function (event) {
          var files = Array.from(event.target.files || [])
          event.target.value = ''
          if (files.length) run(importSkin(files, kind), 'skin.imported', true)
        },
      }
      if (kind === 'folder') input.ref = function (node) { if (node) node.webkitdirectory = true }
      else input.accept = kind === 'image' ? '.png,.webp,.gif' : '.zip,application/zip'
      return h('span', null,
        h('input', input),
        action(t('skin.' + kind), 'import-' + kind,
          function (event) { event.currentTarget.previousElementSibling.click() })
      )
    }
    function guide(keys) {
      return h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: '4px' } },
        keys.map(function (key) { return h('span', { key: key }, t('pose.' + key), ' ', h('code', null, key)) }))
    }
    return h('div', { style: STACK },
      h('details',{className:'dp-maker',name:'dp-import',open:true},h('summary',null,t('import.existing')),
      h('div',{style:{...STACK,marginTop:12}},
      h('div', { className:'dp-single' }, picker('image'), h('span', { style: SECONDARY }, t('skin.single'))),
      h('div', { style: PRIMARY }, t('skin.pack')),
      h('div', { style: SECONDARY }, t('skin.importHint')),
      h('div', { style: Object.assign({}, ROW, { flexWrap: 'wrap' }) }, picker('folder'), picker('zip'),
        h('a', { href: routeBase() + '/skins/template.zip', download: 'my-pet.zip', style: { fontSize: '12px' } }, t('skin.template'))),
      h('details', { style: SECONDARY },
        h('summary', { style: { cursor: 'pointer' } }, t('skin.guide')),
        h('div', { style: Object.assign({}, STACK, { padding: '8px 0', lineHeight: 1.6 }) },
          t('skin.steps'), h('strong', null, t('skin.required')), guide(BASE_POSES),
          h('strong', null, t('skin.optional')), guide(EXTRA_POSES),
          h('code', { style: { overflowWrap: 'anywhere' } }, '"reading": { "body": "reading.png" }'))),
      h('span', { style: SECONDARY }, t('skin.limits')))),
      h(SkinMaker, { t, creation, catalog, installed, busy, install: zip => run(importSkin([zip], 'zip'), 'skin.imported', true) }),
      snapshot.busy ? h('span', { style: SECONDARY }, t('skin.importing')) : null
    )
  }

  return h('div', { style: STACK },
    h(SettingsSearch,{t,show,openMaker,busy:!!snapshot.busy}),
    h('div', { className:'dp-tabs',role:'group','aria-label':t('skin.label') },
      h('button',{type:'button','aria-pressed':inSkins,'data-action':'tab-skins',disabled:!!snapshot.busy,
        onClick:()=>{ if (!inSkins) show(lastSection.current,false) }},glyph('skin'),t('skin.center')),
      h('button',{type:'button','aria-pressed':!inSkins,'data-action':'tab-preferences',disabled:!!snapshot.busy,
        onClick:()=>show('preferences',false)},glyph('display'),t('skin.preferences'))),
    inSkins && h('div',{className:'dp-sections',role:'group','aria-label':t('skin.sections')},
      ['installed','store','import','mine'].map(key=>
        h('button',{key,type:'button','aria-pressed':key===tab[0],'data-action':'tab-'+key,
          disabled:!!snapshot.busy,onClick:()=>show(key,false),'aria-label':t('skin.'+key)},
          ['mine','store'].includes(key) ? h('span',null,
            h('span',{className:'dp-long'},t('skin.'+key)),h('span',{className:'dp-short'},t('nav.'+key))) : t('skin.'+key),
          key==='store' && updates.length>0 && h('span',{className:'dp-count'},updates.length))),
      ['installed','store'].includes(tab[0]) && h('button',{type:'button','data-action':'refresh-skins',
        title:t('skin.refreshHint'),'aria-label':t(snapshot.refreshing?'skin.loading':'skin.refresh'),
        disabled:busy,'aria-busy':!!snapshot.refreshing,onClick:()=>show(tab[0],true)},glyph('refresh'),h('span',null,t(snapshot.refreshing?'skin.loading':'skin.refresh')))),
    settings.updateAlerts && tab[0]==='installed' && updates.length>0 && action(t('v.new')+' · '+updates.length,'show-updates',()=>{resetStore('updates');show('store',false)}),
    tab[0]==='store' && snapshot.refreshing && !catalog.length && h('div',{className:'dp-loading',role:'status'},t('skin.loading')),
    ['installed','store','mine'].includes(tab[0]) && !snapshot.refreshing && (snapshot.error || snapshot.offline) &&
      h('div',{className:'dp-warning',role:'status'},t(catalog.length?'skin.cached':'skin.offline')),
    feedback(),
    tab[0] === 'preferences' ? null : tab[0] === 'installed' ? installedPanel() : tab[0] === 'store' ? storePanel() :
      tab[0] === 'mine' ? h(Contributions,{t,catalog,installed,label:skinText,create:()=>show('import',false)}) : importPanel()
  )
}

export function makeSettingsSection(t, subscribeLocale) {
  return function PetSettings() {
    var snapshot = useSnapshot(['settings','notifyOffline','notifyError','pauseUntil','speechScope','speechTest','unsaved','hide','desktopId','desktopPending','desktopError'])
    const tab = React.useState('installed')
    function testSpeech(lang) {
      const { settings:{skin}, speechScope } = store.get()
      store.put({ speechTest: { speechScope, text: phrase(skinMeta(skin), 'hello', lang), until: Date.now() + 3400 } })
    }
    var sizePair = React.useState(snapshot.settings.size)
    var size = sizePair[0]
    var setSize = sizePair[1]
    var stored = snapshot.settings.size
    var labelTick = React.useState(0)
    var refreshLabels = labelTick[1]
    var notifyMsgPair = React.useState('')
    var notifyMsg = notifyMsgPair[0]
    var setNotifyMsg = notifyMsgPair[1]

    React.useEffect(function () {
      setSize(stored)
    }, [stored])

    React.useEffect(function () {
      if (typeof subscribeLocale !== 'function') return undefined
      return subscribeLocale(function () {
        refreshLabels(function (value) { return value + 1 })
      })
    }, [])

    var thresholds = normalizeThresholds(snapshot.settings.thresholds)

    const [edit,setEdit]=React.useState(null)
    function limits(field) {
      if(field==='full')return [1,thresholds.anxious-1]
      if(field==='anxious')return [thresholds.full+1,thresholds.critical-1]
      return [thresholds.anxious+1,99]
    }
    function valid(field,value){
      const [min,max]=limits(field)
      return /^\d{1,2}$/.test(value) && Number(value)>=min && Number(value)<=max
    }
    function finishThreshold(field,value) {
      if(valid(field,value) && Number(value)!==thresholds[field]){
        writeSettings({thresholds:{...thresholds,[field]:Number(value)}})
      }
      setEdit(null)
    }
    const invalid=edit && !valid(edit.field,edit.value)
    const settings = snapshot.settings
    function button(action, label, onClick) {
      return h('button', { type: 'button', 'data-action': action, onClick }, t(label))
    }
    function toggle(key, label = key + '.label', hint = key + '.hint', extra = null) {
      const name = t(label)
      const paused=pausedByFocus(settings,key)
      return h('div', { key, className: 'dp-item' },
        h('label', { className: 'dp-toggle', 'data-paused':paused || undefined },
          h('span', null, h('span', { className: 'dp-caption' }, name),
            paused && h('span',{className:'dp-pause'},t('mode.paused')),
            hint && h('span', { className: 'dp-note' }, t(hint))),
          h('input', { type: 'checkbox', role: 'switch', 'aria-label': name, 'data-setting': key,
            disabled:paused, checked: settings[key], onChange: event => {
              const checked = event.target.checked
              writeSettings(key === 'snapToSurface' && checked ? { snapToSurface: true, x: null, y: null } : { [key]: checked })
              if (key === 'notifyOnComplete'){
                setNotifyMsg('')
                store.put({notifyError:null})
                if(checked)Promise.resolve(requestNotificationPermission()).then(()=>refreshLabels(n=>n+1))
              }
              if (key === 'chatter' && checked) testSpeech()
            } })),
        extra)
    }
    const access=notificationAccess()
    const notices=[snapshot.notifyOffline && t('notify.offline'),snapshot.notifyError,notifyMsg,
      access.hint && t(access.hint)].filter(Boolean)
    const summaries={
      display:size+' px',
      placement:t('place.'+placement(snapshot))+(settings.passThrough?' · '+t('passThrough.label'):''),
      behavior:snapshot.pauseUntil?t('hub.paused')+' '+new Date(snapshot.pauseUntil).toLocaleTimeString():t(settings.basicMode?'basicMode.label':settings.focusMode?'focusMode.label':settings.chatter?'prefs.bubblesOn':'prefs.bubblesOff'),
      motion:t(settings.basicMode?'prefs.still':'motion.'+(settings.animations?settings.motionStyle:'still')),
      notifications:t(!settings.notifyOnComplete?'prefs.notifyOff':access.hint?access.label:settings.notifyWhenFocused?'prefs.notifyAll':'prefs.notifyAway')
    }
    function group(key, action, ...items) {
      return h('details', { key, className:'dp-group', name:'dp-preferences','data-group':key,open:key==='display',
        onToggle:e=>{
          const el=e.currentTarget
          if(el.open && el.getBoundingClientRect().top<0)el.querySelector('summary')?.scrollIntoView({block:'nearest'})
        }},
        h('summary',null,heading(key,t('group.'+key)),summaries[key] && h('span',{className:'dp-note'},summaries[key])),
        h('div', { className:'dp-panel' },...items,
          action && h('div',{className:'dp-group-action'},action)))
    }
    const currentSkin = skinMeta(settings.skin)
    const tools = !behavior(settings,'chatter') ? ()=>h('div',{className:'dp-actions dp-bubble-state'},
      h('span',{className:'dp-note'},t(snapshot.pauseUntil?'hub.paused':settings.basicMode?'lines.basic':settings.focusMode?'lines.focus':'lines.off')),
      !snapshot.pauseUntil && !settings.basicMode && !settings.focusMode && button('enable-bubbles','lines.enable',()=>{
        writeSettings({chatter:true})
        testSpeech()
      })) : (lang => h('div', { className: 'dp-actions', role: 'status' },
      button('test-speech', 'chatter.test', () => testSpeech(lang)),
      h(Speech, { key:snapshot.speechScope, speechScope:snapshot.speechScope, inline: true, skin: currentSkin, sample: snapshot.speechTest })))
    const { full, anxious, critical } = thresholds
    return h('div', { className: 'dpet-settings' },
      h('style', null, settingsCSS),
      snapshot.unsaved && h('div', { className: 'dp-head dp-unsaved', role: 'alert' },
        h('span', null, t('v.temporary')),
        button('retry-settings', 'prefs.retry', () => writeSettings({}))),
      snapshot.hide && h('div',{className:'dp-feedback dp-head',role:'status'},
        h('span',null,snapshot.hide.until?t('ui.hiddenUntil',{time:new Date(snapshot.hide.until).toLocaleTimeString()}):t('v.session')),
        button('show-pet','v.show',()=>store.put({hide:null}))),
      h(SkinPicker, { t, tab, tools, toggle, current: normalizeSkin(settings.skin) }),
      tab[0] === 'preferences' && h('div', { className: 'dp-settings-body' },
        h(VoiceSetup,{t,skin:settings.skin,key:settings.skin,preferences:true}),
        h('div',{className:'dp-note dp-scope'},t('prefs.scope')),
        group('display', null,
          h('label', { className: 'dp-item dp-size' },
            h('span', { className: 'dp-caption' }, t('size.label')),
            h('input', { type: 'range', min: SIZE_MIN, max: SIZE_MAX, step: 4, value: size,
              'aria-label': t('size.label'), 'aria-valuetext': size + ' px',
              onChange: event => {
                const next = clampSize(Number(event.target.value))
                setSize(next)
                writeSettings({ size: next })
              } }),
            h('output', null, size + ' px')),
          size>256 && h('p',{className:'dp-item dp-note'},t('stage.size')),
          h('details', {className: 'dp-item dp-thresholds' },
            h('summary', null, t('thresholds.label')),
            h('p',{className:'dp-note'},t('thresholds.hint')),
            h('div', { className: 'dp-fields' }, ['full', 'anxious', 'critical'].map(field =>
              h('label', { key: field, className: 'dp-field' },
                h('span', null, t('thresholds.' + field)),
                h('input', { type: 'number', min:limits(field)[0],max:limits(field)[1],step:1,inputMode:'numeric',value:edit?.field===field?edit.value:thresholds[field],
                  'data-threshold': field, 'aria-label': t('thresholds.' + field),
                  'aria-invalid':!!invalid && edit.field===field,
                  onChange:e=>setEdit({field,value:e.target.value}),
                  onBlur:e=>finishThreshold(field,e.target.value),
                  onKeyDown:e=>{
                    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();setEdit(null)}
                    if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur()}
                  } }), '%'))),
            invalid && h('div',{className:'dp-note dp-invalid',role:'status'},t('thresholds.range',{
              name:t('thresholds.'+edit.field),min:limits(edit.field)[0],max:limits(edit.field)[1]})),
            h('div', { className: 'dp-meter', 'aria-hidden': true },
              [full, anxious - full, critical - anxious, 100 - critical].map((width, i) =>
                h('span', { key: i, style: { flex: width, background: ['#46b99c','#6585ec','#e9ae50','#eb787c'][i] } }))),
            h('div', { className: 'dp-head' },
              h('span', { className: 'dp-note' }, t('thresholds.summary', {
                calmMax: full - 1, full, fullMax: anxious - 1, anxious, anxiousMax: critical - 1, critical,
              })),
              button('reset-thresholds', 'thresholds.reset', () => {setEdit(null);writeSettings({ thresholds: DEFAULT_THRESHOLDS })})))),
        group('placement', !snapshot.desktopId && button('reset-position', 'position.reset', () => {
          writeSettings({ x: null, y: null })
          store.put({ resetPosition: (store.get().resetPosition || 0) + 1 })
        }),
          h('label',{className:'dp-item dp-motion'},
            h('span',null,h('span',{className:'dp-caption'},t('place.title')),
              h('span',{className:'dp-note'},t(snapshot.desktopPending?'place.opening':'place.'+placement(snapshot)+'Hint'))),
            h('select',{'data-setting':'placement',value:placement(snapshot),disabled:!!snapshot.desktopPending,
              onChange:e=>place(e.target.value)},['composer','free','desktop'].map(k=>h('option',{key:k,value:k},t('place.'+k))))),
          snapshot.desktopError && h('div',{className:'dp-item dp-warning',role:'alert'},t(snapshot.desktopError)),
          !snapshot.desktopId && settings.snapToSurface && behavior(settings, 'animations') && toggle('physicsMotion'),
          !snapshot.desktopId && toggle('passThrough'),!snapshot.desktopId && toggle('quickMenu')),
        group('behavior', behavior(settings,'chatter') && button('test-bubble-here','chatter.test',()=>testSpeech()),
          snapshot.pauseUntil && h('div',{className:'dp-head dp-item'},t('hub.paused')+' · '+new Date(snapshot.pauseUntil).toLocaleTimeString(),
            button('end-pause','hub.resume',()=>store.put({pauseUntil:null}))),
          toggle('basicMode'),
          !settings.basicMode && toggle('focusMode','focusMode.label','focusMode.hint',
            settings.focusMode && h('div',{className:'dp-note'},t('mode.saved'))),
          ...(!settings.basicMode ? ['chatter','autonomous','pointerReaction','nap'].map(key=>toggle(key)) : []),
          !settings.basicMode && !settings.focusMode && (settings.chatter || settings.autonomous) && toggle('dayCycle')),
        settings.basicMode ? group('motion',null,h('p',{className:'dp-note dp-item'},t('prefs.motionHint'))) : group('motion',null,
          h('label', {className:'dp-item dp-motion'},
            h('span', null, h('span',{className:'dp-caption'},t('animations.label')),
              h('span',{className:'dp-note'},t('animations.hint'))),
            h('select', { 'data-setting':'motionStyle', value:settings.animations ? settings.motionStyle : 'still',
              onChange:e => writeSettings(e.target.value === 'still' ? {animations:false} :
                {animations:true,motionStyle:e.target.value}) },
              ['still','gentle','lively'].map(value=>h('option',{key:value,value},t('motion.'+value))))),
          settings.animations && toggle('decorations'),
          settings.animations && toggle('routines')),
        group('notifications', settings.notifyOnComplete && button('test-notify', 'notify.test',
          () => sendTestNotification(t, setNotifyMsg)),
          toggle('notifyOnComplete', 'notify.label', 'notify.hint'),
          settings.notifyOnComplete && toggle('notifyWhenFocused', 'notify.whenFocused', 'notify.notViewing'),
          settings.notifyOnComplete && notices.length>0 &&
            h('div', { className: 'dp-item', role: 'status' },
              [...new Set(notices)].map((text, i) =>
                text && h('span', { className: 'dp-note', key: i }, text)))),
        group('tools',null,toggle('companionStats','hub.stats','hub.statsHint',h(Stats,{key:settings.skin,id:settings.skin,name:skinText(currentSkin?.name)||settings.skin,t,enabled:settings.companionStats})),h(Maintenance,{t,skinText,openInstalled:()=>tab[1]('installed')}))))
  }
}
