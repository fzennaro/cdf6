import {lines,track,service,flight,runway,circuit,touchdown,period} from './traffic.js'
import {railCab,airframe} from './bodywork.js'
let railClock=0,airClock=6,lastTraffic=0,onboard=null,watchPlane=-1
const trains=[],aircraft=[]
let movableMaterial
// Each rigid part gets one indexed geometry. Doors and propellers move separately.
function batch(parent){
 const positions=[],colors=[],normals=[],indices=[]
 const group=new T.Group();parent.add(group)
 function part(g,x,y,z,c,ry=0,rx=0,rz=0){
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
  g.translate(x,y,z)
  const offset=positions.length/3
  for(let v of g.attributes.position.array)positions.push(v)
  for(let v of g.attributes.normal.array)normals.push(v)
  for(let i=0;i<g.attributes.position.count;i++)colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255)
  for(let i of g.index.array)indices.push(offset+i)
  g.dispose()
 }
 function box(x,y,z,w,h,l,c,rz=0,rx=0){part(new T.BoxGeometry(w,h,l),x,y,z,c,0,rx,rz)}
 function finish(){
  const geo=geom({position:[positions,3],normal:[normals,3],tint:[colors,3]},indices)
  const m=new T.Mesh(geo,movableMaterial);m.layers.enable(1);group.add(m)
  return group
 }
 return {part,box,group,finish}
}
const signMaps=new Map()
function panel(group,text,x,y,z,w,h,rot,fg='#ffffff',bg='#132b40'){
 const key=[text,w,h,fg,bg].join('|')
 if(!signMaps.has(key)){
  const c=ctx(512,Math.round(512*h/w))
  c.fillStyle=bg;c.fillRect(0,0,512,c.canvas.height)
  c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
  c.font='600 '+(.72*c.canvas.height)+'px Segoe UI'
  c.fillText(text,256,.47*c.canvas.height,475)
  const map=texture(c);map.colorSpace=T.SRGBColorSpace
  signMaps.set(key,new T.MeshBasicMaterial({map}))
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,h),signMaps.get(key))
 m.position.set(x,y,z);m.rotation.y=rot;group.add(m);return m
}
const doorOffset=6.24,carLength=20.44
function coach(line,j){
 const root=new T.Group();scene.add(root)
 const {box,part,finish}=batch(root)
 const dark=0x1a2936,metal=0x859298,ivory=0xf0eee5,c=line.color,platform=line.route===1?-1:1
 const doorL=batch(root),doorR=batch(root)
 const signs=[]
 function destination(text,x,y,z,w,h,angle,fg,bg){
  const out=panel(root,text,x,y,z,w,h,angle,fg,bg)
  if(line.route<2)signs.push({out,back:panel(root,'La Chaux-de-Fonds',x,y,z,w,h,angle,fg,bg)})
 }
 const title=(line.route===3?'RE   ':'R   ')+line.name
 box(0,.64,0,20,.18,2.76,0x59616a)
 box(0,.744,0,19.98,.04,.86,0x454f60)
 box(0,3.45,0,20,.22,2.77,ivory)
 box(0,3.6,0,19.8,.11,2.5,metal)
 box(0,3.8,0,4.6,.38,1.83,0x677479)
 box(0,.402,0,19.3,.33,2.11,dark)
 for(let a of [-7.6,-6.2,6.2,7.6])part(new T.CylinderGeometry(.42,.42,2,16),a,.414,0,0x171818,0,pi/2)
 for(let s of [-1,1]){
  const side=s*1.34
  box(0,3.16,side,20,.41,.1,ivory)
  box(0,3.22,s*1.405,19.99,.146,.04,c)
  box(0,3.31,s*.58,18.98,.055,.152,0xfff9dc)
  box(0,2.88,s*1.03,10.37,.073,.55,metal)
  for(let [x,len] of [[0,10.72],[8.55,2.88],[-8.55,2.88]]){
   box(x,1.234,side,len,1.01,.12,ivory)
   box(x,1.067,s*1.408,len,.33,.031,c)
   box(x,1.674,s*1.408,len,.235,.028,dark)
   box(x,2.889,side,len,.256,.14,dark)
   box(x,1.76,s*1.28,len,.072,.17,metal)
  }
  for(let x of [-9.8,-7.22,-5.244,-3.17,-1.055,1.055,3.17,5.244,7.22,9.8]){
   box(x,2.24,side,.158,1.23,.12,dark)
   box(x,2.27,s*1.26,.104,1.19,.05,ivory)
  }
  destination(title,0,2.9,s*1.43,3.3,.248,s<0?pi:0,'#ffda72','#12191b')
  for(let a of [-doorOffset,doorOffset]){
   for(let dir of [-1,1]){
    const leaf=s===platform?(dir===1?doorR:doorL).box:box
    const x=a+.445*dir
    leaf(x,1.267,s*1.46,.887,1.181,.088,c)
    leaf(x,2.85,s*1.46,.887,.25,.088,c)
    for(let k of [-1,1])leaf(x+.375*k,2.29,s*1.46,.135,.89,.088,c)
    leaf(a+.024*dir,1.88,s*1.47,.03,2.19,.091,dark)
   }
   box(a,.655,s*1.398,1.81,.08,.34,metal)
   box(a,.702,s*1.531,1.79,.022,.075,0xffbc36)
   for(let k of [-1,1])box(a+k*1.057,2.04,s*.97,.047,2.53,.047,0xf4b91e)
  }
  // Upholstered seats, headrests and armrests on both sides of the aisle.
  for(let i=0;i<8;i++){
   let x=-4.48+i*1.28,dir=i<4?-1:1
   for(let side of [.635,1.063]){
    box(x,.977,s*side,.24,.42,.174,dark)
    box(x,1.22,s*side,.63,.149,.411,0x325375)
    box(x+.293*dir,1.634,s*side,.137,.908,.424,0x233e5a,-dir*.12)
    box(x+.36*dir,2.034,s*side,.162,.212,.383,0x466782,-dir*.12)
    box(x+.358*dir,2.084,s*side,.165,.125,.279,0xdce1dc,-dir*.12)
   }
   box(x,1.48,s*.415,.5,.064,.057,0x273342)
  }
  const cab=(j===0&&s===-1)||(j===line.count-1&&s===1)
  box(s*9.88,2,0,.14,2.73,2.76,0xb2bab8)
  box(s*9.77,1.94,0,.081,2.37,1.086,dark)
  box(s*9.71,2.27,0,.04,.86,.77,0x40586b)
  destination(line.name,s*9.66,3,0,2.38,.276,-s*pi/2,'#fdcf67')
  if(cab)railCab(part,s,c)
  else box(s*10.14,1.97,0,.382,2.87,2.42,dark)
 }
 if(j===0){
  box(3,4.5,0,2,.07,.075,dark,.74)
  box(3,5.376,0,2,.07,.075,c,-.74)
  box(2.22,5.975,0,.15,.07,1.83,dark)
 }
 finish()
 return {root,signs,left:doorL.finish(),right:doorR.finish()}
}

