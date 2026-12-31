import {test} from 'node:test'
import assert from 'node:assert/strict'
import {museumStep,tour} from '../src/museum.js'

test('Passage à pied du parterre à la mezzanine et retour par la traversée',()=>{
 const p={x:0,y:1.65,z:tour[0][3]}
 const obstacles=[[-.55,-.42,3.09,1.78,0]]
 function travel(x,z){
  const dx=x-p.x,dz=z-p.z,n=Math.ceil(Math.hypot(dx,dz)*10)
  let room
  for(let j=0;j<n;j++){
   const prev=p.y
   room=museumStep(p,obstacles,dx/n,dz/n)
   assert.ok(Math.abs(p.y-prev)<.055)
  }
  assert.ok(Math.hypot(p.x-x,p.z-z)<.001)
  return room
 }
 assert.equal(travel(2.85,5.72),0)
 assert.equal(travel(2.85,-8.4),1)
 assert.equal(travel(9.51,-8.4),2)
 assert.equal(travel(9.51,8.3),3)
 assert.equal(travel(1.85,8.3),3)
 assert.equal(p.y,5.4)
 for(let i=0;i<40;i++)museumStep(p,obstacles,0,-.1)
 assert.ok(p.z>=6.47)
 travel(1.85,8.3)
 travel(9.51,8.3)
 travel(9.51,-8.4)
 assert.equal(p.y,1.65)
 assert.equal(travel(0,-8.4),1)
 for(let i=0;i<90;i++)museumStep(p,obstacles,0,.1)
 assert.ok(p.z<=-2.19)
})

test('Navigation directe vers les quatre espaces et protection du mur latéral',()=>{
 tour.forEach(([, ,x,z],i)=>{
  const p={x,y:i===3?5.4:1.65,z}
  assert.equal(museumStep(p,[],0,0),i)
 })
 const p={x:7.5,y:1.65,z:0}
 for(let j=0;j<20;j++)museumStep(p,[],.15,0)
 assert.ok(p.x<7.65)
})
