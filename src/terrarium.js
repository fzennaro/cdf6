import * as T from 'three'
export const exhibits=[
 ['Caméléon de Parson','Calumma parsonii','cameleon-de-parson','Ses yeux peuvent regarder dans deux directions différentes.'],
 ['Python vert','Morelia viridis','python-vert','Repère sa tête entre les boucles de son corps posé sur la branche.'],
 ['Phyllobate terrible','Phyllobates terribilis','phyllobate-terrible','La couleur vive de cette petite grenouille avertit les prédateurs.'],
 ['Gecko géant de Madagascar','Phelsuma madagascariensis','gecko-geant-de-madagascar','Observe ses doigts élargis et la ligne rouge qui traverse son œil.']
]
const pi=Math.PI,V=T.Vector3
export function makeVivarium(){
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
 function stick(o,u,v,r,col){
  const a=new V(...u),b=new V(...v),mid=a.clone().lerp(b,.5)
  const m=part(cyl,...mid,col,o)
  m.scale.set(r,b.distanceTo(a),r);m.quaternion.setFromUnitVectors(new V(0,1,0),b.sub(a).normalize());return m
 }
 function curve(o,pts,r,col,taper=false){
  const path=new T.CatmullRomCurve3(pts.map(a=>new V(...a)))
  const geo=new T.TubeGeometry(path,Math.max(20,pts.length*3),r,12,false)
  if(taper){
   const pos=geo.attributes.position,uv=geo.attributes.uv
   for(let i=0;i<pos.count;i++){
    const u=uv.getX(i),v=new V().fromBufferAttribute(pos,i).lerp(path.getPointAt(u),Math.pow(u,1.32)*.96)
    pos.setXYZ(i,...v)
   }
  }
  return part(geo,0,0,0,col,o)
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
  const y=1.52
  curve(o,[[-1.37,y-.19,-.17],[-.59,y,.04],[0,y,0],[.72,y+.01,-.08],[1.4,y+.39,-.28]],.076,0x634329)
  for(let j=0;j<115;j++){
   const x=random()*1.53-.77
   oval(o,x,y+.04+random()*.031,-x*.084+.038,.024,.014,.017,j%2?0x78903d:0x41552a)
  }
  const a=new T.Group();a.position.set(0,y+.08,.038);o.add(a)
  const eyes=[]
  function eye(x,y,z,r,iris,slit=false){
   const e=new T.Group();e.position.set(x,y,z);a.add(e);eyes.push(e)
   const side=Math.sign(z)
   oval(e,0,0,0,r,r,r,iris)
   oval(e,0,0,side*r*.89,r*(slit?.18:.46),r*(slit?.8:.49),r*.23,0x101615)
   oval(e,r*.14,r*.19,side*r*1.1,r*.133,r*.145,r*.06,0xffffff)
  }
  if(i===1){
   const points=[]
   for(let j=0;j<=150;j++){
    const u=j/150,theta=u*pi*10+pi*.23
    points.push([-.275+.54*u+.028*Math.sin(theta),.138*Math.cos(theta)-.084,.129*Math.sin(theta)-.011])
   }
   curve(a,points,.057,0x609c38)
   curve(a,[points[0],[-.303,.017,.008],[-.344,.02,-.048],[-.484,.018,-.022]],.047,0x609c38,true)
   for(let j=1;j<points.length;j+=3){
    const [x,b,z]=points[j]
    oval(a,x,b+.032,z+.032,.009,.013,.01,j%2?0xeffdbe:0xe0ed83)
   }
   curve(a,[points.at(-1),[.248,.045,.131],[.133,.04,.157],[.034,.023,.202]],.04,0x75ab32)
   oval(a,-.025,.018,.217,.094,.045,.057,0x8fbe42)
   oval(a,-.054,.003,.217,.079,.021,.054,0xded88b)
   for(let s of [-1,1])eye(-.068,.032,.217+s*.051,.014,0xffde58,true)
   for(let j=0;j<6;j++)oval(a,-.113+j*.013,.012,.253+j*.003,.003,.004,.003,0x473e29)
  }else{
   const frog=i===2,gecko=i===3
   const body=frog?0xffb914:gecko?0x55b337:0x4d9b67
   const head=frog?0xffcd20:gecko?0x8bd642:0x89b258
   const b=frog?.081:gecko?.069:.136
   oval(a,0,b,0,frog?.106:.186,frog?.067:gecko?.049:.133,gecko?.052:.081,body)
   const x=frog?.073:.167,h=b+(frog?.032:gecko?.013:.045)
   oval(a,x,h,0,frog?.081:.102,frog?.053:gecko?.049:.101,frog?.079:.078,head)
   oval(a,x+.027,h-.024,0,.079,.023,.074,frog?0xffbd19:0xbccc62)
   for(let s of [-1,1]){
    const r=frog?.023:gecko?.016:.032
    eye(x+.019,h+.021,s*.068,r,frog?0x373837:gecko?0xe9c178:0xc2c966)
    curve(a,[[x-.019,h-.022,s*.075],[x+.065,h-.022,s*.061],[x+.097,h-.018,s*.031]],.0026,0x514e30)
    if(gecko)curve(a,[[.065,.084,s*.045],[.168,h+.017,s*.071],[.234,h+.021,s*.056]],.0052,0xb73b21)
    for(let k of [-1,1]){
     const u=(frog?.059:.105)*k,l=s*.084
     const paw=[u+.036,-.015,s*.073]
     curve(a,[[u,b,0],[u-.037*k,b*.68,l],[u-.014,b*.39,s*.118],paw],frog?.022:.019,body)
     for(let j=-2;j<=2;j++){
      const toe=[paw[0]+.033+j*.008,-.029,paw[2]+.013*j]
      stick(a,paw,toe,.0047,head);oval(a,...toe,.009,.004,.006,head)
     }
    }
   }
   if(!frog){
    const tail=[]
    for(let j=0;j<46;j++){
     const u=j/45,t=u*8.8
     tail.push(gecko?[-.11-u*.32,.065-.223*u,.07+.039*Math.sin(4*u)]:[-.278+.16*(1-u)*Math.cos(t),.116-.134*(1-u)*Math.sin(t),.032])
    }
    curve(a,tail,.045,body,true)
    for(let j=0;j<85;j++){
     const u=(random()-.5)*.32,theta=random()*2*pi,r=Math.sqrt(1-(u/.189)**2)
     oval(a,u,b+Math.cos(theta)*r*(gecko?.05:.135),Math.sin(theta)*r*(gecko?.053:.082),.007,.007,.007,gecko?0xdf4824:j%2?0xaaca48:0x48ac9d)
    }
    if(!gecko)for(let j=0;j<18;j++){
     const u=(j-9)*.018
     oval(a,u,b+.134*Math.sqrt(1-(u/.19)**2),0,.009,.016,.01,0xafd273)
    }
   }
  }
  a.scale.setScalar([.93,.9,.46,.65][i]);a.rotation.y=i===1?.31:-.25
  instance(a);instance(o)
  animated.push(t=>{
   a.scale.y=[.93,.9,.46,.65][i]*(1+.025*Math.sin(t*2.52+i))
   for(const [k,e] of eyes.entries())e.rotation.y=.28*Math.sin(t*(.83+.12*k)+i+k)
  })
 }
 instance(scene)
 for(const mat of painted.values()){
  mat.map=map;mat.bumpMap=map;mat.bumpScale=.00055
 }
 return {scene,camera,animate:t=>animated.forEach(fn=>fn(t))}
}
