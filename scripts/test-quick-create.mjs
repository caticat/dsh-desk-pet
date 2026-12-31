// Optional browser regression test. Uses the same local QA dependencies as test-appearance.
import {build} from 'esbuild'
import {chromium} from '../.preview/qa-tools/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const bundle=await build({
  stdin:{resolveDir:process.cwd(),contents:`
    import React from 'react'
    import {createRoot} from 'react-dom/client'
    import {settingsCSS} from './src/client/settings-style.js'
    const style=document.createElement('style')
    style.textContent=settingsCSS
    document.head.append(style)
    document.body.className='dpet-settings'
    import {Quick} from './src/client/controls.js'
    import {makeSettingsSection} from './src/client/settings.js'
    import {SkinMaker} from './src/client/maker.js'
    import {makeTranslator} from './src/client/locale.js'
    import {services} from './src/client/runtime.js'
    const i18n=makeTranslator({})
    Object.assign(services,i18n)
    const {t}=i18n
    const root=createRoot(document.body)
    services.Panel=makeSettingsSection(t,i18n.subscribe)
    window.openQuick=()=>root.render(React.createElement(Quick,{point:{x:320,y:680},close:()=>{window.dismissed=true}}))
    if(location.pathname==='/settings'){
      document.body.className=''
      root.render(React.createElement(services.Panel))
    }else root.render(React.createElement(SkinMaker,{
      t,install:zip=>{window.result=zip}
    }))
  `},
  plugins:[{name:'host-react',setup(api){
    api.onLoad({filter:/[\\/]runtime\.js$/},args=>({
      contents:fs.readFileSync(args.path,'utf8').replace("dshRequire('react')","require('react')")
    }))
  }}],
  nodePaths:['.preview/review-050/node_modules'],bundle:true,write:false,
  define:{'process.env.NODE_ENV':'"production"',__PLUGIN_VERSION__:'"test"'}
})
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
  for(const persistent of [false,true]){
  const page=await browser.newPage({locale:'zh-CN'})
  const errors=[]
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  if(!persistent)await page.addInitScript(()=>Object.defineProperty(window,'indexedDB',{value:undefined}))
  await page.route('http://localhost/**',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await page.goto('http://localhost/')
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const action=name=>page.locator('[data-action="'+name+'"]')
  await page.locator('.dp-create > summary').click()
  await action('quick-name').fill('测试伙伴')
  await page.locator('.dp-quick input[type=file]').setInputFiles('assets/skins/deepseek/idle-calm/body.png')
  await action('quick-install').click()
  await page.waitForFunction(()=>window.result instanceof Blob)
  assert.ok(await page.evaluate(()=>window.result.size)>100)
  await action('create-mode').getByRole('button').nth(1).click()
  assert.equal(await action('maker-install').isVisible(),true)
  assert.equal(await page.locator('[data-make]').count(),19)
  await action('create-mode').getByRole('button').nth(0).click()
  assert.equal(await action('quick-name').inputValue(),'测试伙伴')
  const mode=async i=>action('create-mode').getByRole('button').nth(i).click()
  await mode(1)
  const fields=page.locator('.dp-maker-meta input[type=text]')
  await fields.nth(2).fill('English')
  await fields.first().fill('slime')
  await mode(0)
  await action('quick-name').fill('新名字')
  assert.ok(await action('quick-install').isDisabled())
  await action('quick-id').click()
  await mode(1)
  assert.equal(await fields.nth(2).inputValue(),'English')
  const file=name=>({name,mimeType:'image/png',buffer:fs.readFileSync('assets/skins/deepseek/idle-calm/body.png')})
  const pick=items=>page.locator('.dp-batch input').setInputFiles(items)
  const pose=page.locator('[data-make=thinking] img')
  const original=await pose.getAttribute('src')
  await pick([file('thinking.png'),file('THINKING.png')])
  assert.equal(await action('batch-apply').count(),0)
  for(const buffer of [Buffer.from('bad'),fs.readFileSync('assets/market-cover.png')]){
    await pick([file('thinking.png'),{...file('reading.png'),buffer}])
    await action('batch-apply').click()
    await page.locator('.dp-batch .dp-warning').waitFor()
    assert.equal(await pose.getAttribute('src'),original)
  }
  await mode(0)
  await page.locator('.dp-quick').evaluate((el,data)=>{
    const transfer=new DataTransfer()
    const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
    for(const name of ['思考.png','reading.png'])transfer.items.add(new File([bytes],name,{type:'image/png'}))
    el.dispatchEvent(new DragEvent('drop',{dataTransfer:transfer,bubbles:true,cancelable:true}))
  },file('test').buffer.toString('base64'))
  await action('batch-apply').waitFor()
  assert.equal(await pose.getAttribute('src'),original)
  await action('batch-apply').click()
  await action('batch-apply').waitFor({state:'detached'})
  assert.notEqual(await pose.getAttribute('src'),original)
  if(persistent){
    await action('draft-slot').selectOption('2')
    await page.locator('.dp-create details.dp-community > summary').click()
    await page.locator('[data-slot=current] img').waitFor()
    await page.locator('[data-slot=current]').click()
    await page.locator('[data-make=thinking] img').waitFor()
    assert.equal(await fields.nth(2).inputValue(),'English')
  }
  assert.deepEqual(errors,[])
  await page.close()
  }
  for(const locale of ['zh-CN','en-US']){
    const page=await browser.newPage({locale})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(5000)
    await page.route('http://localhost/**',route=>route.request().resourceType()==='document'?
      route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}):
      route.fulfill({json:{skins:[{id:'deepseek',source:'bundled'},{id:'local-demo',source:'user',fromStore:true,version:'1.0.0',name:'Demo'}],catalog:[{id:'local-demo',name:'Demo',version:'1.0.0'}]}}))
    await page.goto('http://localhost/settings')
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    const action=k=>page.locator('[data-action="'+k+'"]')
    await action('start-making').click()
    await action('quick-name').waitFor()
    const finder=page.locator('input[type=search]').first()
    await finder.fill(locale==='zh-CN'?'高级制作':'Advanced editor')
    await finder.press('Enter')
    await action('batch-pick').waitFor()
    for(const width of [320,360,540]){
      await page.setViewportSize({width,height:760})
      await action('tab-skins').click()
      for(const section of ['installed','store','mine','import','preferences']){
        await action('tab-'+section).click()
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),locale+' '+section+' '+width)
      }
    }
    await action('tab-skins').click()
    await action('tab-store').click()
    await action('activate-store').click()
    assert.ok(await page.locator('.dp-card[data-skin="local-demo"][aria-pressed=true]').count())
    await page.evaluate(()=>window.openQuick())
    await action('quick-settings').click()
    await action('quick-back').waitFor()
    await page.keyboard.press('Escape')
    await action('quick-settings').waitFor()
    await page.keyboard.press('Escape')
    assert.ok(await page.evaluate(()=>window.dismissed))
    assert.deepEqual(errors,[])
    await page.close()
  }
  console.log('Settings navigation, search, narrow layouts and quick menu passed')
  console.log('Quick creation, ZIP generation and advanced switching passed')
}finally{await browser.close()}
