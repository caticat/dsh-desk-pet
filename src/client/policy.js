import { actions } from '../../actions.js'

// Translate the DSH event vocabulary here, without looking at prompts or arguments.
export function toolPose(name) {
  const normalized = String(name || '').replace(/([a-z])([A-Z])/g, '$1_$2')
  return /(^|[._:/-])(read|search|find|list|fetch|glob|grep|lookup|browse|view|open|ls|cat)([._:/-]|$)/i.test(normalized)
    ? 'reading' : 'executing'
}

export function priorityPose(...candidates) {
  let best = null
  for (const key of candidates) {
    if (actions[key] && (!best || actions[key].priority > actions[best].priority)) best = key
  }
  return best
}

export function activityPose(level, mode, running) {
  if (mode === 'working' || (mode === 'idle' && running)) {
    return level === 'critical' || level === 'anxious' ? 'working-stressed' : 'working-calm'
  }
  return mode === 'idle' ? 'idle-' + level : mode
}
