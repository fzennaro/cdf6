import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {timetable} from '../src/line.js'
import {createDriver,command,advanceDriver,aspect} from '../src/driver.js'
const {legs}=JSON.parse(gunzipSync(readFileSync(new URL('../data/routes.gz',import.meta.url))))
const train=n=>createDriver(timetable(n?[[legs[1],1],[legs[2],-1]]:[[legs[0],-1]]),n)
function roll(d){
 if(!d.forward)command(d,'direction')
 if(!d.closing)command(d,'doors')
 advanceDriver(d,2)
 for(let i=0;i<5;i++)command(d,'up')
}
for(const n of [0,1])test('Conduite intégrale, vitesse surveillée, cantons et changement de cabine '+n,()=>{
 const d=train(n)
 let acknowledgements=0,changes=0,arrivals=0,red=false
 for(let step=0;step<60000;step++){
  if(d.atStation||!d.speed&&!d.lever&&d.released)roll(d)
  if(d.pending){acknowledgements++;command(d,'ack')}
  if(d.left<9&&!d.speed&&!d.released)red=true
  const s=advanceDriver(d,.22)
  assert.ok(Number.isFinite(s.s)&&Number.isFinite(d.current.v))
  assert.ok(d.speed*3.6<=d.current.v+2.2,d.here+' '+d.travel+' '+d.speed*3.6+' > '+d.current.v)
  assert.equal(d.urgent,'')
  if(!d.released)assert.ok(d.travel<d.block)
  if(s.stopped){
   arrivals++
   if(d.switched)changes++
   if(!d.run.index)break
  }
 }
 assert.equal(arrivals,n?12:6)
 assert.equal(changes,n?4:2)
 assert.ok(acknowledgements>0&&red)
})
test('Portes, sens de marche, urgence et acquittement',()=>{
 const d=train(0)
 assert.equal(aspect(d,d.signal),'stop')
 command(d,'up');advanceDriver(d,4);assert.equal(d.travel,0)
 command(d,'direction');command(d,'up');advanceDriver(d,4);assert.equal(d.travel,0)
 roll(d);advanceDriver(d,8);assert.ok(d.speed>0)
 command(d,'doors');assert.equal(d.doors,0)
 command(d,'space');advanceDriver(d,10);assert.equal(d.speed,0)
 command(d,'ack');assert.equal(d.urgent,'')
 roll(d)
 for(let i=0;i<1100&&!d.urgent;i++)advanceDriver(d,.2)
 assert.equal(d.urgent,'Vigilance')
})
test('Freinage de sécurité en mode sans assistance',()=>{
 const d=train(1)
 command(d,'assist');roll(d);advanceDriver(d,20)
 assert.equal(d.urgent,'Contrôle de vitesse')
})
