import { LineEditor } from './line-editor.js'
import { Submission } from './community.js'
import { React, h } from './runtime.js'
import { poseKeys, actions, normalizeSpeech } from '../../actions.js'
import { makeSkinPack } from '../../skin-pack.js'

export function SkinMaker({ t, busy, install, catalog }) {
  const [draft,setDraft] = React.useState({})
  const [submission,setSubmission] = React.useState(null)
  const [meta, setMeta] = React.useState({ id: '', zh: '', en: '', personality: 'playful' })
  const [art, setArt] = React.useState({})
  const [error, setError] = React.useState('')
  const [working, setWorking] = React.useState(false)
  React.useEffect(()=>setSubmission(null),[art,meta,draft])
  const urls = React.useRef(new Set())
  React.useEffect(() => () => {
    for (const url of urls.current) URL.revokeObjectURL(url)
    urls.current.clear()
  }, [])
  const locked = busy || working
  function remove(key) {
    const copy = { ...art }
    URL.revokeObjectURL(copy[key].url)
    urls.current.delete(copy[key].url)
    delete copy[key]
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
      if (art[key]) remove(key)
      setArt({ ...art, [key]: { file, url, size } })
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
    setWorking(true)
    setError('')
    try {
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
      setError(['maker.need','skin.limits','skin.badId','maker.format'].includes(err.message) ? err.message : 'maker.error')
    } finally {
      setWorking(false)
    }
  }
  return h('details', { className: 'dp-maker' },
    h('summary', null, t('maker.title')),
    h('p', { className: 'dp-note' }, t('maker.hint')),
    h('div', { className: 'dp-maker-meta' },
      ['id','zh','en'].map(key => h('label', { key }, key === 'id' ? 'ID' : t('maker.' + key),
        h('input', { type: 'text', maxLength: 48, value: meta[key], disabled: locked,
          placeholder: key === 'id' ? 'my-pet' : '', onChange: e => setMeta({ ...meta, [key]: e.target.value }) }))),
      h('label', null, t('profile.title'), h('select', { value: meta.personality, disabled: locked,
        onChange: e => setMeta({ ...meta, personality: e.target.value }) },
        ['playful','focused','quiet'].map(value => h('option', { key: value, value }, t('profile.' + value)))))),
    h('div', { className: 'dp-maker-grid' }, poseKeys.map(key => {
      const title = t('pose.' + key)
      const image = art[key] || art[actions[key].fallback] || art['idle-calm']
      return h('div', { key },
        h('button', { type: 'button', disabled: locked, 'data-make': key,
          'aria-label': t('maker.add') + ' · ' + title,
          onClick: e => e.currentTarget.nextElementSibling.click() },
          image ? h('img', { src: image.url, alt: '', width: 60, height: 60, style: { opacity: art[key] ? 1 : .35 } }) :
            h('span', { style: { lineHeight: '60px', fontSize: 21 } }, '+'),
          title + (key === 'idle-calm' ? ' *' : '')),
        h('input', { type: 'file', hidden: true, accept: '.png,.webp,.gif', onChange: e => {
          choose(key, e.target.files?.[0])
          e.target.value = ''
        } }),
        art[key] && h('button', { type: 'button', disabled: locked, 'aria-label': t('maker.clear') + ' · ' + title,
          onClick: () => remove(key) }, '×'))
    })),
    h(LineEditor,{skin:{id:'',motion:{personality:meta.personality}},name:meta.zh || meta.en || meta.id || t('maker.title'),draft,onEdit:setDraft,t}),
    h('div', { className: 'dp-actions' },
      h('button',{type:'button',disabled:locked,'data-action':'maker-submit',onClick:()=>build('submit')},t('sub.open')),
      h('span', null, Object.keys(art).length + ' / 16'),
      h('button', { type: 'button', disabled: locked, 'data-action': 'maker-export', onClick: () => build(true) }, t('maker.export')),
      h('button', { type: 'button', disabled: locked, 'data-action': 'maker-install', onClick: () => build(false) }, t('maker.install'))),
    submission && h(Submission,{skin:{id:meta.id,name:{zh:meta.zh,en:meta.en},speech:normalizeSpeech(draft)},
      pack:submission,preview:art['idle-calm']?.url,t,catalog}),
    error && h('span', { role: 'alert', className: 'dp-note' }, t(error)))
}
