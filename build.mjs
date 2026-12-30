import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const read = path => readFileSync(path,'utf8')
const code = ['app.js','zoo.js'].map(name=>read('src/'+name)).join('\n')
  .replace('ZOO_DATA',()=>read('data/zooData.json'))
const result = await build({
  stdin:{contents:code, resolveDir:process.cwd(), sourcefile:'visite.js'},
  bundle:true, minify:true, write:false, target:'es2022'
})
const js = '/*'+read('node_modules/three/LICENSE')+'*/\n'+result.outputFiles[0].text
const files = ['h.gz','map.gz','city.gz','base.jpg','detail.jpg']
const data = files.map(path=>readFileSync('data/'+path).toString('base64'))
const html = read('src/index.html').replace('/*ENGINE*/',()=>js.replaceAll('</script','<\\/script'))
 .replace('DATAHERE',()=>JSON.stringify(data))
mkdirSync('dist',{recursive:true})
writeFileSync('dist/La-Chaux-de-Fonds-3D.html',html)
console.log('Visite prête dans dist/La-Chaux-de-Fonds-3D.html')
