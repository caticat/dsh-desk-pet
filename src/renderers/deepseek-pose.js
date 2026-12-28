// Choose one discrete pose after Cubism blends motions. Keep continuous axes intact.
export function attachDeepSeekPose(model) {
  const core = model.getModel()
  const { ids, values } = core.parameters
  const names = ['Rest','Think','Keyboard','Hold','Rush','Read','Sleep','Blink']
  const indices = names.map(name => ids.indexOf('Param' + name))
  if (indices.includes(-1) || !['ThinkingHand','TypingHandL','HoldingHandR','SleepEyeL','RushEyeR']
    .every(id => core.drawables.ids.includes(id))) return

  const original = model.update
  const raw = new Float32Array(indices.length)
  let previous = 0
  model.update = function (...args) {
    for (let i = 0; i < indices.length; ++i) raw[i] = values[indices[i]]
    let winner = previous
    for (let i = 0; i < 4; ++i) {
      if (raw[i] > raw[winner] + 0.015) winner = i
    }
    previous = winner
    const rush = winner === 2 && raw[4] >= 0.5
    const sleep = winner === 3 && raw[6] > raw[5]
    for (let i = 0; i < 4; ++i) values[indices[i]] = +(i === winner)
    values[indices[4]] = +rush
    values[indices[5]] = +(winner === 3 && !sleep)
    values[indices[6]] = +sleep
    values[indices[7]] = +(sleep || (!rush && raw[7] >= 0.5))
    try {
      return original.apply(this, args)
    } finally {
      for (let i = 0; i < indices.length; ++i) values[indices[i]] = raw[i]
    }
  }
}
