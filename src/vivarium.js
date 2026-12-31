import {makeVivarium,exhibits} from './terrarium.js'
let gallery=null,indoors=false,caseNo=0,macro=false
const roomStop=['Vivarium · MUZOO',316.1,-373.9,'Vivarium']
function showExhibit(i,zoom){
 caseNo=(i+4)%4;macro=zoom
 const [name,latin,url,desc]=exhibits[caseNo]
 $('vName').textContent=name;$('vCaption').textContent=desc
 $('vNumber').textContent='VIVARIUM   /   0'+(caseNo+1)+'    ·    '+latin
 $('vLink').href='https://muzoo.ch/animal/'+url+'/'
 $('vClose').textContent=macro?'Dans la salle':'Gros plan'
 const cam=gallery.camera
 cam.position.set(caseNo*3,zoom?[1.825,1.69,1.714,1.8][caseNo]:1.58,zoom?[.99,1.03,.48,.88][caseNo]:3.35)
 cam.fov=zoom?43:57
 cam.rotation.set(zoom?[-.06,-.127,-.137,-.135][caseNo]:-.049,0,0,'YXZ')
}
function visitRoom(index=0,zoom=false){
 $('zlist').close();$('find').close();$('atlas').close()
 if(!zooActive)zooStop(17,false)
 keys={};follow=false;indoors=true
 document.body.classList.add('vivarium')
 gallery??=makeVivarium()
 showExhibit(index,zoom)
}
function leaveRoom(){
 indoors=false;keys={};dirty=true;document.body.classList.remove('vivarium')
}
function roomFrame(now){
 const dt=Math.min(.07,(now-lastTime)*.001);lastTime=now;lastTraffic=now
 const cam=gallery.camera
 const f=+(!!(keys.z||keys.w||keys.ArrowUp))-Number(!!(keys.s||keys.ArrowDown))-joyY
 const side=Number(!!keys.d)-Number(!!(keys.q||keys.a))+joyX
 const turn=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft)
 if(!macro){
  cam.rotation.y-=turn*dt*1.49
  const a=-cam.rotation.y
  cam.position.x=clamp(cam.position.x+(Math.cos(a)*side+Math.sin(a)*f)*dt*2.1,-1.22,10.22)
  cam.position.z=clamp(cam.position.z+(Math.sin(a)*side-Math.cos(a)*f)*dt*2.1,1,4.68)
  const j=clamp(Math.round(cam.position.x/3),0,3)
  if(caseNo!==j){
   const pos=cam.position.clone(),rot=cam.rotation.clone()
   showExhibit(j,false);cam.position.copy(pos);cam.rotation.copy(rot)
  }
 }
 cam.aspect=camera.aspect;cam.zoom=Math.min(1,cam.aspect/.99);cam.updateProjectionMatrix();gallery.animate(now*.001)
 renderer.render(gallery.scene,cam)
}
function connectRoom(){
 $('vDoor').onclick=()=>visitRoom()
 $('vVisit').onclick=()=>visitRoom()
 $('vNext').onclick=()=>showExhibit(caseNo+1,macro)
 $('vBack').onclick=()=>showExhibit(caseNo-1,macro)
 $('vClose').onclick=()=>showExhibit(caseNo,!macro)
 $('vReturn').onclick=()=>zooStop(zooIndex,zClose)
 for(let i=0;i<4;i++){
  const b=document.createElement('button')
  b.textContent='Vivarium · '+exhibits[i][0]
  b.onclick=()=>visitRoom(i,true);$('zitems').append(b)
 }
}
