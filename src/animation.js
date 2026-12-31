import {speciesModel, dimensions, bird, flying, large, water,coatGeometry} from './wildlife.js'
import {habitatArea, seedAgent, roam, inside} from './roam.js'

const zooBuildings=[],zooRocks=[],zooModels=new Map(),zooAreas=new Map()
let follow=false,orbit=0,focusDistance=0,lastSim=0
function recordBuilding(v){
 const sorted=[]
 for(let i=0;i<v.length;i+=3)sorted.push([v[i],v[i+2]])
 sorted.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 function half(points){
  const h=[]
  for(let p of points){
   while(h.length>=2){
    let a=h.at(-2),b=h.at(-1)
    if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break
    h.pop()
   }
   h.push(p)
  }
  h.pop();return h
 }
 const hull=half(sorted).concat(half(sorted.reverse()))
 if(hull.length>2)zooBuildings.push([...hull,hull[0]])
}
const skinV=`
 attribute float joint,pattern;
 attribute vec3 tint;
 varying vec3 p,N,C,local;
 varying float mask;
 uniform vec3 rig;
 uniform vec4 stepX,stepY;
 uniform vec4 pose;
 uniform vec4 motion;
 mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  vec3 v=position,n=normal;
  float w=rig.x;
  v.y+=pose.w;
  if(joint>0.5 && joint<4.5){
   int k=int(joint-.5);
   float blend=1.-smoothstep(.055,1.,position.y/w);
   v.x+=stepX[k]*blend+sin(blend*3.14159)*max(0.,stepY[k])*(k>=2? .64:-.38);
   v.y+=(stepY[k]-pose.w)*blend;
  }else if(joint==5.){
   vec3 pivot=vec3(rig.yz,0.);
   v-=pivot;
   v.xy=spin(pose.y)*v.xy;n.xy=spin(pose.y)*n.xy;
   v.xz=spin(pose.x)*v.xz;n.xz=spin(pose.x)*n.xz;
   v+=pivot;
  }else if(joint==6.){
   float f=smoothstep(.42,.96,-position.x);
   v.z+=pose.z*f;v.y+=.1*f*motion.x;
  }else if(joint>=7.){
   float s=joint==7.?1.:-1.;
   v.yz-=vec2(w,.12*s);
   v.yz=spin(s*motion.y)*v.yz;
   v.yz+=vec2(w,.12*s+motion.z*s);
   n.yz=spin(s*motion.y)*n.yz;
  }
  v.z+=motion.w*sin(v.x*5.+motion.x)*.04;
  p=(modelMatrix*vec4(v,1.)).xyz;N=mat3(modelMatrix)*n;local=position;C=tint;mask=pattern;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`
const skinF=`
 varying vec3 N,C,local;varying float mask;
 uniform float warm;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,315.7)))*43758.54);}
 float spots(vec2 q,float size){
  vec2 id=floor(q);
  vec2 center=vec2(hash(id),hash(id.yx+75.))*.58+.21;
  return (1.-smoothstep(size*.54,size,distance(center,fract(q))))*step(.32,hash(id+13.));
 }
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-p);
  float d=distance(cameraPosition,p);
  vec2 uv=vec2(local.x+local.z*.54,local.y+local.z*.19);
  vec3 noise=texture2D(tex,uv*vec2(.54,.22)).rgb;
  float clumps=texture2D(tex,uv*.121).r;
  vec3 pigment=C;
  float key=max(0.,dot(n,sun));
  float light=shading(p,.00014);
  float rim=pow(max(0.,1.-abs(dot(v,n))),3.);
  if(mask>1.5&&mask<3.5){
   float s=spots((local.xy+.12*abs(local.z)+noise.xy*.005)*vec2(18.,21.),.29);
   pigment=mix(pigment,vec3(.205,.145,.111),s*.91);
   pigment=mix(pigment,vec3(.9,.807,.674),smoothstep(.03,.18,-n.y)*.3);
  }else if(mask==4.){
   pigment=mix(pigment,vec3(.97,.91,.77),spots(local.xy*vec2(12.,16.),.294)*.95);
  }else if(mask==5.){
   pigment+=vec3(.38,.265,.143)*smoothstep(.7,.95,sin(local.y*64.+sin(local.x*9.)));
  }else if(mask==6.){
   pigment*=.85+.31*texture2D(tex,uv*.045).b;
  }else if(mask==7.){
   float scallop=cos(local.y*135.+cos(local.z*98.)*1.55);
   pigment*=.96+.04*scallop+.085*clumps;
  }
  pigment*=vec3(warm,.98,1.96-warm);
  vec3 col=pigment*(vec3(.67,.712,.775)+vec3(.505,.464,.385)*key+.137*n.y);
  col*=.905+.116*noise.g+.061*clumps+.048*noise.b;
  col*=mix(vec3(.68,.756,.83),vec3(1.),light);
  col+=vec3(.126,.108,.079)*rim*(.44+.66*key);
  if(mask==8.)col=max(col,C*.82)+pow(max(dot(n,normalize(sun+v)),0.),24.)*.83;
  gl_FragColor=vec4(atmosphere(col,d),1.);
 }`
