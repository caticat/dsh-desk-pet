import { React, h, services } from './runtime.js'
import { writeSettings } from './state.js'
import { Bubble, preset } from './personality.js'

import { normalizeSpeech, speechEvents } from '../../actions.js'

export function localSpeech(skin, lines) {
  const out = {}
  for (const lang of ['zh','en']) {
    out[lang] = { ...skin.speech?.[lang] }
    for (const event of speechEvents) {
      const custom = lines[skin.id + ':' + lang + ':' + event]?.trim()
      if (custom) out[lang][event] = custom
    }
  }
  return normalizeSpeech(out)
}

export function LineEditor({ skin, name, settings, t, draft, onEdit, tools }) {
  const [language, setLanguage] = React.useState('')
  const [example, setExample] = React.useState('')
  const lang = language || services.language()
  const prefix = skin.id + ':' + lang + ':'
  const custom = key => draft ? [].concat(draft[lang]?.[key] || '').join('\n') : settings.lines[prefix + key] || ''
  const idle = speechEvents.slice(5)
  const modified = speechEvents.some(key=>custom(key).trim())
  function reset() {
    if (draft) return onEdit({ ...draft, [lang]:{} })
    writeSettings({ lines:Object.fromEntries(Object.entries(settings.lines).filter(([key]) => !key.startsWith(prefix))) })
  }

  function change(key, value) {
    if (draft) return onEdit({ ...draft,[lang]:{ ...draft[lang],[key]:value.split('\n').slice(0,5).map(line=>line.slice(0,32)) } })
    const lines = { ...settings.lines }
    if (value.trim()) lines[prefix + key] = value.slice(0, 32)
    else delete lines[prefix + key]
    writeSettings({ lines })
  }

  function row(key) {
    const title = t((['hello', 'peek', 'stretch'].includes(key) ? 'lines.' : 'pose.') + key)
    const id = 'dpet-line-' + key
    return h('div', { key },
      h('div', { className: 'dp-line' },
        h('label', { htmlFor: id }, title),
        h(draft ? 'textarea' : 'input', { id, type: draft ? undefined : 'text', rows:draft ? 2 : undefined, lang, maxLength: draft ? 164 : 32, 'data-line': key,
          placeholder: preset(skin, key, lang), value: custom(key),
          onChange: event => change(key, event.target.value) }),
        h('button', { type: 'button', 'data-preview-line': key, 'aria-pressed': example === key,
          'aria-label': t('lines.preview') + ' · ' + title,
          onClick: () => setExample(example === key ? '' : key) }, t('lines.preview'))),
      !draft && Array.isArray(skin.speech?.[lang]?.[key]) && h('small',{className:'dp-note'},skin.speech[lang][key].join(' · ')),
      example === key && h('div', { className: 'dp-example', role: 'status', lang },
        h(Bubble, { text: custom(key).trim().split('\n')[0] || preset(skin, key, lang) })))
  }

  return h('details', { className: 'dp-lines' },
    h('summary', null, t('lines.title') + ' · ' + name),
    h('span', { className: 'dp-note' }, t(draft ? 'lines.packHint' : 'lines.hint')),
    tools,
    h('div', { className: 'dp-head' },
      h('select', { value: lang, 'aria-label': t('lines.language'), 'data-action': 'line-language',
        onChange: event => setLanguage(event.target.value) },
        h('option', { value: 'zh' }, '中文'), h('option', { value: 'en' }, 'English')),
      h('button', { type: 'button', 'data-action': 'reset-lines', disabled: !modified,
        onClick: reset }, t('lines.reset'))),
    h('div', { className: 'dp-note' }, t('lines.interaction')),
    speechEvents.slice(0,5).map(row),
    idle.length > 0 && h('div', { className: 'dp-note' }, t('lines.idle')),
    idle.map(row))
}
