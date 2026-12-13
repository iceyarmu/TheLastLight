import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'

const app=await build({
  entryPoints:['main.js'],
  bundle:true,
  minify:true,
  write:false,
  target:['es2020'],
  legalComments:'inline'
})
const html=await readFile('layout.html','utf8')
const license=await readFile('node_modules/three/LICENSE','utf8')
const code=app.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
await writeFile('index.html',html.replace('<!-- game -->',()=> '<!-- '+license+' -->\n<script>'+code+'</script>'))
