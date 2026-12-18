import { Speech } from './personality.js'
import { PosePreview } from './preview.js'
import { required as BASE_POSES, optionalPoses as EXTRA_POSES } from '../../actions.js'
import { React, h, services } from './runtime.js'
import { store, behavior, behaviorDefaults, SIZE_MIN, SIZE_MAX, DEFAULT_THRESHOLDS, normalizeSkin, normalizeThresholds, clampSize, writeSettings, useSnapshot } from './state.js'
import { skinMeta, BUILTIN_SKINS, routeBase, mountPath, loadSkins, downloadSkin, importError, importSkin, removeSkin, useSkins } from './skins.js'
import { PetArt } from './artwork.js'
import { requestNotificationPermission, sendTestNotification } from './notifications.js'

var STACK = { display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '520px' }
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
var THRESHOLD_ROW = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '12px',
}
var THRESHOLD_ITEM = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
}
var SKIN_GRID = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(116px, 100%), 1fr))',
  gap: '10px',
}
var SKIN_CARD = {
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '5px',
  padding: '8px 5px',
  borderRadius: '10px',
  border: '1px solid var(--dsw-alias-border-l1)',
  background: 'var(--dsw-alias-bg-layer-2)',
  textAlign: 'left',
  cursor: 'pointer',
  color: 'var(--dsw-alias-label-primary)',
}
var SKIN_THUMB = {
  width: '100%',
  height: '88px',
  borderRadius: '8px',
  background: 'var(--dsw-alias-bg-layer-1)',
  objectFit: 'contain',
  imageRendering: 'auto',
}
var SKIN_ACTION = {
  fontSize: '11px',
  padding: '2px 8px',
  borderRadius: '6px',
  border: '1px solid var(--dsw-alias-border-l1)',
  background: 'transparent',
  color: 'var(--dsw-alias-label-secondary)',
  cursor: 'pointer',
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
    return h('span', { style: Object.assign({}, SECONDARY, { lineHeight: '88px' }) }, props.unavailable)
  }
  return h('img', {
    src: props.src, alt: '', style: SKIN_THUMB, draggable: false,
    onError: function () { failed[1](true) },
  })
}

