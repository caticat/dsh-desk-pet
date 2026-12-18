import { poseKeys, actions } from '../../actions.js'
import { React, h } from './runtime.js'
import { PetArt, WhaleArt } from './artwork.js'

// Local controls only. Never dispatch a session event or change the active skin.
export function PosePreview({ skins, current, t }) {
  const [opened, setOpened] = React.useState(false)
  const [selection, setSelection] = React.useState('')
  const [pose, setPose] = React.useState('idle-calm')
  const skin = skins.find(item => item.id === selection) || skins.find(item => item.id === current) || skins[0]
  if (!skin) return null
  const layerSkin = skin.kind !== 'slime'
  const level = actions[pose].level || 'calm'
  const fallback = actions[pose].fallback
  const art = { level, pose, size: 128, skin: skin.id, preview: true }
  const control = { minWidth: 0, maxWidth: '100%', border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 6,
    padding: '5px 8px', font: 'inherit', background: 'var(--dsw-alias-bg-layer-1)', color: 'inherit' }
  const button = { ...control, cursor: 'pointer' }
  const move = step => setPose(poseKeys[(poseKeys.indexOf(pose) + step + poseKeys.length) % poseKeys.length])
  return h('div', { style: { fontSize: '13px' } },
    h('button', { type: 'button', style: button, 'data-action': 'preview-toggle', 'aria-expanded': opened,
      onClick: () => setOpened(!opened) }, t(opened ? 'preview.close' : 'preview.open')),
    opened && h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', padding: '12px 0' } },
      h('div', { key: skin.id + pose, 'data-pet-pose': pose, 'data-pet-skin-kind': skin.kind,
        'data-pet': level, style: { width: 128, height: 128, position: 'relative' } },
        h(layerSkin ? WhaleArt : PetArt, art)),
      h('div', { style: { display: 'grid', gap: 8, flex: '1 1 160px', minWidth: 0 } },
        h('select', { 'aria-label': t('skin.label'), 'data-action': 'preview-skin', style: control, value: skin.id,
          onChange: event => setSelection(event.target.value) },
          skins.map(item => h('option', { key: item.id, value: item.id }, item.label || item.id))),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
          h('button', { type: 'button', style: button, 'aria-label': t('preview.prev'), onClick: () => move(-1) }, '‹'),
          h('select', { 'aria-label': t('preview.open'), 'data-action': 'preview-pose', value: pose,
            style: { ...control, flex: 1 }, onChange: event => setPose(event.target.value) },
            poseKeys.map(key => h('option', { key, value: key }, t('pose.' + key)))),
          h('button', { type: 'button', style: button, 'aria-label': t('preview.next'), onClick: () => move(1) }, '›')),
        h('span', { role: 'status' }, poseKeys.indexOf(pose) + 1 + ' / ' + poseKeys.length + ' · ' + pose),
        layerSkin && !skin.poses?.[pose]?.body && h('span', null, t('preview.fallback') + ' ' +
          (skin.poses?.[fallback]?.body ? t('pose.' + fallback) : skin.poses?.['idle-calm']?.body ? t('pose.idle-calm') : t('skin.slime'))))))
}
