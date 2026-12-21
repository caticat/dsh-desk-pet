import { React, h, services } from './runtime.js'
import { limitLines, writeSettings } from './state.js'
import { Bubble, preset, customLines } from './personality.js'

import { normalizeSpeech, speechEvents } from '../../actions.js'

export function localSpeech(skin, lines) {
  const out = {}
  for (const lang of ['zh','en']) {
    out[lang] = { ...skin.speech?.[lang] }
    for (const event of speechEvents) {
      const custom = customLines(lines[skin.id + ':' + lang + ':' + event])
      if (custom.length) out[lang][event] = custom.length === 1 ? custom[0] : custom
    }
  }
  return normalizeSpeech(out)
}

export function LineEditor({ skin, name, settings, t, draft, onEdit, tools }) {
  const [language, setLanguage] = React.useState('')
  const [example, setExample] = React.useState('')
  const [limited, setLimited] = React.useState('')
  const [undo, setUndo] = React.useState(null)
  const lang = language || services.language()
  const prefix = skin.id + ':' + lang + ':'
  const custom = key => draft ? [].concat(draft[lang]?.[key] || '').join('\n') : settings.lines[prefix + key] || ''
  const idle = speechEvents.slice(5)
  const modified = speechEvents.some(key=>custom(key).trim())
  function reset() {
    setLimited('')
    setUndo({prefix, values: draft ? draft[lang] : Object.fromEntries(Object.entries(settings.lines).filter(([key]) => key.startsWith(prefix)))})
    if (draft) return onEdit({ ...draft, [lang]:{} })
    writeSettings({ lines:Object.fromEntries(Object.entries(settings.lines).filter(([key]) => !key.startsWith(prefix))) })
  }

  function restore() {
    if (draft) onEdit({ ...draft, [lang]:undo.values })
    else writeSettings({ lines: { ...settings.lines, ...undo.values } })
    setUndo(null)
  }

  function change(key, input) {
    setUndo(null)
    const value = limitLines(input)
    setLimited(input === value ? '' : prefix + key)
    if (draft) return onEdit({ ...draft,[lang]:{ ...draft[lang],[key]:value.split('\n') } })
    const lines = { ...settings.lines }
    if (value) lines[prefix + key] = value
    else delete lines[prefix + key]
    writeSettings({ lines })
  }

  function row(key) {
    const title = t((['hello', 'peek', 'stretch'].includes(key) ? 'lines.' : 'pose.') + key)
    const id = 'dpet-line-' + key
    const enabled=draft||(!settings.basicMode && settings.animations && settings.routines && !settings.defaultActions[skin.id] && !settings.poseOverrides[skin.id]?.[key])
    const sets=(enabled && skin.motion?.reactions?.[key]||[]).map(row=>row[lang]).filter(Boolean)
    const samples=custom(key).trim() && !draft?customLines(custom(key)):
      [...new Set([...sets,...(custom(key).trim()?customLines(custom(key)):[].concat(skin.speech?.[lang]?.[key]||preset(skin,key,lang)))])]
    return h('div', { key },
      h('div', { className: 'dp-line' },
        h('label', { htmlFor: id }, title),
        h('textarea', { id, rows: draft ? 2 : custom(key).split('\n').length, lang, 'data-line': key,
          placeholder: preset(skin, key, lang), value: custom(key),
          onChange: event => change(key, event.target.value) }),
        h('button', { type: 'button', 'data-preview-line': key, 'aria-pressed': example === key,
          'aria-label': t('lines.preview') + ' · ' + title,
          onClick: () => setExample(example === key ? '' : key) }, t('lines.preview'))),
      limited === prefix + key && h('small',{ role:'status', className:'dp-note', 'data-limit':key },t('lines.limited')),
      example === key && h('div', { className: 'dp-example', role: 'status', lang },
        sets.length>0 && h('div',{className:'dp-note'},t(!draft && custom(key).trim()?'hub.localWins':'hub.setWins')),
        samples
          .map((text, index) => h(Bubble, { key:index, text }))))
  }

  return h('details', { name:draft?'dp-making':'dp-installed',className: 'dp-lines' },
    h('summary', null, draft ? t('lines.title') + ' · ' + name : t('lines.title')),
    h('span', { className: 'dp-note' }, t(draft ? 'lines.packHint' : 'lines.hint')),
    tools && tools(lang),
    h('div', { className: 'dp-head' },
      h('select', { value: lang, 'aria-label': t('lines.language'), 'data-action': 'line-language',
        onChange: event => setLanguage(event.target.value) },
        h('option', { value: 'zh' }, '中文'), h('option', { value: 'en' }, 'English')),
      undo?.prefix === prefix && !modified ? h('button',{type:'button','data-action':'undo-lines',onClick:restore},t('lines.undo')) :
      h('button', { type: 'button', 'data-action': 'reset-lines', disabled: !modified,
        onClick: reset }, t('lines.reset'))),
    h('div', { className: 'dp-note' }, t('lines.interaction')),
    speechEvents.slice(0,5).map(row),
    idle.length > 0 && h('div', { className: 'dp-note' }, t('lines.idle')),
    idle.map(row))
}