function SkinPicker(props) {
  var t = props.t
  var snapshot = useSkins()
  var tab = React.useState('installed')
  var notice = React.useState('')
  var refresh = React.useState(0)
  var installed = snapshot.list || BUILTIN_SKINS
  var catalog = snapshot.catalog || []
  const [query, setQuery] = React.useState('')
  const [filter, setFilter] = React.useState('all')
  const byId = new Map(installed.map(skin => [skin.id, skin]))
  const updates = catalog.filter(item => item.update && byId.has(item.id))
  const visible = catalog.filter(item => {
    if (filter === 'updates' && !updates.includes(item)) return false
    if (filter === 'available' && byId.has(item.id)) return false
    const names = [item.id, skinText(item.name), item.name?.zh, item.name?.en]
    return names.join(' ').toLowerCase().includes(query.trim().toLowerCase())
  })
  var busy = !!snapshot.busy || snapshot.refreshing
  var nameStyle = { fontSize: '12px', textAlign: 'center', overflowWrap: 'anywhere' }

  React.useEffect(function () { loadSkins() }, [])

  function show(section, force) {
    notice[1]('')
    tab[1](section)
    refresh[1](refresh[0] + 1)
    if (section === 'store') loadSkins(force ? '?refresh=1' : '?store=1')
    else if (section === 'installed') loadSkins()
  }

  function run(promise, okKey, selectInstalled) {
    notice[1]('')
    promise.then(function () {
      if (selectInstalled) tab[1]('installed')
      notice[1](t(okKey))
    }).catch(function (error) {
      var message = String(error.message || error)
      notice[1](t('skin.error') + ' · ' + importError(message, t))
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
      type: 'button', style: Object.assign({}, SKIN_ACTION, {
        fontSize: '12px', padding: '5px 10px', cursor: busy ? 'wait' : 'pointer',
      }),
      'data-action': key, 'data-skin': id, disabled: !!busy, onClick: onClick,
    }, label)
  }

  function installedPanel() {
    return h('div', { style: STACK },
      h('div', { style: SKIN_GRID }, installed.map(function (skin) {
        var active = skin.id === props.current
        return h('button', {
          key: skin.id, type: 'button', 'data-skin': skin.id,
          'data-skin-active': active ? 'true' : 'false', 'aria-pressed': active,
          title: skinText(skin.description),
          style: Object.assign({}, SKIN_CARD, active
            ? { borderColor: 'var(--dsw-alias-brand-primary, #4d6bfe)', boxShadow: '0 0 0 1px var(--dsw-alias-brand-primary, #4d6bfe)' }
            : null),
          onClick: function () { writeSettings({ skin: normalizeSkin(skin.id) }) },
        },
          preview(skin, skin.thumbUrl),
          h('span', { style: nameStyle }, skinText(skin.name)),
          h('span', { style: SECONDARY }, active ? t('skin.active') : t(skin.builtin ? 'skin.builtin' : (skin.fromStore ? 'skin.downloadedLabel' : 'skin.local')))
        )
      })),
      h(PosePreview, { current: props.current, t, skins: installed.map(skin => ({ ...skin, label: skinText(skin.name) })) }),
      installed.filter(function (skin) { return !skin.builtin }).map(function (skin) {
        return h('div', { key: skin.id, style: ROW },
          h('span', { style: SECONDARY }, skinText(skin.name) + (skin.version ? ' · v' + skin.version : '')),
          action(t('skin.remove'), 'remove-skin', function () {
            run(removeSkin(skin.id), 'skin.removed')
          }, skin.id)
        )
      })
    )
  }

  function storePanel() {
    return h('div', { style: STACK },
      snapshot.offline ? h('span', { style: SECONDARY }, t('skin.cached')) : null,
      h('div', { style: { ...ROW, flexWrap: 'wrap' } },
        h('input', { type: 'search', placeholder: t('skin.search'), 'aria-label': t('skin.search'),
          'data-action': 'store-search', value: query, style: { ...NUM_INPUT, width: 'auto', minWidth: 100, flex: 1 },
          onChange: event => setQuery(event.target.value) }),
        h('select', { 'aria-label': t('skin.filter'), 'data-action': 'store-filter', value: filter,
          style: { ...NUM_INPUT, width: 'auto' }, onChange: event => setFilter(event.target.value) },
          ['all', 'available', 'updates'].map(key => h('option', { key, value: key },
            t('skin.' + key) + (key === 'updates' ? ' (' + updates.length + ')' : ''))))),
      !visible.length && !busy && h('div', { style: ROW, role: 'status' }, t('skin.empty'),
        (query || filter !== 'all') && action(t('skin.reset'), 'store-reset', () => { setQuery(''); setFilter('all') })),
      h('div', { style: SKIN_GRID }, visible.map(function (item) {
        var exists = byId.get(item.id)
        var updating = exists && item.update
        return h('div', {
          key: item.id, 'data-catalog-skin': item.id,
          style: Object.assign({}, SKIN_CARD, { cursor: 'default' }),
          title: skinText(item.description),
        },
          preview(item, mountPath(item.preview)),
          h('span', { style: nameStyle }, skinText(item.name)),
          item.version ? h('span', { style: SECONDARY },
            (updating && exists.version && !item.repair ? 'v' + exists.version + ' → ' : '') + 'v' + item.version) : null,
          exists && !updating ? h('span', { style: SECONDARY }, t('skin.installed')) :
            action(snapshot.busy === item.id ? t('skin.downloading') : t(!updating ? 'skin.download' : item.repair ? 'skin.repair' : 'skin.update'),
              'download-skin', function () {
                run(downloadSkin(item.id, !exists), 'skin.downloaded', !exists)
              }, item.id)
        )
      }))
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
      h('div', { style: ROW }, picker('image'), h('span', { style: SECONDARY }, t('skin.single'))),
      h('div', { style: PRIMARY }, t('skin.pack')),
      h('div', { style: SECONDARY }, t('skin.importHint')),
      h('div', { style: Object.assign({}, ROW, { flexWrap: 'wrap' }) }, picker('folder'), picker('zip'),
        h('a', { href: routeBase() + '/skins/template.zip', download: 'my-pet.zip', style: { fontSize: '12px', color: 'inherit' } }, t('skin.template'))),
      h('details', { style: SECONDARY },
        h('summary', { style: { cursor: 'pointer' } }, t('skin.guide')),
        h('div', { style: Object.assign({}, STACK, { padding: '8px 0', lineHeight: 1.6 }) },
          t('skin.steps'), h('strong', null, t('skin.required')), guide(BASE_POSES),
          h('strong', null, t('skin.optional')), guide(EXTRA_POSES),
          h('code', { style: { overflowWrap: 'anywhere' } }, '"reading": { "body": "reading.png" }'))),
      h('span', { style: SECONDARY }, t('skin.limits')),
      snapshot.busy ? h('span', { style: SECONDARY }, t('skin.importing')) : null
    )
  }

  return h('div', { style: STACK },
    h('div', { style: Object.assign({}, ROW, { flexWrap: 'wrap', gap: '6px' }) },
      h('span', { style: PRIMARY }, t('skin.label')),
      ['installed', 'store', 'import'].map(function (key) {
        var selected = key === tab[0]
        return h('button', {
          key: key, type: 'button', 'aria-pressed': selected, 'data-action': 'tab-' + key,
          style: Object.assign({}, SKIN_ACTION, { padding: '5px 10px', fontSize: '12px' },
            selected ? { color: 'var(--dsw-alias-label-primary)', background: 'var(--dsw-alias-bg-layer-1)', fontWeight: 600, borderColor: 'currentColor' } : null),
          disabled: !!busy, onClick: function () { show(key, false) },
        }, t('skin.' + key) + (key === 'store' && updates.length ? ' (' + updates.length + ')' : ''))
      }),
      tab[0] !== 'import' ? action(t(snapshot.refreshing ? 'skin.loading' : 'skin.refresh'), 'refresh-skins', function () {
        show(tab[0], true)
      }) : null
    ),
    tab[0] === 'installed' ? installedPanel() : tab[0] === 'store' ? storePanel() : importPanel(),
    snapshot.error ? h('span', { style: SECONDARY }, t('skin.offline')) : null,
    notice[0] ? h('span', { role: 'status', style: SECONDARY }, notice[0]) : null
  )
}

