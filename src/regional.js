import {timetable,sampleLine,summon,nextStop,depart,advanceRun} from './line.js'
let reg,region,runs
const railPlaces=[],beds=new Map(),halts=[]
const boundX=(x,z)=>z< -1950?clamp(x,-5950,5950):clamp(x,-8950,12950)
const cellKey=(x,z)=>Math.floor(x/32)*10000+Math.floor(z/32)
function gradeAt(x,z,h){
 const list=beds.get(cellKey(x,z))
 if(!list)return h
 let best=15,y=h
 for(const [a,b,c,dx,dz,rise] of list){
  const t=clamp(((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz),0,1)
  const d=dist(x-a-t*dx,z-c-t*dz)
  if(d<best){best=d;y=b+t*rise-.32}
 }
 return h+(y-h)*clamp((15-best)/9,0,1)
}
function platformAt(x,z){
 for(const h of halts){
  const a=x-h.x,b=z-h.z
  if(Math.abs(a*h.fx+b*h.fz)<56&&Math.abs(b*h.fx-a*h.fz)<2.48)return h
 }
}
function regionalScene({legs,build,forest}){
 runs=[timetable([[legs[0],-1]]),timetable([[legs[1],1],[legs[2],-1]])]
 trees.push(...forest)
 const bins=new Map()
 for(const [h,foot] of build){
  const [x,z]=foot[0],k=Math.floor(x/350)*500+Math.floor(z/350)
  if(!bins.has(k))bins.set(k,{pos:[],ind:[],attr:[]})
  const {pos,ind,attr}=bins.get(k),y=height(x,z),start=pos.length/3,n=foot.length
  const tint=rand(),style=Math.floor(rand()*4)
  for(let [x,z] of foot){pos.push(x,y+h,z);attr.push(y,3.18,tint,-1)}
  for(const f of T.ShapeUtils.triangulateShape(foot.map(p=>new T.Vector2(...p)),[]))ind.push(...f.map(i=>i+start))
  for(let i=0;i<n;i++){
   const [x,z]=foot[i],a=pos.length/3,b=i===n-1?start+n:a+2
   pos.push(x,y+h,z,x,Math.min(height(x,z)-2,y-2),z)
   attr.push(y,3.18,tint,style,y,3.18,tint,style)
   ind.push(a,b,a+1,a+1,b,b+1)
  }
 }
 for(const {pos,ind,attr} of bins.values())blocks.push(add(geom({position:[pos,3],detail:[attr,4]},ind),blocks[0].material))
 for(const leg of legs){
  // Continue the rails under the full length of the train at the terminus.
  const p=leg.p.slice(),s=leg.s.slice(),end=s.at(-1)
  for(let i=1;i<=13;i++){s.push(end+i*8);p.push(sampleLine(leg,end+i*8))}
  layTracks({p,s})
 }
}
function layTracks(leg){
 const mat=shader(`varying vec3 rail;
 void main(){
  float x=abs(rail.y),d=distance(cameraPosition,p);
  float grit=texture2D(tex,p.xz*.29).g-.5;
  vec3 c=vec3(.34,.319,.295)+grit*.18;
  if(x<1.27&&fract(rail.x*1.54)<.38)c=vec3(.23,.19,.17)+grit*.08;
  if(rail.z>0.5)c=vec3(.68,.69,.68);
  if(rail.z>2.5)c=vec3(.195,.221,.225);
  else if(rail.z>1.5){
   c=vec3(.092,.103,.112)+grit*.048;
   float k=abs(fract(rail.x/34.)-.5);
   c+=vec3(.3,.235,.16)*exp(-k*15.)*exp(-abs(x-3.)*2.);
   if(k<.016&&x>3.21&&x<3.33)c=vec3(1.,.87,.6);
  }else c*=.68+.32*shading(p,.0001);
  gl_FragColor=vec4(atmosphere(c,d),1.);
 }`,`attribute vec3 coord;varying vec3 p,rail;
 void main(){p=position;rail=coord;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`)
 const {p,s}=leg
 let pos=[],ind=[],attr=[]
 for(let i=1;i<p.length;i++){
  const [x,y,z,t]=p[i-1],[a,b,c]=p[i]
  const segment=[x,y,z,a-x,c-z,b-y]
  if(!t||!p[i][3]||!p[i-2]?.[3]){
   for(let u=x-32;u<=x+32;u+=32)for(let v=z-32;v<=z+32;v+=32){
    const k=cellKey(u,v)
    if(!beds.has(k))beds.set(k,[])
    beds.get(k).push(segment)
   }
  }
  const section=(j,d,h,type)=>{
   const f=p[Math.max(j-1,0)],l=p[Math.min(j+1,p.length-1)]
   const angle=Math.atan2(l[2]-f[2],l[0]-f[0])
   pos.push(p[j][0]-d*Math.sin(angle),p[j][1]+h,p[j][2]+d*Math.cos(angle))
   attr.push(s[j],d,type)
  }
  const strip=(d,h,e,k,type)=>{
   const j=pos.length/3
   for(let a of [i-1,i]){section(a,d,h,type);section(a,e,k,type)}
   ind.push(j,j+1,j+2,j+1,j+2,j+3)
  }
  strip(-2.32,-.115,2.32,-.115,0)
  if(!t&&dist(x-456,z-413)>180){
   strip(-.02,6.02,.02,6.055,3)
   strip(-.02,6.055,.02,6.02,3)
   if(i%6===0){
    const cross=(d,h,e,k)=>{
     const j=pos.length/3
     for(let m of [[d,h],[e,h],[d,k],[e,k]])section(i,...m,3)
     ind.push(j,j+1,j+2,j+1,j+2,j+3)
    }
    cross(-3.48,-.88,-3.28,7.1)
    cross(-3.36,6.39,.27,6.51)
    cross(-.05,6.01,.05,6.46)
   }
  }
  for(const q of [-1,1]){
   strip(q*2.32,-.115,q*3,-1,0)
   strip(q*.67,0,q*.77,0,1);strip(q*.69,0,q*.69,-.114,1)
   if(t){
    strip(q*2.33,-.115,q*3.44,-.115,2)
    strip(q*3.44,-.115,q*3.44,3.24,2)
    for(let j=0;j<7;j++){
     const u=j*pi/14,v=(j+1)*pi/14
     strip(q*3.44*Math.cos(u),3.24+3.48*Math.sin(u),q*3.44*Math.cos(v),3.24+3.48*Math.sin(v),2)
    }
   }
  }
  if(i%65===0||i===p.length-1){
   treeBlocks.push(add(geom({position:[pos,3],coord:[attr,3]},ind),mat))
   pos=[];ind=[];attr=[]
  }
 }
}
function makePlatforms(){
 for(const [n,run] of runs.entries())for(const [index,stop] of run.stops.entries()){
  if(!index)continue
  const {s,sign,leg,name}=stop
  const [cx,y,cz]=sampleLine(leg,s),[ax,,az]=sampleLine(leg,s+sign*12)
  const theta=Math.atan2(cz-az,ax-cx),side=n?-1:1
  const fx=Math.cos(theta),fz=-Math.sin(theta),x=cx-4.36*side*fz,z=cz+4.36*side*fx
  const halt={n,index,name,x,y:y+.49,z,fx,fz,angle:pi/2-theta-.46*side}
  halts.push(halt)
  const place=[name==='Le Locle'?'Gare du Locle':'Gare '+(name.startsWith('Les ')?'des '+name.slice(4):name.startsWith('Le ')?'du '+name.slice(3):'de '+name),x-12*fx,z-12*fz,'Train']
  place.halt=halt;railPlaces.push(place)
  const root=new T.Group();scene.add(root)
  root.position.set(x,y,z);root.rotation.y=theta
  const {box,finish}=batch(root)
  box(0,-.53,0,112,2,5,0x948f87)
  box(0,.483,-side*2.04,112,.026,.159,0xf8ecbf)
  box(0,.49,-side*2.42,112,.038,.147,0xe7e6e0)
  box(0,4.27,.57*side,43,.28,5.1,0x57616b)
  for(let j=-48;j<=48;j+=12){
   box(j,2.41,1.58*side,.142,3.92,.142,0x536371)
   box(j,4.32,1.58*side,2.42,.13,.36,0xedefe5)
   if(j%24===0){
    box(j,3.16,1.58*side,6.25,.74,.16,0x122b48)
    panel(root,name,j,3.16,1.48*side,6.17,.71,side===1?pi:0)
    for(let k of [-1,1])box(j+k*1.11,.73,side*1.14,.14,.47,.66,0x44474d)
    for(let k=0;k<4;k++)box(j,1,side*(.87+k*.169),3,.09,.145,0xad7955)
   }
  }
  finish()
 }
}
function regionalCars(train,dt){
 const {cars,run}=train,state=train.state=train.driver?advanceDriver(train.driver,dt):advanceRun(run,dt)
 const {leg,s,sign,door}=state
 if(train.headsign!==state.destination){
  train.headsign=state.destination
  for(const car of cars)for(const sign of car.signs){
   sign.out.visible=run.dir===1
   sign.back.visible=run.dir===-1
  }
 }
 for(let j=0;j<cars.length;j++){
  const car=cars[j],m=s+sign*(j-(cars.length-1)/2)*carLength
  const [x,y,z]=sampleLine(leg,m),[a,b,c]=sampleLine(leg,m-8*sign),[d,e,f]=sampleLine(leg,m+8*sign)
  car.root.position.set(x,y,z)
  car.root.rotation.set(0,Math.atan2(c-f,d-a),Math.atan2(e-b,16),'YXZ')
  car.left.position.x=-.91*door;car.right.position.x=.91*door
 }
}
