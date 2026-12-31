import * as T from 'three'
import {climb,pace,hopping,wallCrawl,pythonRoute,snakeLength,snakeSteps} from './terrariumMotion.js'

const tau=2*Math.PI
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))

// Project soft shadows onto the substrate. The snake uses a chain of stamps
// drawn in one call. None of the shadows are painted into the moss texture.
function shadows(parent,count){
 const c=document.createElement('canvas');c.width=c.height=64
 const ink=c.getContext('2d'),fade=ink.createRadialGradient(32,32,0,32,32,32)
 fade.addColorStop(0,'#101306b0');fade.addColorStop(.55,'#10130663');fade.addColorStop(1,'#10130600')
 ink.fillStyle=fade;ink.fillRect(0,0,64,64)
 const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity:count>1?.42:1})
 const group=new T.InstancedMesh(new T.PlaneGeometry(),material,count)
 const stamp=new T.Object3D()
 group.frustumCulled=false
 parent.add(group)
 return (j,x,y,z,w,d,angle,vertical=false)=>{
  stamp.position.set(x,y,z)
  stamp.rotation.set(vertical?0:-Math.PI/2,vertical?0:angle,vertical?angle:0,'YXZ')
  stamp.scale.set(w,d,1);stamp.updateMatrix()
  group.setMatrixAt(j,stamp.matrix);group.instanceMatrix.needsUpdate=true
 }
}

function bendPython(a,focus,rng,surface){
 const route=pythonRoute(),advance=pace(rng,.194,8.9,1.15)
 const draw=shadows(a.parent,Math.floor(snakeSteps/2)+1)
 const g=a.geometry,pos=g.attributes.position,norm=g.attributes.normal
 const rest=pos.array.slice(),normal=norm.array.slice()
 pos.setUsage(T.DynamicDrawUsage);norm.setUsage(T.DynamicDrawUsage)
 // Rest Z is normalized arc length. Interpolate a lateral frame for every
 // cross section, preserving the original head, scale UVs, eyes and tongue.
 const axes=Array.from({length:snakeSteps+1},()=>new T.Vector3())
 const right=new T.Vector3(),p=new T.Vector3()
 a.frustumCulled=false
 a.position.y=surface-.001
 return (dt,time)=>{
  const {distance}=advance(dt)
  const points=route.pose(1.45+distance)
  for(let i=0;i<=snakeSteps;i++){
   const tangent=axes[i].subVectors(points[Math.min(i+2,snakeSteps)],points[Math.max(0,i-2)])
   tangent.set(tangent.z,0,-tangent.x).normalize()
   if(i%2===0){
    const q=points[i],r=(.027+.13*Math.min(i/38,1))*(1-.35*q.y)
    draw(i/2,q.x,surface+.001,q.z,r,r,0)
   }
  }
  for(let i=0;i<pos.count;i++){
   const j=3*i,t=rest[j+2]*snakeSteps,k=clamp(Math.floor(t),0,snakeSteps-1),u=t-k
   right.copy(axes[k]).lerp(axes[k+1],u)
   p.copy(points[k]).lerp(points[k+1],u)
   const x=rest[j]*snakeLength,y=rest[j+1]*snakeLength
   if(t>snakeSteps-2.7)p.y+=.004*Math.sin(24*time)*clamp((t-snakeSteps+2.7)/3,0,1)
   pos.setXYZ(i,p.x+x*right.x,p.y+y,p.z+x*right.z)
   const nx=normal[j],nz=normal[j+2]
   norm.setXYZ(i,nx*right.x-nz*right.z,normal[j+1],nz*right.x+nx*right.z)
  }
  pos.needsUpdate=norm.needsUpdate=true
  focus.copy(points[0]).lerp(points[snakeSteps],.5).multiplyScalar(.29)
  for(let i=0;i<=snakeSteps;i+=2)focus.addScaledVector(points[i],.71/(snakeSteps/2+1))
  focus.y+=surface+.043
 }
}

const motionGLSL=[
 `float fore=step(position.x,0.);
  float side=step(0.,position.z);
  float leg=(1.-smoothstep(.013,.093,position.y))*
    (1.-smoothstep(.068,.128,abs(position.x)))*smoothstep(.016,.049,abs(position.z));
  float stride=phase+3.141593*(fore+side);
  transformed.x+=leg*.023*sin(stride);
  transformed.y+=leg*.019*max(0.,-cos(stride));
  float head=1.-smoothstep(-.17,-.052,position.x);
  transformed.y+=head*(.008*sin(clock*1.78)+.004*sin(phase*2.));
  float tail=max(smoothstep(.08,.157,position.x),1.-smoothstep(-.03,-.008,position.y));
  tail*=1.-smoothstep(.008,.135,position.y);
  transformed.z+=head*.016*sin(clock*1.22)+tail*(.113+.009*sin(clock*1.6));
  transformed.z+=normal.z*.0014*sin(clock*2.1);`,
 '',
 `float hind=smoothstep(.025,.19,-position.z)*smoothstep(.1,.24,abs(position.x));
  transformed.z-=hind*phase*.213;
  transformed.y=position.y*(1.-.23*press)+phase*hind*.08;
  transformed+=normal*.0038*sin(4.3*clock)*smoothstep(.03,.19,position.y);`,
 `float limb=smoothstep(.013,.033,abs(position.x))*(1.-smoothstep(.01,.043,position.z))*
    smoothstep(-.2,-.11,position.y)*(1.-smoothstep(.09,.151,position.y));
  float stride=phase+3.141593*(step(0.,position.x)+step(0.,position.y));
  transformed.x-=limb*.012*sign(position.x);
  transformed.y-=limb*.011*sin(stride);
  transformed.z-=limb*.014;
  transformed.x+=.067*smoothstep(.10,.34,-position.y)*sin(phase*.57+position.y*12.)+
     .006*sin(phase+position.y*14.);
  transformed.z+=.0017*sin(clock*3.55)*smoothstep(.01,.04,position.z);`
]

