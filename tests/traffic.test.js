import {test} from 'node:test'
import assert from 'node:assert/strict'
import {circuit,flight,lines,period,runway,service,touchdown,track} from '../src/traffic.js'

test('Chaque rame s’arrête, ouvre ses portes à quai et revient sans saut de position',()=>{
 for(const line of lines){
  let previous=service(0,line),seen=new Set()
  for(let k=1;k<=period*50;k++){
   const s=service(k/50,line)
   seen.add(s.status)
   assert.ok(Math.abs(previous.u-s.u)<.34)
   if(s.door>0)assert.equal(s.speed,0)
   if(s.open){
    assert.equal(s.door,1)
    assert.equal(s.u,line.start)
   }
   previous=s
  }
  assert.equal(seen.size,6)
  assert.equal(previous.u,service(0,line).u)
 }
})
test('Les trajectoires restent séparées aux abords de la gare',()=>{
 for(let u=0;u<294;u++){
  for(let k=1;k<6;k++)assert.ok(track(k,u).d-track(k-1,u).d>3.12,'voie '+(k+1)+' à '+u)
 }
})
test('Tour de piste continu, alternance au sol et en vol, deux appareils espacés',()=>{
 let last=flight(0)
 for(let j=1;j<=Math.ceil(circuit*50);j++){
  const t=j/50,a=flight(t),b=flight(t+circuit/2)
  assert.ok(Math.hypot(a.u-last.u,a.d-last.d,a.y-last.y)<.76)
  assert.ok(Math.hypot(a.u-b.u,a.d-b.d,a.y-b.y)>20)
  assert.ok(a.y>=0&&a.v>=0)
  if(a.s>20&&a.s<touchdown)assert.ok(a.y>0)
  else assert.equal(a.y,0)
  assert.ok(runway(a.u,a.d).every(Number.isFinite))
  last=a
 }
 assert.equal(flight(touchdown+.1).label,'Atterrissage')
 assert.equal(flight(21).label,'Décollage')
})

import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
test('Le tour de piste passe au-dessus du relief de la maquette',()=>{
 const data=gunzipSync(readFileSync(new URL('../data/h.gz',import.meta.url)))
 const dem=new Int16Array(data.buffer,data.byteOffset,data.length/2)
 for(let i=3002;i<dem.length;i++)if(i%3001)dem[i]+=dem[i-3001]
 for(let i=1;i<dem.length;i++)if(i%3001)dem[i]+=dem[i-1]
 for(let t=21;t<touchdown-2;t+=.2){
  const s=flight(t)
  const [x,z]=runway(s.u,s.d)
  const ground=dem[Math.round((z+8000)/4)*3001+Math.round((x+6000)/4)]/20
  const margin=t>31&&t<touchdown-13?16:1
  assert.ok(20+4.7*Math.max(0,(t-50)/(touchdown-50))+s.y>ground+margin,'relief à '+t)
 }
})
