import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world,stationXY,stationPath,floorHall,floorQuai} from '../src/station.js'

test('Parvis, hall, passage et montée sur le quai des voies 1 et 2',()=>{
 const at=(x,y)=>stationPath(...world(x,y))
 for(let d=-1;d<40;d+=.1)assert.equal(at(0,d),floorHall)
 let prev=floorHall
 for(let u=0;u<110;u+=.1){
  const next=at(u,39.3)
  assert.ok(Number.isFinite(next)&&next>=prev-1e-6&&next-prev<.04)
  prev=next
 }
 assert.equal(prev,floorQuai)
 for(let d of [34.1,44.8,49.1,61,65.1,76.7])assert.equal(at(51,d),null)
 for(let p of [[42,42],[-6,10],[88,37]]){
  let [a,b]=stationXY(...world(...p))
  assert.ok(Math.hypot(a-p[0],b-p[1])<1e-6)
 }
})

test('Les images locales et tous les triangles importés sont lisibles et attribués',()=>{
 for(const folder of ['photos','nature','indoor']){
  const load=name=>readFileSync(new URL('../data/'+folder+'/'+name, import.meta.url))
  const catalog=JSON.parse(load('index.json'))
  for(const [key,m] of Object.entries(catalog)){
   assert.ok(m.author&&m.name&&(m.lic||m.version))
   assert.equal(load(key+'.webp').toString('ascii',8,12),'WEBP')
   if(folder==='photos')continue
   if(folder==='nature')assert.ok(m.rig.length===3&&m.rig.every(Number.isFinite))
   const buf=gunzipSync(load(key+'.gz')),n=buf.readUInt32LE(),indices=4+n*10
   if(folder==='indoor')assert.ok(m.uid.length===32&&n>6000,key)
   assert.ok(n>500&&buf.length>indices)
   assert.equal((buf.length-indices)%12,0)
   for(let i=indices;i<buf.length;i+=4)assert.ok(buf.readUInt32LE(i)<n,key)
  }
 }
})
