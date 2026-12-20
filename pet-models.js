// Only return public catalog identifiers. Never pass provider configuration through to the webview.
function route(raw) {
  if (!raw || ![raw.provider,raw.model].every(v=>typeof v==='string' && v.length)) return null
  const {provider,model,reasoningEffort}=raw
  return {provider,model,...(typeof reasoningEffort==='string' && reasoningEffort ? {reasoningEffort} : {})}
}

export async function petCatalog(ctx,choice) {
  const llm=ctx.get('llm')
  if (!llm?.listProviders || !llm.listModels) throw Error()
  if (choice) {
    const selection=route(choice)
    if (!selection || !await llm.isModelInCatalog(selection.provider,selection.model)) throw Error()
    const info=await llm.resolveModelInfo(selection.provider,selection.model)
    return {efforts:(info.reasoning?.efforts||[]).map(e=>e.id),defaultEffort:info.reasoning?.defaultEffort}
  }
  const providers=await llm.listProviders()
  const lists=await Promise.all(providers.map(async({id})=>{
    try { return (await llm.listModels(id)).map(m=>({provider:id,model:m.id})) }
    catch { return [] }
  }))
  return {models:lists.flat(),defaults:route(ctx.get('agentDefaultModel')?.currentSelection())}
}

export async function validateChoice(ctx,choice) {
  const selected=route(choice)
  if (!selected) throw Error()
  const {efforts}=await petCatalog(ctx,selected)
  if (selected.reasoningEffort && !efforts.includes(selected.reasoningEffort)) throw Error()
  await ctx.get('llm').resolveCallConfig(selected)
  return selected
}

export function currentModel(ctx,id) {
  return route(ctx.get('agents')?.get?.(id)?.model?.current?.())
}

// The public controller's selectModel also saves a global default. A pet must
// only append to its own session's model-selection projection.
export async function selectPetModel(ctx,id,choice) {
  const session=ctx.get('sessionController')
  const agent=ctx.get('agents')?.get?.(id) || (await session?.resolveAgent?.(id))?.agent
  if (agent?.id!==id || !agent.model?.select) throw Error()
  const next=choice || route(ctx.get('agentDefaultModel')?.currentSelection())
  if (!next) throw Error()
  const current=route(agent.model.current())
  if (current?.provider!==next.provider || current.model!==next.model || current.reasoningEffort!==next.reasoningEffort) {
    await agent.model.select(next)
  }
  return current
}
