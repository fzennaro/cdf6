import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {timetable,advanceRun,sampleLine} from '../src/line.js'
import {ready,flyPlane} from '../src/flying.js'
import {runway} from '../src/traffic.js'
const {legs}=JSON.parse(gunzipSync(readFileSync(new URL('../data/routes.gz',import.meta.url))))
for(const [n,target,km] of [[0,'Le Locle',7.6],[1,'Neuchâtel',29.3]]){
 test('Aller et retour à '+target+' avec continuité de chaque voiture',()=>{
  const run=timetable(n?[[legs[1],1],[legs[2],-1]]:[[legs[0],-1]])
  assert.ok(Math.abs(run.links.reduce((sum,q)=>sum+q.length,0)/1000-km)<.25)
  let prev,visited=[]
  for(let i=0;i<50000;i++){
   const a=advanceRun(run,.1)
   const cars=[-30,0,30].map(offset=>sampleLine(a.leg,a.s+offset*a.sign))
   if(prev)cars.forEach(([x,y,z],j)=>{
    const [px,py,pz]=prev[j]
    assert.ok(Math.hypot(x-px,y-py,z-pz)<2.85,'saut à '+a.here)
   })
   if(a.open){
    assert.equal(a.speed,0)
    if(visited.at(-1)!==a.here)visited.push(a.here)
   }else if(a.speed>0)assert.equal(a.door,0)
   if(visited.length>1&&visited.at(-1)===run.stops[0].name)break
   prev=cars
  }
  const names=run.stops.map(q=>q.name)
  assert.equal(names.at(-1),target)
  assert.deepEqual(visited,[...names,...names.slice(0,-1).reverse()])
 })
 test('Décollage, virage et atterrissage '+(n?'jet':'monomoteur'),()=>{
  const ground=()=>20,p=ready(!!n,ground)
  const c={lift:1,power:1,turn:0,brake:false}
  flyPlane(p,14,c,ground)
  assert.ok(p.air&&p.agl>20&&!p.failed)
  flyPlane(p,2,{...c,turn:1,lift:0},ground)
  assert.ok(p.heading<.55&&p.bank>.6)
  const [x,z]=runway(110)
  Object.assign(p,{x,z,y:22.07,heading:.61494,bank:0,pitch:-.075,v:n?41:28,gas:.25})
  flyPlane(p,2,{turn:0,lift:0,power:0},ground)
  assert.ok(!p.air&&!p.failed)
  flyPlane(p,9,{turn:0,lift:0,power:0,brake:true},ground)
  assert.ok(!p.failed&&p.v===0)
 })
}