function startTraffic(makePlane){
 movableMaterial=shader(`
  varying vec3 N,C;
  void main(){
   vec3 n=normalize(N),v=normalize(cameraPosition-p);
   float key=max(0.,dot(n,sun));
   vec3 col=C*(vec3(.74,.79,.86)+key*vec3(.47,.41,.34)+.064*n.y);
   col*=.84+.16*shading(p,.00018);
   col+=.16*pow(max(0.,dot(n,normalize(v+sun))),28.);
   gl_FragColor=vec4(atmosphere(col,distance(cameraPosition,p)),1.);
  }`,`
  attribute vec3 tint;varying vec3 p,N,C;
  void main(){
   p=(modelMatrix*vec4(position,1.)).xyz;
   N=mat3(modelMatrix)*normal;C=tint;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`)
 for(const line of lines){
  const cars=Array.from({length:line.count},(_,j)=>coach(line,j))
  trains.push({line,cars,run:runs[line.route]})
 }
 for(let jet of [false,true]){
  const g=batch(scene),root=g.group
  makePlane(0,0,0,jet?0x1b4888:0xc5262d,jet,g)
  root.scale.setScalar(jet?1.49:1)
  const rotor=batch(root)
  if(!jet){
   for(let i=0;i<3;i++){
    const a=2*pi*i/3
    rotor.box(0,.61*Math.cos(a),.61*Math.sin(a),.065,1.13,.119,0x26282b,0,a)
   }
   rotor.finish();rotor.group.position.set(3.392,1.422,0)
  }
  g.finish()
  aircraft.push({jet,root,rotor:rotor.group})
 }
 makePlatforms();positionTrains();positionPlanes()
 wireTraffic()
}
function runwaySurface(){
 const p=[],c=[],ind=[]
 // A narrow terrain-following strip for pavement, edge and threshold markings.
 function strip(u0,u1,d0,d1,value,lift){
  const n=Math.ceil((u1-u0)/2),m=Math.ceil(Math.abs(d1-d0)/2)
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const [x,z]=runway(u0+(u1-u0)*i/n,d0+(d1-d0)*j/m),k=p.length/3
   p.push(x,height(x,z)+lift,z)
   c.push(value)
   if(i<n&&j<m)ind.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)
  }
 }
 strip(-35,1055,-13.4,13.4,.235,.052)
 strip(-17,865,24,39,.326,.054)
 strip(-17,41,11,27,.333,.054)
 strip(728,782,11,27,.333,.054)
 for(let s of [-1,1]){
  strip(-32,1054,12.6*s,12.91*s,.877,.084)
  for(let i=0;i<4;i++){
   const d=s*(.96+i*2.62)
   for(let u of [-21,1001])strip(u,u+23,d,d+s*1.36,.924,.085)
  }
 }
 for(let u=14;u<990;u+=46)strip(u,u+23,-.32,.32,.91,.086)
 const obj=add(geom({position:[p,3],shade:[c,1]},ind),shader(`
 varying float stone;
 void main(){
  vec3 col=vec3(stone)+.078*(texture2D(tex,p.xz*.114).rrr-.5);
  col*=.62+.38*shading(p,.00006);
  gl_FragColor=vec4(atmosphere(col,distance(p,cameraPosition)),1.);
 }`,`attribute float shade;varying float stone;varying vec3 p;
 void main(){p=position;stone=shade;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`))
 obj.renderOrder=1
}
function positionTrains(dt=0){
 for(let train of trains){
  if(train.run){regionalCars(train,dt);continue}
  const {line,cars}=train
  const state=train.state=service(railClock,line)
  for(let i=0;i<cars.length;i++){
   const car=cars[i],u=state.u+10+i*carLength
   const a=track(line.route,u-9),b=track(line.route,u+9)
   const [x,z]=world(u,(a.d+b.d)/2)
   car.root.position.set(x,-5.51+(a.rise+b.rise)/2,z)
   car.root.rotation.set(0,stationYaw-Math.atan2(b.d-a.d,18),Math.atan2(b.rise-a.rise,18),'YXZ')
   car.left.position.x=-.91*state.door;car.right.position.x=.91*state.door
  }
 }
}
function positionPlanes(){
 aircraft.forEach((plane,index)=>{
  const s=plane.state=flight(airClock+index*circuit/2)
  const [x,z]=runway(s.u,s.d),angle=.61494+s.heading
  const [ax,az]=runway(s.u-3,s.d),[bx,bz]=runway(s.u+3,s.d)
  const slope=Math.atan2(height(bx,bz)-height(ax,az),6)*Math.cos(s.heading)
  // Once airborne, interpolate altitude relative to the threshold, not the ground below.
  let y=height(x,z)+.071
  if(s.y>0){
   const datum=20+4.7*clamp((s.s-50)/(touchdown-50),0,1)
   y=datum+s.y+.071
  }
  plane.root.position.set(x,y,z)
  plane.root.rotation.set(s.bank,angle,s.pitch+slope*clamp(1-s.y/2,0,1),'YXZ')
  plane.rotor.rotation.x=airClock*54
 })
}
let flightOrbit=0,flightElevation=.265,flightDistance=1
function railMove(dx,dz){
 const {car}=onboard,theta=car.root.rotation.y
 onboard.u=clamp(onboard.u+dx*Math.cos(theta)-dz*Math.sin(theta),-9.1,9.1)
 const limit=Math.abs(onboard.u)>5.05?1.04:.268
 onboard.d=clamp(onboard.d+dx*Math.sin(theta)+dz*Math.cos(theta),-limit,limit)
}
function transportCamera(){
 if(driver)return cabCamera(driver)
 if(pilot)return pilotCamera()
 if(onboard?.outside){
  const {train}=onboard,{dir}=train.run,{sign,s,leg}=train.state
  const direction=dir*sign
  const car=direction>0?train.cars.at(-1):train.cars[0]
  const point=car.root.localToWorld(new V(7*direction,2,0))
  const heading=car.root.rotation.y+(direction<0?pi:0)
  const angle=heading+.59+onboard.orbit
  X=point.x+20*Math.cos(angle);Z=point.z-20*Math.sin(angle)
  eye=Math.max(point.y+6,roof(X,Z)+2)
  yaw=Math.atan2(point.x-X,Z-point.z)
  pitch=Math.atan2(point.y-eye,20)
  if(!sampleLine(leg,s)[3])return
 }
 if(onboard){
  const {car,u,d}=onboard
  const point=car.root.localToWorld(new V(u,2.29,d))
  if(onboard.outside){yaw=pi/2-car.root.rotation.y;pitch=0}
  else yaw-=car.root.rotation.y-onboard.heading
  onboard.heading=car.root.rotation.y
  X=point.x;Z=point.z;eye=point.y
 }else if(watchPlane>=0){
  const {root,state,jet}=aircraft[watchPlane]
  const center=root.position.clone()
  center.y+=jet?2.12:1.47
  const angle=root.rotation.y+flightOrbit+1.02-.46*clamp(state.y/10,0,1)
  const distance=(jet?25:18)*flightDistance
  X=center.x-distance*Math.cos(angle)*Math.cos(flightElevation)
  Z=center.z+distance*Math.sin(angle)*Math.cos(flightElevation)
  eye=Math.max(center.y+distance*Math.sin(flightElevation),height(X,Z)+1.25)
  altitude=eye-height(X,Z)
  yaw=Math.atan2(center.x-X,Z-center.z)
  pitch=Math.atan2(center.y-eye,dist(center.x-X,center.z-Z))
 }
}
function clearTrip(){
 clearCab()
 if(pilot){
  pilot=null
  for(const plane of aircraft)plane.root.visible=true
  document.body.classList.remove('piloting','cockpit')
  positionPlanes()
 }
 if(onboard)onboard.train.run.rate=1
 onboard=null;watchPlane=-1
 document.body.classList.remove('passenger','planeView','traffic')
 $('journey').hidden=true
}
function board(n){
 const train=trains[n]
 const stop=platformAt(X,Z)?.index||0
 if(!train.state.open||train.run.index!==stop){
  summon(train.run,stop);positionTrains();dirty=true;return
 }
 let [u]=stationXY(X,Z)
 const index=stop?1:clamp(Math.floor((u-train.line.start)/carLength),0,train.cars.length-1)
 const car=train.cars[index]
 onboard={train,car,index,orbit:0,u:-3.68,d:0,heading:car.root.rotation.y}
 document.body.classList.add('passenger')
 select(null);keys={};camera.fov=76;camera.updateProjectionMatrix()
 yaw=pi/2-car.root.rotation.y+(n===0?.25:-.25);pitch=-.062
 dirty=true
}
function leaveTrain(){
 const {train,index}=onboard
 if(!train.state.open)return
 if(train.run.index)return jump(railPlaces.find(p=>p.halt.n===train.line.route&&p.halt.index===train.run.index),true)
 const k=train.line.route
 const u=clamp(train.line.start+index*carLength+10+doorOffset,16,130)
 clearTrip();mode(true)
 ;[X,Z]=world(u,k===0?37.4:41.08)
 altitude=1.72;eye=floorQuai+altitude;yaw=pi/2-stationYaw;pitch=.025
 dirty=true
}
function watch(index,phase){
 if(phase!=null)airClock=(phase-index*circuit/2+circuit)%circuit
 if(watchPlane===-1){mode(false);select(null)}
 watchPlane=index;flightOrbit=0;flightElevation=.265;flightDistance=1
 document.body.classList.add('planeView')
 dirty=true
}
function endTrip(){
 if(watchPlane>=0)jump(visitors[2],true)
 else if(onboard)jump(visitors[1],true)
}
function advanceTraffic(now){
 const delta=lastTraffic?Math.min(.25,(now-lastTraffic)*.001):0
 lastTraffic=now
 const railNear=!!onboard||!!platformAt(X,Z)||dist(X-480,Z-395)<670
 const airNear=watchPlane!==-1||dist(X+1990,Z-2010)<1250
 if(document.hidden||document.querySelector('dialog[open]'))return
 if(railNear||airNear||!walking&&altitude>220){
  if(railNear||!walking){railClock+=delta;positionTrains(delta)}
  if(pilot)flyManual(delta)
  else if(airNear||!walking){airClock+=delta;positionPlanes()}
  dirty=true
 }
}


