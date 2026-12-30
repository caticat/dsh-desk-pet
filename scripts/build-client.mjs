import { build } from 'esbuild'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const result = await build({
  absWorkingDir: root,
  define:{__PLUGIN_VERSION__:JSON.stringify(JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url))).version)},
  entryPoints: ['src/client/main.js'],
  write: false,
  bundle: true,
  format: 'iife',
  globalName: 'deskPet',
  target: 'es2020',
  charset: 'utf8',
  // DSH can instantiate the same module twice. Keep all stores inside its factory.
  banner: { js: `// Generated from src/client by npm run build. Edit the source modules.
window.__ModuleLoader__.load({
  id: 'dsh-desk-pet',
  factory(dshRequire) {` },
  footer: { js: 'return deskPet.default;\n  },\n})' },
})
const out = new URL('../client.js', import.meta.url)
const code = result.outputFiles[0].text
if (process.argv.includes('--check')) {
  if (fs.readFileSync(out, 'utf8').replaceAll('\r\n', '\n') !== code) {
    throw new Error('Stale client.js. Run npm run build.')
  }
} else {
  fs.writeFileSync(out, code)
}
