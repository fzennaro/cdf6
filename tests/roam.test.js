import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {habitatArea,inside,roam,seedAgent} from '../src/roam.js'
import {speciesModel} from '../src/wildlife.js'
const [pens]=JSON.parse(readFileSync(new URL('../data/zooData.json',import.meta.url)))
test('Refuse une trajectoire qui sort puis rentre dans une zone concave',()=>{
 const a=habitatArea([[0,0],[9,0],[9,10],[6,10],[6,4],[3,4],[3,10],[0,10],[0,0]])
 assert.ok(!a.valid(1,8,8,8,.1))
 assert.ok(a.valid(1,1,8,1,.5))
 assert.ok(!a.valid(1,1,8,.2,.3))
})
test('Évite les rochers et les bâtiments entre deux positions valides',()=>{
 const a=habitatArea([[0,0],[9,0],[9,10],[0,10],[0,0]],[[[2,2],[3,2],[3,3],[2,3],[2,2]]],[[5,6,1]])
 assert.ok(!a.valid(1,2.5,8,2.5,.1))
 assert.ok(!a.valid(1,7.1,8,7.1,.2))
 assert.ok(!a.valid(2.5,2.5,2.5,2.5,.1))
 assert.ok(a.valid(1,8,8,8,.1))
})
test('Circulation dans les contours du MUZOO sans franchissement ni chevauchement',()=>{
 let state=74
 const random=()=>((state=state*16807%2147483647)/2147483647)
 for(let [id,p] of Object.entries(pens)){
  let area=habitatArea(p),herd=[]
  for(let i=0;i<2;i++){
   let a={x:p[0][0],z:p[0][1],area,radius:.29,id,wait:0,run:3.8,angle:1,pace:.77}
   seedAgent(a,herd);herd.push(a)
  }
  for(let t=0;t<1600;t++)for(let a of herd){
   roam(a,.07,herd,random)
   assert.ok(inside(a.x,a.z,p)&&area.valid(a.x,a.z,a.x,a.z,a.radius),id)
   assert.ok(Math.hypot(herd[0].x-herd[1].x,herd[0].z-herd[1].z)>=.58,id)
  }
  assert.ok(herd.every(a=>a.travel>1),id)
 }
})
test('Chaque maillage est fini et chaque sommet possède une articulation',()=>{
 for(let t of 'deer lynx ibex alpaca ram sheep fallow reindeer goat donkey boar rabbit cavy dog raccoon otter smallotter owl littleowl goose duck mallard swan hen grouse'.split(' ')){
  const {geometry:g}=speciesModel(t)
  for(let a of Object.values(g.attributes)){
   assert.ok(a.array.every(Number.isFinite),t)
   assert.equal(a.count,g.attributes.position.count)
  }
  assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
 }
})
