import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const read = path => readFileSync(path,'utf8')
const testing=process.argv.includes('--test-page')
const code = ['app.js','zoo.js','animation.js','landmarks.js','collection.js','transport.js','vehicles.js','regional.js','pilot.js','cab.js','instruments.js','pools.js','vivarium.js'].map(name=>read('src/'+name)).join('\n')
  .replace('ZOO_DATA',()=>read('data/zooData.json'))
const result = await build({
  stdin:{contents:code+(testing?'\n'+read('tests/simulation.js'):''), resolveDir:process.cwd()+'/src', sourcefile:'visite.js'},
  bundle:true, minify:true, write:false, target:'es2022'
})
const js = '/*'+read('node_modules/three/LICENSE')+'*/\n'+result.outputFiles[0].text
const files = ['h.gz','map.gz','city.gz','base.jpg','detail.jpg','region.jpg','region.gz','routes.gz']
const data = files.map(path=>readFileSync('data/'+path).toString('base64'))
for(const dir of ['photos','nature','indoor']){
 const index=JSON.parse(read('data/'+dir+'/index.json'))
 for(const [id,entry] of Object.entries(index)){
  const base='data/'+dir+'/'+id
  entry.photo=readFileSync(base+'.webp').toString('base64')
  if(dir!=='photos')entry.mesh=readFileSync(base+'.gz').toString('base64')
 }
 data.push(index)
}
const html = read('src/index.html').replace('/*ENGINE*/',()=>js.replaceAll('</script','<\\/script'))
 .replace('DATAHERE',()=>JSON.stringify(data))
mkdirSync('dist',{recursive:true})
const output=testing?'dist/test.html':'dist/La-Chaux-de-Fonds-3D.html'
writeFileSync(output,html)
console.log(output)
