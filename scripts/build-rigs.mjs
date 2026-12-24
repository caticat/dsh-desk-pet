import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'

fs.mkdirSync('runtime',{recursive:true})
const bundle=(type,extra={})=>build({
  entryPoints:['src/renderers/'+type+'.js'],bundle:true,format:'esm',platform:'browser',
  minify:true,target:'es2020',outfile:'runtime/'+type+'.mjs',...extra
})
await bundle('glb')
fs.copyFileSync('node_modules/three/LICENSE','runtime/THREE-LICENSE.txt')
if(process.argv.includes('--live2d')){
  const dir=path.resolve('.preview/rig-test')
  const data=fs.readFileSync(path.join(dir,'live2dcubismcore.min.js'))
  if(createHash('sha256').update(data).digest('hex')!=='25ae938cb4fe282ce189b357bcc97e603d1e1f7ec78bf04150d401c23cdc792f')
    throw Error('Unexpected Cubism Core build')
  await bundle('live2d',{nodePaths:[path.join(dir,'node_modules')],alias:{path:'path-browserify'}})
  fs.writeFileSync('runtime/live2dcubismcore.min.js',data)
}