export function animateSpecimen(i,a,branch,surface,rng){
 const focus=new T.Vector3()
 const phase={value:0},clock={value:0},press={value:0}
 a.material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{phase,clock,press})
  shader.vertexShader='uniform float phase,clock,press;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n'+motionGLSL[i])
  if(i===1){
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
    'vec2 uvSkin=vMapUv.x<=0.?vec2(vMapUv.x+1.,vMapUv.y):vMapUv.x>2.?vec2(1.5,.5):vec2(0.,1.)+fract(vMapUv*8.); diffuseColor *= texture2D(map,uvSkin*.5);')
  }
 }
 a.material.customProgramCacheKey=()=> 'terrarium'+i
 let step
 if(i===0){
  const advance=climb(branch,rng),frame=new T.Matrix4()
  step=dt=>{
   const {distance,pivot,x,y,z}=advance(dt)
   phase.value=distance*tau/.143
   a.position.copy(pivot).addScaledVector(y,.046+.002*Math.sin(phase.value*2))
   a.quaternion.setFromRotationMatrix(frame.makeBasis(x,y,z))
   focus.copy(a.position).addScaledVector(y,.061)
  }
 }else if(i===1)step=bendPython(a,focus,rng,surface)
 else if(i===2){
  const hop=hopping(rng),draw=shadows(a.parent,1)
  a.scale.setScalar(.235)
  step=dt=>{
   const {point,heading,air,squash,u}=hop(dt)
   a.position.copy(point);a.position.y+=surface-.003
   a.rotation.set(air*(u-.5)*1.03,heading,0,'YXZ')
   phase.value=air;press.value=squash
   const w=.29-.35*point.y
   draw(0,point.x,surface+.001,point.z,w,w*.88,heading)
   focus.set(point.x,surface+.055+point.y*.58,point.z)
  }
 }else{
  const traverse=wallCrawl(rng),draw=shadows(a.parent,1),feet=geckoFeet(a)
  step=dt=>{
   const {point,angle,run}=traverse(dt)
   phase.value=run*tau/.153;feet(phase.value)
   a.position.set(point.x,1.707+point.y,-.086)
   a.rotation.z=angle
   draw(0,point.x,a.position.y,-.089,.139,.57,angle,true)
   focus.copy(a.position);focus.x+=Math.sin(angle)*.039;focus.y-=Math.cos(angle)*.039;focus.z+=.031
  }
 }
 return {focus,update(dt,time){clock.value=time;step(dt,time)}}
}


// The scan captures the legs folded against the trunk. Extend the grip from
// the folded elbows to splayed toes, alternating opposite pairs during travel.
function geckoFeet(a){
 const limbs=new T.InstancedMesh(new T.SphereGeometry(1,14,9),new T.MeshStandardMaterial({roughness:.71}),52)
 a.add(limbs);limbs.frustumCulled=false
 const m=new T.Object3D(),up=new T.Vector3(0,1,0),delta=new T.Vector3()
 let j=0
 function segment(p,q,r,tint){
  delta.subVectors(q,p)
  m.position.lerpVectors(p,q,.5)
  m.scale.set(r,.5*delta.length()+.51*r,r*.81)
  m.quaternion.setFromUnitVectors(up,delta.normalize())
  m.updateMatrix()
  limbs.setMatrixAt(j,m.matrix)
  if(!limbs.instanceMatrix.version)limbs.setColorAt(j,tint)
  j++
 }
 const jade=new T.Color(0x71a633),lime=new T.Color(0x8fb445),honey=new T.Color(0xbfbd75)
 const hip=new T.Vector3(),elbow=new T.Vector3(),palm=new T.Vector3(),toe=new T.Vector3(),tip=new T.Vector3()
 return phase=>{
  j=0
  for(let fore of [-1,1])for(let side of [-1,1]){
   const u=phase+(side===fore?Math.PI:0)
   const dy=-.025*Math.sin(u),lift=.011*Math.max(0,-Math.cos(u))
   const cx=fore===1?0:.009,y=fore===1?.092:-.078
   hip.set(cx+.018*side,y,.021)
   elbow.set(cx+.054*side,y-.027*fore+dy*.46,.019+lift)
   palm.set(cx+.068*side,y+.017*fore+dy,.004+lift)
   segment(hip,elbow,.0126,jade)
   segment(elbow,palm,.0084,lime)
   segment(palm,palm,.009,lime)
   for(let k=-2;k<=2;k++){
    const ang=.58*k+.25*fore,dx=side*Math.cos(ang),sy=Math.sin(ang)
    toe.set(palm.x+dx*.018,palm.y+sy*.018,.002+lift)
    tip.set(toe.x+.005*dx,toe.y+.005*sy,.002+lift)
    segment(palm,toe,.0022,lime)
    segment(toe,tip,.0035,honey)
   }
  }
  limbs.instanceMatrix.needsUpdate=true
 }
}