export function makeSettingsSection(t, subscribeLocale) {
  return function PetSettings() {
    var snapshot = useSnapshot()
    function testSpeech() {
      store.put({ speechTest: { until: Date.now() + 3400 } })
    }
    var sizePair = React.useState(snapshot.settings.size)
    var size = sizePair[0]
    var setSize = sizePair[1]
    var stored = snapshot.settings.size
    var localeTick = React.useState(0)
    var bumpLocale = localeTick[1]
    var notifyMsgPair = React.useState('')
    var notifyMsg = notifyMsgPair[0]
    var setNotifyMsg = notifyMsgPair[1]

    React.useEffect(function () {
      setSize(stored)
    }, [stored])

    React.useEffect(function () {
      if (typeof subscribeLocale !== 'function') return undefined
      return subscribeLocale(function () {
        bumpLocale(function (value) { return value + 1 })
      })
    }, [])

    var thresholds = normalizeThresholds(snapshot.settings.thresholds)

    function updateThreshold(field, rawValue) {
      var num = Number(rawValue)
      if (!Number.isFinite(num)) return
      var next = Object.assign({}, thresholds)
      next[field] = Math.round(num)
      if (field === 'full') {
        next.full = Math.min(97, Math.max(1, next.full))
        if (next.anxious <= next.full) next.anxious = Math.min(98, next.full + 1)
        if (next.critical <= next.anxious) next.critical = Math.min(99, next.anxious + 1)
      } else if (field === 'anxious') {
        next.anxious = Math.min(98, Math.max(2, next.anxious))
        if (next.full >= next.anxious) next.full = Math.max(1, next.anxious - 1)
        if (next.critical <= next.anxious) next.critical = Math.min(99, next.anxious + 1)
      } else if (field === 'critical') {
        next.critical = Math.min(99, Math.max(3, next.critical))
        if (next.anxious >= next.critical) next.anxious = Math.max(2, next.critical - 1)
        if (next.full >= next.anxious) next.full = Math.max(1, next.anxious - 1)
      }
      writeSettings({ thresholds: normalizeThresholds(next) })
    }

    return h(
      'div',
      { style: STACK },
      h(SkinPicker, { t: t, current: normalizeSkin(snapshot.settings.skin) }),
      h(
        'label',
        { style: ROW },
        h('span', { style: PRIMARY }, t('size.label')),
        h('input', {
          type: 'range',
          min: SIZE_MIN,
          max: SIZE_MAX,
          step: 4,
          value: size,
          'aria-label': t('size.label'),
          onChange: function (event) {
            var next = clampSize(Number(event.target.value))
            setSize(next)
            writeSettings({ size: next })
          },
        }),
        h('span', { style: SECONDARY }, size + ' px')
      ),
      h(
        'div',
        { style: STACK },
        h('span', { style: PRIMARY }, t('thresholds.label')),
        h(
          'div',
          { style: THRESHOLD_ROW },
          h(
            'label',
            { style: THRESHOLD_ITEM },
            h('span', { style: SECONDARY }, t('thresholds.full')),
            h('input', {
              type: 'number',
              min: 1,
              max: 97,
              value: thresholds.full,
              'data-threshold': 'full',
              'aria-label': t('thresholds.full'),
              style: NUM_INPUT,
              onChange: function (event) { updateThreshold('full', event.target.value) },
            }),
            h('span', { style: SECONDARY }, '%')
          ),
          h(
            'label',
            { style: THRESHOLD_ITEM },
            h('span', { style: SECONDARY }, t('thresholds.anxious')),
            h('input', {
              type: 'number',
              min: 2,
              max: 98,
              value: thresholds.anxious,
              'data-threshold': 'anxious',
              'aria-label': t('thresholds.anxious'),
              style: NUM_INPUT,
              onChange: function (event) { updateThreshold('anxious', event.target.value) },
            }),
            h('span', { style: SECONDARY }, '%')
          ),
          h(
            'label',
            { style: THRESHOLD_ITEM },
            h('span', { style: SECONDARY }, t('thresholds.critical')),
            h('input', {
              type: 'number',
              min: 3,
              max: 99,
              value: thresholds.critical,
              'data-threshold': 'critical',
              'aria-label': t('thresholds.critical'),
              style: NUM_INPUT,
              onChange: function (event) { updateThreshold('critical', event.target.value) },
            }),
            h('span', { style: SECONDARY }, '%')
          ),
          h(
            'button',
            {
              type: 'button',
              'data-action': 'reset-thresholds',
              onClick: function () {
                writeSettings({ thresholds: DEFAULT_THRESHOLDS })
              },
            },
            t('thresholds.reset')
          )
        ),
        h(
          'span',
          { style: SECONDARY },
          t('thresholds.summary', {
            calmMax: thresholds.full - 1,
            full: thresholds.full,
            fullMax: thresholds.anxious - 1,
            anxious: thresholds.anxious,
            anxiousMax: thresholds.critical - 1,
            critical: thresholds.critical,
          })
        )
      ),
      Object.keys(behaviorDefaults).filter(key => key === 'basicMode' || !snapshot.settings.basicMode).map(key =>
        h('label', { key, style: ROW },
          h('input', { type: 'checkbox', 'data-setting': key, checked: snapshot.settings[key],
            onChange: event => {
              const checked = event.target.checked
              writeSettings({ [key]: checked })
              if (key === 'chatter' && checked) testSpeech()
              if ((key === 'chatter' && !checked) || (key === 'basicMode' && checked)) store.put({ speechTest: null })
            } }),
          h('span', null, h('span', { style: PRIMARY }, t(key + '.label')),
            h('span', { style: SECONDARY }, t(key + '.hint'))))),
      behavior(snapshot.settings, 'chatter') && h('div', { style: ROW, role: 'status' },
        h('button', { type: 'button', style: SKIN_ACTION, 'data-action': 'test-speech', onClick: testSpeech }, t('chatter.test')),
        h(Speech, { inline: true, skin: skinMeta(snapshot.settings.skin), sample: snapshot.speechTest })),
      h(
        'label',
        { style: ROW },
        h('input', {
          type: 'checkbox',
          'data-setting': 'passThrough',
          checked: snapshot.settings.passThrough,
          onChange: function (event) {
            writeSettings({ passThrough: event.target.checked })
          },
        }),
        h(
          'span',
          null,
          h('span', { style: PRIMARY }, t('passThrough.label')),
          h('span', { style: SECONDARY }, t('passThrough.hint'))
        )
      ),
      h(
        'label',
        { style: ROW },
        h('input', {
          type: 'checkbox',
          'data-setting': 'snapToSurface',
          checked: snapshot.settings.snapToSurface,
          onChange: function (event) {
            writeSettings({ snapToSurface: event.target.checked })
          },
        }),
        h(
          'span',
          null,
          h('span', { style: PRIMARY }, t('snapToSurface.label')),
          h('span', { style: SECONDARY }, t('snapToSurface.hint'))
        )
      ),
      h(
        'label',
        { style: ROW },
        h('input', {
          type: 'checkbox',
          'data-setting': 'notifyOnComplete',
          checked: snapshot.settings.notifyOnComplete,
          onChange: function (event) {
            var enabled = event.target.checked
            writeSettings({ notifyOnComplete: enabled })
            if (enabled) requestNotificationPermission()
          },
        }),
        h(
          'span',
          null,
          h('span', { style: PRIMARY }, t('notify.label')),
          h('span', { style: SECONDARY }, t('notify.hint'))
        )
      ),
      snapshot.settings.notifyOnComplete
        ? h(
            'div',
            { style: Object.assign({}, ROW, { paddingLeft: '24px', flexWrap: 'wrap' }) },
            h(
              'label',
              { style: ROW },
              h('input', {
                type: 'checkbox',
                'data-setting': 'notifyWhenFocused',
                checked: snapshot.settings.notifyWhenFocused,
                onChange: function (event) {
                  writeSettings({ notifyWhenFocused: event.target.checked })
                },
              }),
              h('span', { style: SECONDARY }, t('notify.whenFocused'))
            ),
            h(
              'button',
              {
                type: 'button',
                'data-action': 'test-notify',
                onClick: function () {
                  sendTestNotification(t, setNotifyMsg)
                },
              },
              t('notify.test')
            ),
            snapshot.notifyOffline ? h('span', { style: SECONDARY }, t('notify.offline')) : null,
            snapshot.notifyError ? h('span', { style: SECONDARY }, snapshot.notifyError) : null,
            notifyMsg ? h('span', { style: SECONDARY }, notifyMsg) : null
          )
        : null,
      h(
        'div',
        { style: ROW },
        h(
          'button',
          {
            type: 'button',
            'data-action': 'reset-position',
            onClick: function () {
              writeSettings({ x: null, y: null })
            },
          },
          t('position.reset')
        )
      )
    )
  }
}
