import {createDriver,advanceDriver,command,aspect} from './driver.js'
let driver=null,signalGroup=null,signalSet=null
const aspectNames={stop:'Arrêt',warn:'Avertissement',clear:'Voie libre',clearDistant:'Annonce libre'}
const lampColors={stop:'#ff5045',warn:'#ffba42',clear:'#68f1ae',clearDistant:'#68f1ae'}
function takeCab(){
 if(!onboard||!onboard.train.state.open)return
 const train=onboard.train
 driver=createDriver(train.run,train.line.route)
 train.driver=driver;onboard.window=onboard.outside=false
 document.body.classList.add('driving')
 $('notice').hidden=true;keys={};camera.fov=68;camera.updateProjectionMatrix()
 positionTrains();dirty=true
}
function clearCab(){
 if(!driver)return
 const {train}=onboard
 delete train.driver
 train.run.t=2;train.run.rate=1
 driver=null
 removeSignals()
 document.body.classList.remove('driving')
 positionTrains()
}
function removeSignals(){
 if(signalGroup){
  scene.remove(signalGroup)
  signalGroup.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}})
 }
 signalGroup=signalSet=null
}
function trackSigns(d){
 if(signalSet!==d.signals){
  removeSignals()
  signalGroup=new T.Group();scene.add(signalGroup);signalSet=d.signals
  function mount(at,side,high,w,h,draw){
   const s=d.start+(at+d.half)*d.dir
   const [x,y,z,tunnel]=sampleLine(d.link.leg,s),[a,,b]=sampleLine(d.link.leg,s+d.dir*3)
   const theta=Math.atan2(a-x,b-z)
   const g=new T.Group();signalGroup.add(g)
   const lat=-(tunnel?2.5:2.91)*side
   g.position.set(x+lat*Math.cos(theta),y,z-lat*Math.sin(theta))
   g.rotation.y=theta+pi
   const pole=new T.Mesh(new T.BoxGeometry(.102,high+.18,.11),new T.MeshBasicMaterial({color:0x464b51}))
   pole.position.y=high/2-.09;g.add(pole)
   const c=ctx(160,Math.round(160*h/w)),map=texture(c);map.colorSpace=T.SRGBColorSpace
   const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.12}))
   face.position.set(0,high,.081);g.add(face)
   if(draw)draw(c)
   return {c,map,g}
  }
  for(const s of d.signals)s.face=mount(s.at,s.mount==='right'?1:-1,3.44,1.08,2.58)
  for(let i=1;i<d.limits.length;i++){
   const l=d.limits[i],prev=d.limits[i-1],x=l.v<prev.v?l.begin:l.begin-2*d.half
   if(x<8||x>d.length)continue
   mount(x,1,2,1.04,.8,c=>{
    c.fillStyle='#161e28';c.fillRect(0,0,160,124);c.fillStyle='#fffcf1';c.fillRect(6,6,148,112)
    c.fillStyle='#11151a';c.textAlign='center';c.font='900 76px Arial';c.fillText(l.v,80,90)
   })
  }
 }
 for(const s of d.signals){
  const {g,c,map}=s.face,light=aspect(d,s)
  g.visible=s.at>d.travel-1&&s.at<d.travel+1600
  if(!g.visible||s.display===light)continue
  s.display=light
  const distant=s.kind==='distant'
  c.clearRect(0,0,160,390)
  function housing(x,y,w,h){
   c.beginPath();c.roundRect(x,y,w,h,14);c.fillStyle='#10161b';c.fill();c.strokeStyle='#d9e0df';c.lineWidth=5;c.stroke()
  }
  function lamp(x,y,on){
   if(on){c.shadowColor=lampColors[light];c.shadowBlur=17}
   c.fillStyle=on?lampColors[light]:'#384049';c.beginPath();c.arc(x,y,22,0,2*pi);c.fill();c.shadowBlur=0
   if(on){c.fillStyle='#ffffff99';c.beginPath();c.arc(x,y,12,0,2*pi);c.fill()}
  }
  if(!distant){
   housing(34,5,92,147)
   lamp(80,45,light!=='stop');lamp(80,111,light==='stop')
  }
  if(distant||light==='warn'){
   const y=distant?47:160
   housing(5,y,150,125)
   lamp(46,y+34,light==='clearDistant');lamp(114,y+91,light==='clearDistant')
   lamp(46,y+91,light==='warn');lamp(114,y+34,light==='warn')
  }
  c.fillStyle='white';c.fillRect(15,302,130,62)
  c.fillStyle='#111';c.textAlign='center';c.font='bold 45px Arial'
  c.fillText(s.ref||'S'+(d.signals.indexOf(s)+1),80,350,117)
  map.needsUpdate=true
 }
}
// Cut the terrain only where it intersects the tunnel visible from the train.
function updateBore(){
 U.boreActive.value=0
 if(!onboard)return
 const {leg,s}=onboard.train.state,dir=onboard.train.run.dir
 const start=driver?s+driver.half*dir:s
 for(let i=0;i<28;i++){
  const q=sampleLine(leg,start+(i-(driver?2:13))*10*dir)
  U.bore.value[i].set(...q)
  if(q[3])U.boreActive.value=1
 }
}
function cabCamera(d){
 const pos=d.start+(d.travel+d.half+.35)*d.dir
 const [x,y,z]=sampleLine(d.link.leg,pos),[a,b,c]=sampleLine(d.link.leg,pos+d.dir*14)
 X=x;Z=z;eye=y+2.62
 yaw=Math.atan2(a-x,z-c);pitch=Math.atan2(b-y,14)-.084
 trackSigns(d)
}
const metres=n=>n>=1000?(n/1000).toFixed(2).replace('.',',')+' km':Math.ceil(n)+' m'
function cabMessage(d){
 if(d.urgent)return d.urgent+'  ·  '+(d.speed?'Freinage d’urgence':'A  Réarmer')
 if(d.pending)return 'A  Acquitter l’avertissement  ·  '+Math.ceil(d.ackTime)+' s'
 if(!d.released&&d.left<9&&!d.speed)return 'Canton occupé  ·  '+Math.ceil(6-d.holding)+' s'
 if(!d.forward)return (d.switched?'Changement de cabine  ·  ':'')+'M  Sélectionner la marche avant'
 if(d.atStation&&!d.closing)return 'P  Fermer les portes'
 if(d.doors>0)return 'Fermeture des portes…'
 if(!d.speed&&d.lever<=0)return '↑  Ajouter de la traction'
 if(d.speed>d.safe+.4)return d.braking?'Freinage assisté':'↓  Freiner'
 if(d.braking)return 'Vitesse régulée'
 if(d.left<450)return 'Arrêt à '+metres(d.left)
 return d.lever<0?'Frein de service':d.lever?'Traction':'Marche sur l’erre'
}
const cabKeys={ArrowUp:'up',ArrowDown:'down',w:'up',z:'up',s:'down',m:'direction',p:'doors',n:'neutral',a:'ack',' ':'space',f:'lamp',t:'rate',r:'assist'}
function cabInput(k){
 command(driver,k)
 dirty=true
}
function wireCab(){
 $('jDrive').onclick=takeCab
 for(const b of document.querySelectorAll('[data-drive]'))b.onclick=()=>cabInput(b.dataset.drive)
 $('handle').oninput=e=>{
  const v=Number(e.target.value)
  for(let i=0;i<12&&driver.lever!==v;i++)cabInput(driver.lever<v?'up':'down')
  e.target.value=driver.lever
 }
}
function cabUi(set){
 const d=driver
 set('jTitle',d.atStation?d.here+'  →  '+d.destination:d.next+'   ·   '+metres(d.length-d.travel))
 set('jMain',d.assist?'Aide au freinage ✓':'Freinage manuel')
 set('jSecond','Temps ×'+d.rate)
 set('jThird','Descendre')
 $('jThird').disabled=d.doors<1
 set('railPrompt',cabMessage(d))
 $('railPrompt').classList.toggle('alarm',!!d.urgent||d.pending||!d.assist&&d.speed>d.safe)
 set('dirKey',d.forward?'M · Avant':'M · Sens')
 set('doorKey',d.closing?'P · Ouvrir':'P · Fermer')
 $('doorKey').disabled=!d.atStation
 $('dirKey').disabled=d.speed>0||d.lever!==0
 $('ackKey').classList.toggle('alert',!!d.urgent||d.pending)
 $('handle').value=d.lever
 $('handle').setAttribute('aria-valuetext',d.lever>0?'Traction '+d.lever:d.lever<0?'Frein '+(-d.lever):'Neutre')
}