function animal(type,x,z,angle,relative=1,young=false,pen){
 const key=type+young
 if(!zooModels.has(key))zooModels.set(key,speciesModel(type,young))
 const {geometry,rig,skin}=zooModels.get(key)
 const scale=dimensions(type,relative),fly=flying(type)
 const id=String(pen??Object.keys(pens).find(k=>inside(x,z,pens[k]))??stops.find(s=>s[2]===type)?.[0])
 if(!zooAreas.has(id))zooAreas.set(id,habitatArea(pens[id],zooBuildings,zooRocks))
 const radius=scale*(large(type)?1.42:fly?.565:bird(type)?.72:type.includes('otter')||type==='dog'||type==='raccoon'?1.09:.765)
 const pace=scale*(large(type)?.85:fly?1.72:type==='swan'?.44:type==='rabbit'?1.08:.74)
 const a={type,scale,id,radius,pace,run:pace*(fly?1.74:6.2),area:zooAreas.get(id),x,z,angle,fly,phase:rand()*6,wait:rand()*.75,rig}
 seedAgent(a,zMotion)
 let un={...U,rig:{value:new V(...rig)},warm:{value:.948+rand()*.071}}
 for(let k of ['stepX','stepY','pose','motion'])un[k]={value:new T.Vector4()}
 if(skin)un.pelage={value:skin}
 const mat=shader(skin?detailF:skinF,skin?detailV:skinV,{uniforms:un})
 const group=new T.Mesh(geometry,mat)
 group.scale.setScalar(scale);zroot.add(group)
 let shadow=new T.Mesh(new T.PlaneGeometry(1,1,6,4),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;void main(){gl_FragColor=vec4(.058,.04,.025,.56*(1.-smoothstep(0.,.5,length(st-.5))));}'
 }))
 zroot.add(shadow)
 Object.assign(a,{group,un,shadow,walk:0,speed:0})
 zMotion.push(a)
 if(fly){
  const b=shapeBatch()
  a.perches=[[a.x,a.z]]
  for(let j=0;j<130&&a.perches.length<4;j++){
   const x=a.area.x0+(a.area.x1-a.area.x0)*rand(),z=a.area.z0+(a.area.z1-a.area.z0)*rand()
   if(a.perches.every(([u,v])=>Math.hypot(u-x,v-z)>1.17&&a.area.valid(u,v,x,z,radius)))a.perches.push([x,z])
  }
  for(const [x,z] of a.perches){
   const py=height(x,z)
   b.rod(x,py-.45,z,x,py+1.32,z,.055,0x5a3924)
   b.rod(x-.43,py+1.32,z,x+.43,py+1.32,z,.037,0x653d26)
  }
  b.mesh(zroot)
 }
 poseAnimal(a,0,0)
}
function poseAnimal(a,time,dt){
 const {x,z,angle,scale:s,group,type,un,fly,shadow}=a
 const t=time+a.phase,swim=water(type)&&(type==='swan'||type==='mallard'||[[251,-368,3.6,2],[267,-359,4,1.85],[268,-374.5,2.4,1.32]].some(([u,v,w,h])=>dist((x-u)/w,(z-v)/h)<.95))
 const h=height(x,z),v=clamp(a.speed/a.pace,0,1)
 a.walk+=(v-a.walk)*Math.min(dt*12,1)
 const w=a.walk,big=large(type),stride=(big?1.18:bird(type)?.39:type.includes('otter')?.51:.745)*s
 const phase=a.travel/stride,beat=phase*pi*2
 const sn=Math.sin(angle),cs=Math.cos(angle)
 group.position.set(x,h+(fly?1.35+w*(.18+.14*Math.sin(t*7)):swim?-.123*s:0),z)
 group.rotation.y=angle
 let bob=w*(type==='rabbit'?.137*Math.max(0,Math.sin(beat)):Math.sin(beat*2)*.019)
 for(let i=0;i<4;i++){
  let cycle=(phase+(type==='rabbit'?(i>=2?.22:0):[0,.5,.75,.25][i]))%1
  let swing=cycle>.59?(cycle-.59)/.41:0
  let dx=(swing?-.5*Math.cos(pi*swing):.5-cycle/.59)*.59*stride/s*w
  let offset=(big?.496:bird(type)?0:.286)*(i<2?1:-1)
  let u=(offset+dx)*s,l=(i%2?1:-1)*s*(big?.148:.091)
  let ground=fly||swim?0:height(x+cs*u+sn*l,z-sn*u+cs*l)-h
  let lift=ground/s+Math.sin(pi*swing)*w*(big?.135:.076)
  un.stepX.value.setComponent(i,swim?-.12:dx)
  un.stepY.value.setComponent(i,swim?.09:lift)
 }
 un.pose.value.set(.157*Math.sin(t*1.4)+.06*Math.cos(t*2.4),.059*Math.sin(t*2.22)+bob*.46-(a.wait>.76&&!fly&&big?.275:0),Math.sin(t*2.55)*.114,.006*Math.sin(3*t)+bob)
 un.motion.value.set(Math.sin(beat),fly?w*Math.sin(t*21)*1.04:0,fly?w*.154:0,swim?1:0)
 // Project the soft contact patch on the same triangles as the terrain.
 let pos=shadow.geometry.attributes.position,uv=shadow.geometry.attributes.uv
 for(let i=0;i<pos.count;i++){
  let u=(uv.getX(i)-.5)*s*(big?2.75:1.63),l=(uv.getY(i)-.5)*s*(big?1.35:.827)
  let px=x+u*cs+l*sn,pz=z-u*sn+l*cs
  pos.setXYZ(i,px,height(px,pz)+.012,pz)
 }
 pos.needsUpdate=true;shadow.frustumCulled=false
}
function followAnimal(initial=false){
 const a=zMotion[zooIndex],p=a.group.position
 let goal=a.pool?1.08:a.angle-(a.fly?.26:a.type==='lynx'?-.814:a.type==='grouse'?-1.53:.964)
 if(initial)orbit=goal
 else orbit+=.049*Math.atan2(Math.sin(goal-orbit),Math.cos(goal-orbit))
 let dx=Math.cos(orbit),dz=-Math.sin(orbit)
 let radius=focusDistance
 X=p.x+dx*radius;Z=p.z+dz*radius
 const y=a.pool?a.pool.y-.035:p.y+Math.max(a.rig[0],a.rig[2]*(a.type==='boar'?.69:.81))*a.scale
 eye=Math.max(height(X,Z)+.58,y+(a.pool?.41:.255)*radius)
 altitude=eye-height(X,Z)
 yaw=Math.atan2(p.x-X,Z-p.z);pitch=Math.atan2(y-eye,radius)-camera.fov*pi/180*.058
}
function animateZoo(t){
 U.closeCut.value=zooActive&&follow?focusDistance*.925:0
 if(!zroot)return
 let near=dist(X-206,Z+370)<310&&altitude<180
 zroot.visible=near||dist(X-206,Z+370)<900
 if(!near||t-lastSim<24)return
 let dt=Math.min(.088,(t-lastSim)*.001);lastSim=t
 for(let a of zMotion){
  if(zooActive&&zClose&&a===zMotion[zooIndex]&&!a.un.pelage&&!bird(a.type)&&!a.fur){
   a.fur=new T.Mesh(coatGeometry(a.group.geometry,['sheep','alpaca','dog','raccoon'].includes(a.type)),a.group.material)
   a.group.add(a.fur)
  }
  if(a.fur&&(!zooActive||!zClose||a!==zMotion[zooIndex])){
   a.group.remove(a.fur);a.fur.geometry.dispose();a.fur=null
  }
  if(a.pool){swimOtter(a,t*.001,dt);continue}
  roam(a,dt,zMotion,rand)
  poseAnimal(a,t*.001,dt)
 }
 if(zooActive&&follow)followAnimal()
 dirty=true
}
