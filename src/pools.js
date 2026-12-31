const otterPools=[
 {id:'61',x:251,z:-368,w:3.64,r:2.12},
 {id:'60',x:267,z:-359,w:4,r:1.92},
 {id:'78',x:268.62,z:-374.64,w:2.67,r:1.58}
]
function nearPool(x,z,extra=.3){
 return otterPools.some(p=>dist((x-p.x)/(p.w+extra),(z-p.z)/(p.r+extra))<1)
}
function buildPools(){
 const bank=shapeBatch()
 for(const pool of otterPools){
  const {x,z,w,r,id}=pool
  const y=pool.y=height(x,z)+.51
  const wave=pool.wave={clock:{value:0},one:{value:new T.Vector4()},two:{value:new T.Vector4(1e4,1e4,1,1)}}
  const waterMat=shader(`
   uniform float clock;
   uniform vec4 one,two;
   float wake(vec4 a){
    vec2 dp=p.xz-a.xy;
    float back=-dot(dp,a.zw),lateral=abs(dot(dp,vec2(-a.w,a.z)));
    float ring=length(dp);
    return .19*sin(ring*31.-clock*6.)*exp(-3.*ring)+
       smoothstep(.0,.36,back)*exp(-back*1.6)*exp(-abs(lateral-.38*back-.105)*11.)*(.58+.4*sin(back*38.-clock*9.));
   }
   void main(){
    vec2 uv=p.xz*.187;
    float t=clock*.024;
    vec2 duv=vec2(texture2D(tex,uv+vec2(t,.5*t)).r,texture2D(tex,uv*.74-vec2(.6*t,t)).g)-.5;
    float a=wake(one)+wake(two);
    float chop=sin(p.x*19.+duv.y*3.+clock*2.)*.47+cos(p.z*26.+p.x*5.+clock*1.7)*.53;
    vec3 n=normalize(vec3(duv.x*.37+.05*chop,1.,duv.y*.27+.09*chop+a*.41));
    vec3 v=normalize(cameraPosition-p),q=reflect(-v,n);
    float sky=smoothstep(.03,.65,q.y+duv.y*.63);
    vec3 col=mix(vec3(.058,.294,.296),vec3(.42,.715,.77),sky);
    col+=.65*max(0.,a)+.47*pow(max(dot(q,sun),.0),68.)+.035*chop;
    gl_FragColor=vec4(atmosphere(col,distance(cameraPosition,p)),.48+.18*sky+.13*a);
   }`,stdV,{uniforms:{...U,...wave},transparent:true,depthWrite:false})
  const circle=new T.CircleGeometry(1,84).rotateX(-pi/2).scale(w,1,r).translate(x,y,z)
  const disk=new T.Mesh(circle,waterMat);disk.renderOrder=3;zroot.add(disk)
  const base=new T.Mesh(new T.CylinderGeometry(1,1,.67,74).scale(w,.98,r).translate(x,y-.65,z),new T.MeshBasicMaterial({color:0x225653}))
  zroot.add(base)
  for(let i=0;i<64;i++){
   const a=i*pi/32,px=x+w*Math.cos(a),pz=z+r*Math.sin(a),v=.5+.5*Math.cos(i*126.54)
   bank.egg(px,y-.37,pz,.32,.42+v*.13,.29,[0x768675,0x6c6858,0x928573,0x777569][i%4])
   if(i%6===1)for(let k=-2;k<=2;k++)
    bank.rod(px,y,pz,px+k*.058,y+.23+v*.22,pz+.09*Math.sin(k),.016,0x58803e)
  }
  pool.animals=zMotion.filter(a=>a.id===id&&a.type.includes('otter'))
  pool.animals.forEach((a,j)=>{
   a.pool=pool;a.slot=j;a.shadow.visible=false
   swimOtter(a,0,0)
  })
 }
 const rim=bank.mesh(zroot);rim.material=zMat.clone();rim.material.uniforms.closeCut.value=0;rim.material.uniforms.shad=U.shad;rim.material.uniforms.smat=U.smat
}
function swimOtter(a,t,dt,checkOnly=false){
 const {pool:p,slot:j}=a
 const angle=t*(p.id==='78'?.53:.412)+j*pi+.4
 const rx=.59*p.w,rz=.565*p.r
 const x=p.x+rx*Math.cos(angle),z=p.z+rz*Math.sin(angle)-(p.id==='61'?.32:0)
 const dx=-rx*Math.sin(angle),dz=rz*Math.cos(angle)
 a.speed=dist(dx,dz)*(p.id==='78'?.53:.412)
 a.angle=Math.atan2(-dz,dx);a.x=x;a.z=z;a.travel+=dt*a.speed
 a.wait=0;if(checkOnly)return
 poseAnimal(a,t,dt)
 const beat=t*5.5+a.phase,dive=Math.max(0,Math.sin(t*.58+a.phase))**8
 a.group.position.y=p.y-a.scale*(.303+.308*dive+.017*Math.sin(beat))
 a.group.rotation.set(.085*Math.sin(t*2),a.angle,.052+.045*Math.cos(beat)-.17*dive*Math.cos(t*.58+a.phase)*3,'YXZ')
 a.un.motion.value.set(Math.sin(beat),0,0,2)
 a.un.pose.value.set(.13*Math.sin(beat*.4),.056-.19*dive,.115*Math.sin(beat-.9),0)
 for(let k=0;k<4;k++){
  a.un.stepX.value.setComponent(k,-.14+.092*Math.sin(beat+k*pi))
  a.un.stepY.value.setComponent(k,.08+.045*Math.cos(beat+k*pi))
 }
 p.wave.clock.value=t
 p.wave[j?'two':'one'].value.set(x,z,dx/dist(dx,dz),dz/dist(dx,dz))
}
