import {makeVivarium,exhibits} from './terrarium.js'
import {makeMuseum,tour} from './museum.js'
const museumStop=['Musée de MUZOO · Plan B',316.1,-373.9,'Musée']
let terrariums,museum,inMuseum=false,section=0,collectionsView=false
function mountedAnimal(key){
 const {geometry,skin}=zooModels.get(key+'false')
 const map=skin.clone()
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 if(key==='antelope')map.wrapS=map.wrapT=T.RepeatWrapping
 return new T.Mesh(geometry,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.76}))
}
let gallery=null,indoors=false,caseNo=0,macro=false
const roomStop=['Vivarium · MUZOO',316.1,-373.9,'Vivarium']
const orbitFocus=new T.Vector3()
let orbitDistance=1
function indoorHint(){
 $('vGuide').textContent=macro?'Suivi automatique   ·   Glisse pour tourner   ·   Molette pour zoomer':
  'Salle reconstituée   ·   Flèches pour marcher   ·   Souris pour regarder'
}
function showExhibit(i,zoom){
 caseNo=(i+exhibits.length)%exhibits.length;macro=zoom;indoorHint()
 const [name,latin,url,desc]=exhibits[caseNo]
 $('vName').textContent=name;$('vCaption').textContent=desc
 $('vNumber').textContent='VIVARIUM   /   0'+(caseNo+1)+'    ·    '+latin
 $('vLink').href='https://muzoo.ch/animal/'+url+'/'
 $('vClose').textContent=macro?'Dans la salle':'Gros plan'
 const cam=gallery.camera
 cam.position.set(caseNo*3,zoom?[1.82,2.12,1.77,1.82][caseNo]:1.58,zoom?[.97,1.16,.45,1.08][caseNo]:3.35)
 cam.fov=zoom?43:57
 if(zoom){
  orbitDistance=[1.095,1.32,.54,1.02][caseNo]
 }
 cam.rotation.set(zoom?[-.17,-.649,-.46,-.022][caseNo]:-.049,0,0,'YXZ')
}
function enterBuilding(isMuseum){
 $('zlist').close();$('find').close();$('atlas').close()
 if(!zooActive)zooStop(17,false)
 keys={};follow=false;indoors=true
 document.body.classList.add('vivarium')
 inMuseum=isMuseum;macro=false;indoorHint()
 $('vSwitch').textContent=isMuseum?'Vivarium':'Musée'
 $('vLink').textContent=isMuseum?'Plan B ↗':'Fiche MUZOO ↗'
}
function describeSection(i){
 section=i
 const [name,text]=tour[i]
 $('vName').textContent=name;$('vCaption').textContent=text
 $('vNumber').textContent='MUZOO    /    PLAN B    ·    0'+(i+1)+'   /   04'
 $('vLink').href='https://muzoo.ch/decouvrir/musee/'
 $('vClose').textContent=['Éléphant',museum.dark?'Rallumer':'Éteindre','Monter',collectionsView?'Balcon':'Vitrines'][i]
}
function showSection(i){
 collectionsView=false
 describeSection((i+tour.length)%tour.length);museum.navigate(section)
}
function visitMuseum(){
 enterBuilding(true)
 gallery=museum??=makeMuseum(mountedAnimal)
 showSection(0)
}
function visitRoom(index=0,zoom=false){
 enterBuilding(false)
 gallery=terrariums??=makeVivarium(mountedAnimal)
 showExhibit(index,zoom)
}
function leaveRoom(){
 indoors=false;keys={};dirty=true;document.body.classList.remove('vivarium')
}
function roomFrame(now){
 const dt=Math.min(.07,(now-lastTime)*.001);lastTime=now;lastTraffic=now
 const cam=gallery.camera
 gallery.animate(now*.001,dt)
 const f=+(!!(keys.z||keys.w||keys.ArrowUp))-Number(!!(keys.s||keys.ArrowDown))-joyY
 const side=Number(!!keys.d)-Number(!!(keys.q||keys.a))+joyX
 const turn=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft)
 if(macro){
  orbitFocus.copy(gallery.focus(caseNo));orbitFocus.x+=caseNo*3
  const x=orbitFocus.x-caseNo*3
  const yawBound=d=>Math.asin(clamp(d/orbitDistance,0,.83))
  cam.rotation.y=clamp(cam.rotation.y+(turn+side)*dt*1.15,-yawBound(1.3+x),yawBound(1.3-x))
  const maxRise=Math.asin(clamp((2.54-orbitFocus.y)/orbitDistance,.06,.8))
  cam.rotation.x=clamp(cam.rotation.x-f*dt*.72,-maxRise,caseNo===1||caseNo===2?-.145:.18)
  cam.position.set(0,0,orbitDistance).applyQuaternion(cam.quaternion).add(orbitFocus)
  cam.setViewOffset(1,1,0,caseNo===0?.078:.052,1,1)
 }else{
  if(cam.view?.enabled)cam.clearViewOffset()
  cam.rotation.y-=turn*dt*1.49
  const a=-cam.rotation.y
  if(inMuseum){
   const i=gallery.walk((Math.cos(a)*side+Math.sin(a)*f)*dt*3.25,(Math.sin(a)*side-Math.cos(a)*f)*dt*3.25)
   if(section!==i){collectionsView=false;describeSection(i)}
  }else{
   cam.position.x=clamp(cam.position.x+(Math.cos(a)*side+Math.sin(a)*f)*dt*2.1,-1.22,10.22)
   cam.position.z=clamp(cam.position.z+(Math.sin(a)*side-Math.cos(a)*f)*dt*2.1,1,4.68)
   const j=clamp(Math.round(cam.position.x/3),0,3)
   if(caseNo!==j){
    const pos=cam.position.clone(),rot=cam.rotation.clone()
    showExhibit(j,false);cam.position.copy(pos);cam.rotation.copy(rot)
   }
  }
 }
 cam.aspect=camera.aspect;cam.zoom=Math.min(1,cam.aspect/.99);cam.updateProjectionMatrix()
 renderer.render(gallery.scene,cam)
}
function connectRoom(){
 $('vDoor').onclick=()=>visitRoom()
 $('vVisit').onclick=()=>visitRoom()
 $('mDoor').onclick=$('mVisit').onclick=visitMuseum
 $('vSwitch').onclick=()=>inMuseum?visitRoom():visitMuseum()
 $('vNext').onclick=()=>inMuseum?showSection(section+1):showExhibit(caseNo+1,macro)
 $('vBack').onclick=()=>inMuseum?showSection(section-1):showExhibit(caseNo-1,macro)
 $('vClose').onclick=()=>{
  if(!inMuseum)return showExhibit(caseNo,!macro)
  const cam=gallery.camera
  if(section===0){
   cam.position.set(-2.09,1.65,3.7);cam.rotation.set(.15,-.21,0,'YXZ');cam.fov=61
  }else if(section===1)gallery.toggle()
  else if(section===2)return showSection(3)
  else if(collectionsView)return showSection(3)
  else{
   collectionsView=true
   cam.position.set(-3.21,5.4,6.55);cam.rotation.set(.009,Math.PI,0,'YXZ');cam.fov=70
  }
  describeSection(section)
 }
 $('vReturn').onclick=()=>zooStop(zooIndex,zClose)
 for(let i=0;i<4;i++){
  const b=document.createElement('button')
  b.textContent='Vivarium · '+exhibits[i][0]
  b.onclick=()=>visitRoom(i,true);$('zitems').append(b)
 }
}
