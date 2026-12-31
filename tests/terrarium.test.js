import {test} from 'node:test'
import assert from 'node:assert/strict'
import {canopy,climb,branchFrame,pythonRoute,hopping,wallCrawl,pace,snakeLength} from '../src/terrariumMotion.js'

function seeded(){
 let n=18368
 return ()=>((n=n*48271%2147483647)/2147483647)
}

test('Caméléon · montée et descente, appuis continus sur le bois',()=>{
 const path=canopy(),advance=pace(seeded(),.114,6.36,1.5)
 let low=3,high=0,last=null,stops=0
 for(let i=0;i<2800;i++){
  const {distance,speed}=advance(.04)
  const {pivot,x,y,z}=branchFrame(path,distance)
  if(last)assert.ok(last.distanceTo(pivot)<.008)
  assert.ok(Math.abs(pivot.x)<1.09&&pivot.z>-.47&&pivot.z<.32)
  assert.ok(y.y>.5&&Math.abs(x.dot(y))<1e-6&&Math.abs(y.dot(z))<1e-6)
  if(speed<.003)stops++
  low=Math.min(low,pivot.y);high=Math.max(high,pivot.y)
  last=pivot
 }
 assert.ok(high-low>.8&&stops>0)
})

test('Caméléon · deux chemins et raccord continu à la fourche',()=>{
 const paths=[canopy(),canopy(true)]
 for(const branch of paths){
  let last=null
  for(let s=0;s<branch.getLength();s+=.005){
   const {pivot,y}=branchFrame(branch,s)
   assert.ok(y.y>.5&&pivot.y<2.2)
   if(last)assert.ok(last.distanceTo(pivot)<.006)
   last=pivot
  }
 }
 const step=climb(paths,()=>.3)
 let prev=null,inner=false,outer=false
 for(let i=0;i<3500;i++){
  const {pivot}=step(.04)
  if(prev)assert.ok(prev.distanceTo(pivot)<.008)
  if(Math.abs(pivot.x)<.05&&pivot.y>1.8){
   if(pivot.z>0)inner=true
   if(pivot.z<-.24)outer=true
  }
  prev=pivot
 }
 assert.ok(inner&&outer)
})

test('Python · le corps reste sur la mousse et passe de la spirale à la reptation',()=>{
 const route=pythonRoute()
 let reach=0,coiled=0,raised=0,last=null
 for(let d=0;d<route.length*2;d+=.016){
  const body=route.pose(d),nose=body.at(-1)
  if(last)assert.ok(last.distanceTo(nose)<.04)
  last=nose.clone()
  let length=0
  for(let i=0;i<body.length;i++){
   const p=body[i]
   assert.ok(Math.hypot(p.x/1.24,(p.z+.043)/.528)<.87)
   assert.ok(p.y>=0&&p.y<.17)
   if(i)length+=p.distanceTo(body[i-1])
   raised=Math.max(raised,p.y)
  }
  assert.ok(Math.abs(length-snakeLength)<.075)
  const span=nose.distanceTo(body[0])
  reach=Math.max(reach,span)
  if(span<.28)coiled++
 }
 assert.ok(reach>1&&coiled>0&&raised>.08)
})

test('Phyllobate · bonds avec retours au sol et zones de réception sûres',()=>{
 const jump=hopping(seeded())
 let jumps=0,prev=0
 for(let i=0;i<10000;i++){
  const {point}=jump(.02)
  if(prev===0&&point.y>0)jumps++
  assert.ok(Math.hypot(point.x/.983,(point.z+.043)/.454)<.8)
  assert.ok(point.y>=0&&point.y<.24&&Math.abs(point.y-prev)<.05)
  prev=point.y
 }
 assert.ok(jumps>50)
})

test('Gecko · courses, virages et pauses sur la paroi',()=>{
 const crawl=wallCrawl(seeded())
 let last=0,rest=0
 for(let i=0;i<15000;i++){
  const {point,run}=crawl(.02)
  assert.ok(Math.abs(point.x)<.67&&Math.abs(point.y)<.37)
  assert.ok(run>=last&&run-last<=.0051)
  if(last===run)rest++
  last=run
 }
 assert.ok(last>10&&rest>500)
})
