// Design details modelled from photographs. All positions use the same
// local LV95 origin as the Swiss terrain, with +Z pointing south.
let jetTime=0,spray,waterClock
function downtown(){
 const positions=[],indices=[],normals=[],colors=[]
 function part(g,x,y,z,c,rot=0,rx=0,rz=0){
  const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,rot,rz,'YXZ'))
  g.applyMatrix4(mat);g.translate(x,y,z)
  const start=positions.length/3
  for(let i=0;i<g.attributes.position.count;i++){
   for(let [key,arr] of [['position',positions],['normal',normals]]){
    let a=g.attributes[key];arr.push(a.getX(i),a.getY(i),a.getZ(i))
   }
   colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255)
  }
  if(g.index)for(let i of g.index.array)indices.push(start+i)
  else for(let i=0;i<g.attributes.position.count;i++)indices.push(start+i)
  g.dispose()
 }
 const box=(x,y,z,w,h,d,col,rot)=>part(new T.BoxGeometry(w,h,d),x,y,z,col,rot)
 const cyl=(x,y,z,r,t,h,c,n=32)=>part(new T.CylinderGeometry(t,r,h,n),x,y,z,c)
 const ring=(x,y,z,r,w,c)=>part(new T.TorusGeometry(r,w,7,64),x,y,z,c,0,pi/2)
 function sign(c,x,y,z,w,h,rot){
  const m=new T.MeshBasicMaterial({map:texture(c),transparent:true,side:T.DoubleSide})
  m.map.colorSpace=T.SRGBColorSpace
  const o=add(new T.PlaneGeometry(w,h),m)
  o.position.set(x,y,z);o.rotation.y=rot
 }
 const pale=0xd8d5cd,steel=0x778184,iron=0x344349,brass=0xc59a57
 // Tour Espacité, terrace railings and horizontal ledges around the glazed drum.
 const tx=705.66,tz=-1.29
 for(let j=0;j<15;j++){
  let y=-7.8+j*3.53
  cyl(tx,y,tz,7.43,7.44,.21,pale,72)
  ring(tx,y-.14,tz,7.36,.065,steel)
 }
 cyl(tx,42.15,tz,7.59,7.58,.36,steel,72)
 cyl(tx,45.39,tz,7.75,7.75,.3,pale,72)
 ring(tx,43.32,tz,7.5,.064,steel)
 for(let j=0;j<48;j++){
  let a=pi*j/24
  cyl(tx+7.49*Math.cos(a),42.82,tz+7.49*Math.sin(a),.032,.032,1.13,steel,6)
 }
 cyl(tx,47.16,tz,3.65,3.65,.67,steel)
 cyl(tx,49.4,tz,.075,.03,4.6,iron,8)
 let ad=ctx(1024,120)
 ad.fillStyle='#283341';ad.fillRect(0,0,1024,120);ad.fillStyle='#f5f5ee';ad.textAlign='center';ad.font='500 86px Segoe UI';ad.fillText('E S P A C I T É',512,89)
 sign(ad,711.43,-8.0,3.64,7.25,.87,.865)
 // Gare. The entrance axis follows the front of the station building.
 const stationAngle=.681
 const st=(u,d)=>[411.01+u*.777-d*.63,408.3-u*.63-d*.777]
 for(let i=-3;i<=3;i++){
  let [x,z]=st(i*3.16,3.94)
  cyl(x,-6.49,z,.098,.098,4.85,iron,10)
  cyl(x,-8.18,z,.176,.143,.75,0x60696a)
 }
 for(let k=0;k<2;k++){
  let [x,z]=st(0,k?2:2.25)
  box(x,k?-4.02:-4.33,z,k?21.7:22,.18,k?4.91:5.15,k?0x84928f:iron,stationAngle)
 }
 let logo=ctx(1400,180)
 logo.fillStyle='#ece8dc';logo.fillRect(0,0,1400,180)
 logo.fillStyle='#d72829';logo.fillRect(18,17,230,146)
 logo.strokeStyle='white';logo.lineWidth=15;logo.beginPath()
 for(let [x,y,a,b] of [[132,39,132,141],[38,90,226,90],[38,90,88,44],[38,90,88,136],[226,90,176,44],[226,90,176,136]]){logo.moveTo(x,y);logo.lineTo(a,b)}
 logo.stroke();logo.fillStyle='#191c1e';logo.font='bold 126px Arial';logo.fillText('SBB CFF FFS',293,136)
 let [sx,sz]=st(0,3.15)
 sign(logo,sx,-3.15,sz,8.28,1.06,stationAngle+pi)
 for(let j=-2;j<=2;j++){
  let [x,z]=st(j*4.38,10.33),base=height(x,z),r=.79,angle=stationAngle+pi
  cyl(x,base+1.07,z,.051,.051,2.27,steel,16)
  cyl(x,base+.08,z,.26,.26,.15,iron,20)
  part(new T.TorusGeometry(r,.072,10,52),x,base+2.66,z,0xb8bdba,angle)
  part(new T.TorusGeometry(.138,.032,7,28),x,base+3.67,z,steel,angle)
  cyl(x,base+3.51,z,.077,.077,.19,iron,12)
  let c=ctx(512);c.translate(256,256);c.fillStyle='#faf9f2';c.beginPath();c.arc(0,0,255,0,2*pi);c.fill()
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#232426'
  for(let k=0;k<60;k++){
   c.fillRect(-1.5,-239,3,k%5?8:16)
   if(k%5==0){c.font='bold 44px Georgia';c.fillText('XII I II III IV V VI VII VIII IX X XI'.split(' ')[k/5],0,-191)}
   c.rotate(pi/30)
  }
  c.font='bold 27px Segoe UI';c.fillText('TISSOT',0,-87)
  for(let a of [-1.15,.99]){c.save();c.rotate(a);c.fillRect(-6,-(a<0?130:175),12,a<0?162:201);c.restore()}
  c.fillStyle='#b12c24';c.rotate(j*.86);c.fillRect(-2,-190,4,231)
  sign(c,x-.016,base+2.66,z-.021,r*1.93,r*1.93,angle)
 }
 // Grande Fontaine. Basin and upper bowl are surfaces of revolution.
 const x=836.94,z=-61.26,y=height(x,z),patina=0x30584f,stone=0xaea99b
 function turn(profile,col){
  part(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),80),x,y,z,col)
 }
 cyl(x,y-.21,z,5.89,5.89,.63,stone,80)
 turn([[5.25,.05],[5.31,.28],[5.29,.47],[5.51,.59],[5.49,.72],[5.03,.72],[5.01,.57],[5.02,.2]],0xc2baab)
 ring(x,y+.4,z,5.28,.091,0x867f73)
 cyl(x,y+.51,z,5.02,5.02,.04,0x498481,80)
 turn([[1.43,.42],[1.56,.64],[1.23,.85],[1.12,1.46],[.85,1.58],[.75,2.15],[1.5,2.41],[2.02,2.79],[2.08,2.97],[.66,2.96],[.36,3.43],[.32,4.72],[.85,5.08],[1.01,5.25],[.28,5.31],[.19,5.92],[.04,6.18]],patina)
 for(let [r,h] of [[1.33,.8],[1.12,1.51],[2.06,2.92],[.55,3.38],[.41,4.55],[1.0,5.26]])ring(x,y+h,z,r,.063,0x608574)
 const drops=[]
 function jet(a,b,c,w){
  let curve=new T.QuadraticBezierCurve3(a,b,c)
  part(new T.TubeGeometry(curve,20,w,5,false),0,0,0,0xa2ced0)
  for(let j=0;j<32;j++)drops.push(...a.toArray(),...b.toArray(),...c.toArray(),rand(),w)
 }
 jet(new V(x,y+6,z),new V(x-.04,y+10,z),new V(x+.48,y+5.29,z+.52),.04)
 for(let k=0;k<12;k++){
  let a=k*pi/6,p=(r,h)=>new V(x+Math.cos(a)*r,y+h,z+Math.sin(a)*r)
  let t=p(1.34,.77)
  part(new T.SphereGeometry(1,16,10).scale(.355,.213,.248),t.x,t.y,t.z,patina,-a)
  let q=p(1.68,.89)
  part(new T.SphereGeometry(.12,9,7),q.x,q.y,q.z,0x40685d)
  for(let f of [-1,1])for(let l of [-1,1])part(new T.SphereGeometry(.098,7,6),t.x+f*.185*Math.cos(a)+l*.213*Math.sin(a),y+.668,t.z+f*.185*Math.sin(a)-l*.213*Math.cos(a),patina)
  jet(p(1.77,.9),p(2.91,3.23),p(4.5,.53),.027)
  jet(p(.38,4.4),p(1.73,4.7),p(1.89,2.97),.019)
  jet(p(2.01,2.94),p(2.5,3.17),p(3,.54),.016)
 }
 const g=new T.BufferGeometry(),arr=new T.InterleavedBuffer(new Float32Array(drops),11)
 for(let [name,off,len] of [['position',0,3],['mid',3,3],['endPos',6,3],['phase',9,2]])g.setAttribute(name,new T.InterleavedBufferAttribute(arr,len,off))
 waterClock={value:0}
 spray=new T.Points(g,new T.ShaderMaterial({uniforms:{clockT:waterClock},transparent:true,depthWrite:false,
  vertexShader:`attribute vec3 mid,endPos;attribute vec2 phase;uniform float clockT;void main(){
   float t=fract(phase.x+clockT*.83);
   vec3 p=mix(mix(position,mid,t),mix(mid,endPos,t),t);
   p+=t*phase.y*5.*vec3(sin(phase.x*892.),cos(phase.x*322.),sin(phase.x*202.));
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=clamp(47./gl_Position.w,1.,6.);
  }`,fragmentShader:'void main(){gl_FragColor=vec4(.91,.986,1.,.73*(1.-smoothstep(.17,.49,length(gl_PointCoord-.5))));}'}))
 scene.add(spray)
 const obj=add(geom({position:[positions,3],normal:[normals,3],pigment:[colors,3]},indices),shader(`
 varying vec3 normalW,c;
 void main(){
  vec3 n=normalize(normalW),v=normalize(cameraPosition-p);
  float fog=distance(cameraPosition,p);
  float shade=shading(p,.00008);
  vec3 col=c*(vec3(.698,.749,.785)+max(dot(n,sun),0.)*vec3(.48,.42,.32)+.11*n.y);
  col+=pow(max(dot(normalize(v+sun),n),0.),42.)*.36;
  col*=.79+.23*shade;
  gl_FragColor=vec4(atmosphere(col,fog),1.);
 }`,`varying vec3 p,c,normalW;attribute vec3 pigment;void main(){normalW=normal;c=pigment;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`))
 obj.layers.enable(1)
}
function animateWater(now){
 if(!spray)return
 spray.visible=dist(X-837,Z+61)<124&&altitude<90
 if(spray.visible&&now-jetTime>33){waterClock.value=.001*now;jetTime=now;dirty=true}
}
