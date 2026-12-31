// The embedded files are local to this visit, including the rights information.
async function collection(files){
 const [photos,nature,indoor]=files
 Object.assign(nature,indoor)
 const media=$('media')
 function credit(text,author,url,license,link){
  const line=document.createElement('div')
  for(let [name,href] of [[text,url],[license,link]]){
   const a=document.createElement('a')
   a.textContent=name;a.href=href;a.target='_blank';a.rel='noopener'
   line.append(a)
   if(href===url)line.append(' · '+author+' · ')
  }
  media.append(line)
 }
 for(let [k,m] of Object.entries(photos)){
  credit(m.name.replaceAll('_',' '),m.author,'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(m.name),'CC BY-SA '+m.version,'https://creativecommons.org/licenses/by-sa/'+m.version+'/')
 }
 for(let [k,m] of Object.entries(nature)){
  const cc0=m.lic.includes('CC0')
  credit(m.name,m.author,'https://sketchfab.com/3d-models/'+m.uid,cc0?'CC0':'CC BY 4.0','https://creativecommons.org/'+(cc0?'publicdomain/zero/1.0/':'licenses/by/4.0/'))
 }
 await Promise.all(Object.entries(photos).map(async([k,m])=>{
  u(k,texture(await unpack(m.photo,true)))
 }))
 await Promise.all(Object.entries(nature).map(async([k,m])=>{
  const [b,pic]=await Promise.all([unpack(m.mesh),unpack(m.photo,true)])
  const skin=texture(pic);skin.flipY=false
  const {rig}=m,view=new DataView(b),count=view.getUint32(0,true)
  const pos=[],uv=[],joint=[],index=[],weight=[]
  const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
  for(let j=0;j<count;j++){
   const [x,y,z,s,t]=[0,1,2,3,4].map(a=>view.getInt16(4+j*10+a*2,true)/12000)
   pos.push(x,y,z);uv.push(s,t)
   if(!rig)continue
   let [hip,neck,chin]=rig
   let head=smooth((x-neck+.07)/.166)*smooth((y-chin*.57)/(.39*chin))
   if(k==='deer'||k==='reindeer')head=Math.max(head,smooth((y-chin)/.28)*smooth((x+.07)/.19))
   let tail=k==='otter'?smooth((-x-.24)/.34):0
   let leg=1-smooth((y/hip-.1)/.89)
   if(k==='otter')leg*=smooth((.15-y)/.074)
   if(k==='grouse')leg*=smooth((.19-y)/.07)
   const n=(x<(k==='boar'?-.12:0)&&!bird(k)?2:0)+(z>0?1:0)
   joint.push(n);weight.push(leg*(1-tail),head,tail)
  }
  for(let j=4+count*10;j<b.byteLength;j+=4)index.push(view.getUint32(j,true))
  const attrs={position:[pos,3],uv:[uv,2]}
  if(rig)Object.assign(attrs,{limb:[joint,1],influence:[weight,3]})
  const geometry=geom(attrs,index)
  geometry.computeVertexNormals()
  const model={geometry,rig,skin}
  zooModels.set(k+'false',model)
  if(!['deer','boar'].includes(k))zooModels.set(k+'true',model)
  if(k==='otter')zooModels.set('smallotterfalse',model)
 }))
}
const detailV=`
 attribute float limb;
 attribute vec3 influence;
 uniform vec3 rig;
 uniform vec4 stepX,stepY,pose,motion;
 varying vec2 st;
 varying vec3 p,N;
 mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  vec3 v=position,n=normal;
  float leg=influence.x;
  int i=int(limb);
  v.y+=pose.w*(1.-leg)+stepY[i]*leg;
  v.x+=stepX[i]*leg*.79+sin(leg*3.14159)*max(0.,stepY[i])*(i>=2?.48:-.31);
  vec3 pivot=vec3(rig.yz,0.);
  v-=pivot;
  mat2 tilt=spin(pose.y*influence.y*.55),turn=spin(pose.x*influence.y*.86);
  v.xy=tilt*v.xy;n.xy=tilt*n.xy;v.xz=turn*v.xz;n.xz=turn*n.xz;
  v+=pivot;
  v.z+=pose.z*influence.z+motion.w*sin(position.x*5.+motion.x)*.047;
  v.y+=.069*influence.z*motion.x;
  if(motion.w>1.5){
   float f=smoothstep(.31,.74,-position.x);
   float h=max(.0,position.y-.32)*f;
   v.x-=h*.86;
   v.y-=h*1.13+.067*f;
   v.z+=sin(position.x*8.+motion.x)*f*.088;
  }
  st=uv;p=(modelMatrix*vec4(v,1.)).xyz;N=mat3(modelMatrix)*n;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`
const detailF=`
 varying vec2 st;varying vec3 N;
 uniform sampler2D pelage;
 uniform float warm;
 void main(){
  vec4 skin=texture2D(pelage,st);
  if(skin.a<.32)discard;
  vec3 v=normalize(cameraPosition-p),n=normalize(N);
  if(dot(n,v)<0.)n=-n;
  float key=max(0.,dot(n,sun)),rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 color=skin.rgb*vec3(warm,1.,2.-warm)*(vec3(.775,.811,.86)+key*vec3(.46,.392,.29)+.11*n.y);
  color*=mix(vec3(.74,.81,.92),vec3(1.),shading(p,.00012));
  color+=.104*rim*(.31+key)+.056*pow(max(0.,dot(n,normalize(sun+v))),26.);
  gl_FragColor=vec4(atmosphere(color,distance(cameraPosition,p)),1.);
 }`