function wireTraffic(){
 wirePilot();wireCab()
 for(let i=0;i<2;i++)$('board'+i).onclick=()=>board(i)
 $('jMain').onclick=()=>{
  if(driver)return cabInput('assist')
  if(pilot)return toggleCabin()
  if(onboard){
   const {train}=onboard
   if(train.state.open)leaveTrain()
   else if(!train.state.stopped){nextStop(train.run);train.run.t=2;positionTrains();dirty=true}
  }else watch(watchPlane<0?0:watchPlane,14)
 }
 $('jSecond').onclick=()=>{
  if(driver)return cabInput('rate')
  if(pilot)return startPilot(watchPlane)
  if(onboard){
   const {car,train}=onboard
   const side=train.line.route===0?1:-1
   if(onboard.outside){onboard.outside=false;onboard.window=false}
   else if(onboard.window){onboard.window=false;onboard.outside=true;onboard.orbit=0;dirty=true;return}
   else onboard.window=true
   onboard.u=onboard.window?-2.03:-3.68;onboard.d=onboard.window?.254*side:0
   yaw=(onboard.window?(side===1?pi-.18:.18):pi/2+.25*side)-car.root.rotation.y
   pitch=-.05;dirty=true
  }else watch(watchPlane<0?1:watchPlane,touchdown-9)
 }
 $('jThird').onclick=()=>{
  if(driver)return leaveTrain()
  if(pilot)return startPilot(1-watchPlane)
  if(onboard){
   const {train}=onboard
   if(train.state.open)depart(train.run)
   else train.run.rate=train.run.rate===1?10:train.run.rate===10?40:1
   positionTrains();dirty=true
  }else if(watchPlane<0)watch(0)
  else watch(1-watchPlane)
 }
 $('jPilot').onclick=()=>startPilot(Math.max(0,watchPlane))
 $('jExit').onclick=endTrip
}
function trafficUi(){
 const [u,d]=stationXY(X,Z),halt=platformAt(X,Z)
 const platform=walking&&!onboard&&(!!halt||u>=-6&&u<=134&&d>35.8&&d<42.8&&eye>-4.75)
 const apron=watchPlane!==-1||dist(X+1970,Z-2010)<595&&altitude<195
 const visible=!zooActive&&(platform||apron||!!onboard)
 $('journey').hidden=!visible
 document.body.classList.toggle('traffic',visible)
 if(!visible)return
 const set=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text}
 $('jBoard').hidden=!platform;$('jActions').hidden=platform
 $('jExit').hidden=!onboard&&watchPlane<0
 $('jPilot').hidden=!!onboard||!!pilot
 $('jMain').classList.toggle('cta',!!onboard&&onboard.train.state.open||!!pilot)
 $('jMain').disabled=false;$('jThird').disabled=false
 $('jDrive').hidden=!onboard||!!driver||!onboard.train.state.open
 if(driver)return cabUi(set)
 if(pilot)return pilotHud(set)
 if(platform){
  set('jTitle',(halt?.name||'La Chaux-de-Fonds')+'  ·  Départs')
  for(let i=0;i<2;i++){
   $('board'+i).hidden=!!halt&&halt.n!==i
   const {line,state:s,run}=trains[i]
   const here=run.index===(halt?.index||0)&&s.open
   set('destination'+i,here?s.destination:halt&&halt.index===run.stops.length-1?'La Chaux-de-Fonds':line.name)
   set('time'+i,here?'Départ dans '+s.seconds+' s':'En ligne')
   set('button'+i,here?'Monter  →':'Faire venir')
  }
 }else if(onboard){
  const {run,state:s}=onboard.train
  set('jTitle',s.stopped?s.here+'  →  '+s.destination+(s.open?'  ·  '+s.seconds+' s':''):s.next+'  ·  '+(s.remaining/1000).toFixed(1)+' km   ·   '+Math.round(3.6*s.speed)+' km/h')
  set('jMain',s.open?'Descendre':s.stopped?'Portes…':'Arrêt suivant')
  $('jMain').disabled=s.stopped&&!s.open
  set('jSecond',onboard.outside?'Voir l’allée':onboard.window?'Vue extérieure':'Vue fenêtre')
  set('jThird',s.open?'Partir':'Temps ×'+run.rate)
 }else{
  const a=aircraft[Math.max(0,watchPlane)]
  set('jTitle',watchPlane<0?'Éplatures   ·   Tour de piste':(a.jet?'Jet':'Monomoteur')+'   ·   '+a.state.label+'   ·   '+Math.round(a.state.v*3.6)+' km/h')
  set('jMain','Décollage');set('jSecond','Atterrissage')
  set('jThird',watchPlane<0?'Suivre':a.jet?'Monomoteur':'Jet')
 }
}

let previousShadow=0
function movingShadows(){
 const now=performance.now()
 if(zooActive||altitude>180||now-previousShadow<60)return false
 if(watchPlane>=0||onboard||dist(X-480,Z-395)<360||dist(X+1990,Z-2010)<715){
  previousShadow=now;return true
 }
 return false
}
