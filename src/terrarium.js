import * as T from 'three'
export const exhibits=[
 ['Caméléon de Parson','Calumma parsonii','cameleon-de-parson','Ses yeux peuvent regarder dans deux directions différentes.'],
 ['Python vert','Morelia viridis','python-vert','Observe les écailles et la tête triangulaire du serpent.'],
 ['Phyllobate terrible','Phyllobates terribilis','phyllobate-terrible','La couleur vive de cette petite grenouille avertit les prédateurs.'],
 ['Gecko géant de Madagascar','Phelsuma madagascariensis','gecko-geant-de-madagascar','Observe ses doigts élargis et la ligne rouge qui traverse son œil.']
]
const pi=Math.PI,V=T.Vector3
export function makeVivarium(animal){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.009,30)
 scene.background=new T.Color(0x0c1517)
 scene.fog=new T.FogExp2(0x14211c,.047)
 const dome=new T.HemisphereLight(0xfaffea,0xa6b899,1.26);scene.add(dome)
 const sun=new T.DirectionalLight(0xfff1cf,1.28);sun.position.set(3,5,3);scene.add(sun)
 let seed=9754
 function random(){seed=seed*48271%2147483647;return seed/2147483647}
 const sphere=new T.SphereGeometry(1,26,16),cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,13)
 const painted=new Map()
 function color(value){
  if(value.isMaterial)return value
  if(!painted.has(value))painted.set(value,new T.MeshStandardMaterial({color:value,roughness:.76,side:T.DoubleSide}))
  return painted.get(value)
 }
 function part(g,x,y,z,co,parent){
  const m=new T.Mesh(g,color(co));m.position.set(x,y,z);parent.add(m);return m
 }
 function oval(o,x,y,z,a,b,c,col,tilt=0){
  const m=part(sphere,x,y,z,col,o);m.scale.set(a,b,c);m.rotation.z=tilt;return m
 }
 function box(o,x,y,z,a,b,c,col){
  const m=part(cube,x,y,z,col,o);m.scale.set(a,b,c);return m
 }
 function curve(o,pts,r,col){
  const path=new T.CatmullRomCurve3(pts.map(a=>new V(...a)))
  return part(new T.TubeGeometry(path,24,r,12),0,0,0,col,o)
 }
 // Combine the many repeated details within each display case.
 function instance(o){
  const buckets=new Map()
  for(const m of o.children)if(m.isMesh&&[sphere,cyl,cube,leaf].includes(m.geometry)&&!m.material.transparent&&!m.material.map){
   const k=m.geometry.uuid
   if(!buckets.has(k))buckets.set(k,[])
   buckets.get(k).push(m)
  }
  for(const a of buckets.values()){
   const b=new T.InstancedMesh(a[0].geometry,color(0xffffff),a.length)
   a.forEach((m,i)=>{m.updateMatrix();b.setMatrixAt(i,m.matrix);b.setColorAt(i,m.material.color);o.remove(m)})
   o.add(b)
  }
 }
 // Folded leaf with an arched central vein.
 const leaf=new T.PlaneGeometry(1,1,4,10),v=leaf.attributes.position
 for(let i=0;i<v.count;i++){
  const t=v.getY(i)+.5,x=v.getX(i)
  v.setXYZ(i,x*(.016+Math.sin(pi*t)**.72),t,.19*Math.sin(t*pi)-.145*Math.abs(x)+.32*t*t)
 }
 leaf.computeVertexNormals()
 const lights=new T.MeshBasicMaterial({color:0xfff6ce})
 const glass=new T.MeshBasicMaterial({color:0xa6e5e9,transparent:true,opacity:.035,depthWrite:false})
 const stoneGeo=new T.IcosahedronGeometry(1,2)
 for(let i=0;i<stoneGeo.attributes.position.count;i++){
  const p=new V().fromBufferAttribute(stoneGeo.attributes.position,i)
  p.multiplyScalar(1+.11*Math.sin(p.x*9+p.z*8)*Math.cos(p.y*8))
  stoneGeo.attributes.position.setXYZ(i,...p)
 }
 stoneGeo.computeVertexNormals()
 const back=0x123631,wall=0x182e2c
 box(scene,4.5,1.62,-1.29,13,3.6,.22,back)
 box(scene,4.5,1.5,5.13,13,3.5,.25,wall)
 for(let x of [-1.6,10.6])box(scene,x,1.6,2,.25,3.55,6.5,wall)
 for(let i=0;i<16;i++)for(let j=0;j<7;j++)box(scene,-1.6+i*.8,-.07,j*.8,.793,.14,.793,i%2===j%2?0x484c46:0x454943)
 box(scene,4.5,-.19,2,14,.14,8,0x1d2725)
 for(let j=0;j<26;j++)box(scene,4.5,3.14,j*.25-.93,13,.2,.215,0x222f2a)
 box(scene,4.5,3.08,2.3,12,.02,.045,lights)
 // Fine grain for bark, foliage and scales, with no network textures.
 const grain=document.createElement('canvas');grain.width=grain.height=256
 const ink=grain.getContext('2d'),pixels=ink.createImageData(256,256)
 for(let i=0;i<pixels.data.length;i+=4){
  const val=191+64*random()
  pixels.data.set([val,val,val,255],i)
 }
 ink.putImageData(pixels,0,0)
 const map=new T.CanvasTexture(grain)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3,2)
 const animated=[]
 function plaque(o,i){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=166
  const c=canvas.getContext('2d')
  c.fillStyle='#112925';c.fillRect(0,0,1024,166)
  c.fillStyle='#abdd91';c.font='bold 68px Segoe UI';c.fillText('0'+(i+1),28,102)
  c.fillStyle='#edf6ef';c.font='600 49px Segoe UI';c.fillText(exhibits[i][0],154,76,810)
  c.font='italic 34px Georgia';c.fillStyle='#b0cfc3';c.fillText(exhibits[i][1],154,127)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  part(new T.PlaneGeometry(2.4,.389),0,.52,.658,new T.MeshBasicMaterial({map}),o)
 }
 for(let i=0;i<4;i++){
  const o=new T.Group();o.position.x=i*3;scene.add(o)
  const spot=new T.PointLight(i===2?0xffce89:0xe8ffd4,3.8,3.65);spot.position.set(.42,2.52,.42);o.add(spot)
  box(o,0,.38,0,3,.76,1.26,wall);box(o,0,2.9,0,3,.52,1.32,wall)
  box(o,0,2.672,.66,2.75,.07,.025,0x0b1815)
  box(o,0,.78,.64,3,.076,.063,0x121a1b)
  for(let s of [-1,1]){
   box(o,s*1.451,1.71,-.28,.098,1.93,1.9,wall)
   box(o,s*1.36,1.71,.645,.036,1.94,.047,0x0f1715)
  }
  box(o,0,1.71,.588,2.78,1.84,.01,glass)
  box(o,0,2.596,-.05,2.37,.032,.126,lights)
  plaque(o,i)
  for(let j=0;j<60;j++){
   const m=part(stoneGeo,(random()-.5)*2.8,.82+random()*1.7,-1.04+random()*.158,[0x5a513c,0x544533,0x333c22,0x26371a][j%4],o)
   m.scale.set(.29+random()*.31,.22+random()*.25,.17+random()*.26)
  }
  for(let j=0;j<45;j++){
   const x=(random()-.5)*2.63,y=.8+random()*.15,z=random()*1.32-.89
   oval(o,x,y,z,.23,.115,.18,j%2?0x4a452d:0x392817)
  }
  for(let j=0;j<35;j++){
   const x=(random()-.5)*2.6,y=j<18?.89:1+random()*1.35,z=j<18?random()*1.16-.74:-.62
   for(let k=0;k<10;k++){
    const size=.14+random()*.48
    const f=part(leaf,x,y,z,[0x275526,0x7d9b31,0x407441,0x376125,0x244427,0x558637][(k+j)%6],o)
    f.scale.set(.32*size,size,size);f.rotation.set(random()*.87,random()*6.28,(random()-.5)*2.85,'YXZ')
   }
  }
  for(let s of [-1,1]){
   const x=s*(.93+random()*.36)
   curve(o,[[x,.9,-.14],[x*.73,1.54,-.37],[x,2.24,-.69],[x*.41,2.53,-.8]],.094,0x64482c)
   for(let j=0;j<22;j++){
    const a=part(leaf,s*(1.19-.29*random()),2.55-j*.052,-.23+.1*Math.sin(j),j%2?0x3c7426:0x63892d,o)
    a.scale.set(.081,.21,.24);a.rotation.z=pi+(j%2?-.89:.71)
   }
  }
  const a=animal(['chameleon','python','frog','gecko'][i])
  o.add(a)
  const size=[1.28,1.24,.235,.79][i]
  a.scale.setScalar(size)
  if(i===0){
   a.position.set(-.19,1.16,-.09);a.rotation.y=.26
   curve(o,[[-1.25,.8,.05],[-.84,1.14,.32],[-.34,1.18,.08],[.26,1.21,-.39],[1.22,1.8,-.45]],.058,0x614730)
  }else if(i===3){
   a.rotation.set(0,-1.52,.72,'ZXY')
   a.position.set(.26,1.43,-.12)
   curve(o,[[.85,.88,-.21],[.3,1.42,-.21],[-.27,2.08,-.36],[-.67,2.64,-.47]],.083,0x603921)
  }else{
   const frog=i===2,y=frog?1.545:1.47
   a.position.set(0,y-.006,.04);a.rotation.y=frog?-.37:-1.09
   const b=frog?.32:.89
   for(let j=0;j<4;j++){
    const stone=part(stoneGeo,0,y-.235-j*.16,-.075,0x59523c,o)
    stone.scale.set(b+.06*j,.221,.43)
   }
   // Project the specimen onto the moss to follow its pose instead of using an oval shadow.
   const base=document.createElement('canvas');base.width=base.height=512
   const c=base.getContext('2d'),r=b+.03
   c.fillStyle='#586335';c.fillRect(0,0,512,512)
   const p=a.geometry.attributes.position,vec=new V()
   a.updateMatrix()
   c.fillStyle='#10160927'
   for(let j=0;j<p.count;j+=3){
    vec.fromBufferAttribute(p,j).applyMatrix4(a.matrix)
    if(vec.y>y+.066)continue
    c.fillRect(256+vec.x*256/r-5,256+(vec.z-.027)*256/.443-5,11,11)
   }
   c.filter='blur(7px)';c.drawImage(base,0,0);c.filter='none'
   // Mottled moss, scattered leaf litter and a ragged edge.
   const noise=document.createElement('canvas');noise.width=noise.height=512
   const ctx=noise.getContext('2d')
   let state=17
   const rnd=()=>((state=state*16807%2147483647)/2147483647)
   for(const size of [12,44,133,499]){
    const field=ctx.createImageData(size,size)
    for(let k=0;k<field.data.length;k+=4){
     const v=35+174*rnd()
     field.data.set([v,v+7,v*.83,255],k)
    }
    ctx.putImageData(field,0,0)
    c.globalAlpha=.42;c.globalCompositeOperation='overlay'
    c.drawImage(noise,0,0,size,size,0,0,512,512)
   }
   c.globalCompositeOperation='source-over'
   for(let k=0;k<3600;k++){
    c.globalAlpha=.12+.28*rnd();c.fillStyle=k%2?'#c2ad58':'#27210c'
    c.fillRect(rnd()*512,rnd()*512,.8+rnd()*3,1.3)
   }
   for(let k=0;k<75;k++){
    const theta=rnd()*2*pi,rad=.81+rnd()*.2
    const x=r*rad*Math.cos(theta),z=.027+.443*rad*Math.sin(theta)
    if(!frog&&Math.abs(x)<.63&&z>-.22)continue
    for(let j=0;j<4;j++){
     const frond=part(leaf,x,y-.005,z,j%2?0x60822d:0x7b922e,o)
     const length=.028+rnd()*.093
     frond.scale.set(length*.24,length,length)
     frond.rotation.set(.43+rnd(),rnd()*2*pi,.46,'YXZ')
    }
   }
   const mat=new T.CanvasTexture(base);mat.colorSpace=T.SRGBColorSpace;mat.anisotropy=4
   const top=part(new T.CircleGeometry(1,72),0,y,.027,new T.MeshStandardMaterial({map:mat,bumpMap:mat,bumpScale:.004}),o)
   top.rotation.x=-pi/2;top.scale.set(r,.443,1)
   oval(o,0,y-.08,.027,r,.079,.443,0x4b542c)
   for(let j=0;j<110;j++){
    const angle=2*pi*random()
    oval(o,b*Math.cos(angle),y-.046-random()*.055,.399*Math.sin(angle),.058,.041,.057,j%2?0x708834:0x41552a)
   }
  }
  instance(o)
  // Keep the scanned supports still while the throat and flanks move.
  const breath={value:0}
  a.material.onBeforeCompile=shader=>{
   shader.uniforms.breath=breath
   const mask=['smoothstep(.32,.44,position.y)*smoothstep(.01,.08,position.z)','smoothstep(.0,.06,position.y)','smoothstep(.03,.21,position.y)','smoothstep(.06,.19,position.x)'][i]
   shader.vertexShader='uniform float breath;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n transformed += normal * breath * '+mask+';')
   if(i===1){
    // The snake repeats the skin UVs. Its eyes and tongue occupy separate atlas tiles.
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
     'vec2 uvSkin=vMapUv.x<=0.?vec2(vMapUv.x+1.,vMapUv.y):vMapUv.x>2.?vec2(1.5,.5):vec2(0.,1.)+fract(vMapUv*8.); diffuseColor *= texture2D(map,uvSkin*.5);')
   }
  }
  a.material.customProgramCacheKey=()=> 'terrarium'+i
  animated.push(t=>{breath.value=[.0014,.0013,.004,.0018][i]*Math.sin(t*(2+i*.35)+i)})
 }
 instance(scene)
 for(const mat of painted.values()){
  mat.map=map;mat.bumpMap=map;mat.bumpScale=.00055
 }
 return {scene,camera,animate:t=>animated.forEach(fn=>fn(t))}
}
