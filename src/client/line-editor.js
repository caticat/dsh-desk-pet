import { React, h, services } from './runtime.js'
import { writeSettings } from './state.js'
import { Bubble, personality, preset } from './personality.js'

export function LineEditor({ skin, name, settings, t }) {
  const [language, setLanguage] = React.useState('')
  const [example, setExample] = React.useState('')
  const lang = language || services.language()
  const prefix = settings.skin + ':' + lang + ':'
  const custom = key => settings.lines[prefix + key] || ''
  const defaults = skin?.id === 'slime' ? ['stretch', 'peek'] : personality(skin).choices
  const idle = (skin?.motion?.pastimes || defaults).filter(key =>
    key === 'stretch' || key === 'peek' || skin?.poses?.[key]?.body)
  const modified = Object.keys(settings.lines).some(key => key.startsWith(prefix))

  function change(key, value) {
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
        h('input', { id, type: 'text', lang, maxLength: 32, 'data-line': key,
          placeholder: preset(skin, key, lang), value: custom(key),
          onChange: event => change(key, event.target.value) }),
        h('button', { type: 'button', 'data-preview-line': key, 'aria-pressed': example === key,
          'aria-label': t('lines.preview') + ' · ' + title,
          onClick: () => setExample(example === key ? '' : key) }, t('lines.preview'))),
      example === key && h('div', { className: 'dp-example', role: 'status', lang },
        h(Bubble, { text: custom(key).trim() || preset(skin, key, lang) })))
  }

  return h('details', { className: 'dp-lines' },
    h('summary', null, t('lines.title') + ' · ' + name),
    h('span', { className: 'dp-note' }, t('lines.hint')),
    h('div', { className: 'dp-head' },
      h('select', { value: lang, 'aria-label': t('lines.language'), 'data-action': 'line-language',
        onChange: event => setLanguage(event.target.value) },
        h('option', { value: 'zh' }, '中文'), h('option', { value: 'en' }, 'English')),
      h('button', { type: 'button', 'data-action': 'reset-lines', disabled: !modified,
        onClick: () => writeSettings({ lines: Object.fromEntries(
          Object.entries(settings.lines).filter(([key]) => !key.startsWith(prefix))) }) }, t('lines.reset'))),
    h('div', { className: 'dp-note' }, t('lines.interaction')),
    ['hello', 'petted', 'waiting', 'celebrating', 'error'].map(row),
    idle.length > 0 && h('div', { className: 'dp-note' }, t('lines.idle')),
    idle.map(row))
}
