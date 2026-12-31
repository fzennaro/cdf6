import * as T from 'three'
import {canopy} from './terrariumMotion.js'
import {animateSpecimen} from './indoorAnimals.js'
export const exhibits=[
 ['Caméléon de Parson','Calumma parsonii','cameleon-de-parson','Observe ses pattes qui agrippent les branches à tour de rôle.'],
 ['Python vert','Morelia viridis','python-vert','Suis les ondulations de sa tête à sa queue lorsqu’il se déroule.'],
 ['Phyllobate terrible','Phyllobates terribilis','phyllobate-terrible','Regarde ses pattes arrière se replier à chaque réception.'],
 ['Gecko géant de Madagascar','Phelsuma madagascariensis','gecko-geant-de-madagascar','Ses doigts élargis lui permettent de grimper sur l’écorce.']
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
 // Generate a ridged bark texture for the climbing surfaces.
 const barkCanvas=document.createElement('canvas')
 barkCanvas.width=barkCanvas.height=512
 const pen=barkCanvas.getContext('2d')
 pen.fillStyle='#573c2a';pen.fillRect(0,0,512,512)
 for(let k=0;k<4400;k++){
  const x=random()*512,y=random()*700-188,len=random()**2*200
  pen.lineWidth=.5+random()*4
  pen.strokeStyle=['#e6b27831','#32170965','#1a130937','#e4be8924'][k%4]
  pen.beginPath();pen.moveTo(x,y)
  for(let j=1;j<9;j++)pen.lineTo(x+Math.sin(j*.53+5*x)*4+random()*3,y+j*len/8)
  pen.stroke()
 }
 function bark(rx,ry){
  const t=new T.CanvasTexture(barkCanvas);t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4
  return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.008,roughness:.91})
 }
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
    const size=.14+random()*(j<18?.245:.34)
    const f=part(leaf,x,y,z,[0x275526,0x7d9b31,0x407441,0x376125,0x244427,0x558637][(k+j)%6],o)
    f.scale.set(.32*size,size,size);f.rotation.set(random()*.87,random()*6.28,(random()-.5)*2.85,'YXZ')
   }
  }
  for(let s of [-1,1]){
   const x=s*(1.15+random()*.13)
   curve(o,[[x,.9,-.14],[x*.96,1.54,-.57],[x,2.24,-.69],[x*.41,2.53,-.8]],.094,0x64482c)
   for(let j=0;j<22;j++){
    const a=part(leaf,s*(1.31-.15*random()),2.55-j*.052,-.32+.1*Math.sin(j),j%2?0x3c7426:0x63892d,o)
    a.scale.set(.081,.21,.24);a.rotation.z=pi+(j%2?-.89:.71)
   }
  }
  const a=animal(['chameleon','python','frog','gecko'][i])
  o.add(a)
  const branch=i===0?[canopy(),canopy(true)]:null
  const frog=i===2,y=frog?1.49:1.43
  if(i===0){
   const wood=bark(1,1)
   const log=new T.TubeGeometry(branch[0],176,.071,22,true)
   const uv=log.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getY(j),uv.getX(j)*8)
   part(log,0,0,0,wood,o)
   // Only draw the fork itself. The approaches are shared with the outer branch.
   const fork=new T.CatmullRomCurve3(Array.from({length:57},(_,j)=>branch[1].getPoint(.55+.4*j/56)))
   const bridge=new T.TubeGeometry(fork,88,.069,18)
   const st=bridge.attributes.uv
   for(let j=0;j<st.count;j++)st.setXY(j,st.getY(j),st.getX(j)*4)
   part(bridge,0,0,0,wood,o)
   curve(o,[[-1.19,.88,-.31],[-.89,1.39,-.24],[-.99,1.915,-.074]],.066,wood)
   curve(o,[[.56,.92,-.28],[.92,1.22,-.11],[1,1.4,-.035]],.064,wood)
   curve(o,[[-.8,.88,-.39],[-.38,1.49,-.54],[.32,2.028,-.335]],.056,wood)
  }else if(i===3){
   box(o,0,1.71,-.22,2.17,1.63,.26,bark(2.4,1.3))
   for(let j=0;j<54;j++){
    const s=j%2?1:-1,x=s*(1.025+random()*.068),h=1+j*.026
    const f=part(leaf,x,h,.016,[0x4e7825,0x668b25,0x335a24][j%3],o)
    f.scale.set(.057,.145+random()*.077,.122);f.rotation.z=s*(1.35+random()*1.38)
   }
   for(const side of [-1,1]){
    for(let j=0;j<18;j++){
     const x=side*(1.04+.08*random())
     oval(o,x,.98+j*.09,-.115,.11,.153,.086,j%2?0x573921:0x43301f)
    }
   }
  }else{
   const b=frog?.953:1.21,d=frog?.454:.528
   for(let j=0;j<4;j++){
    const stone=part(stoneGeo,0,y-.248-j*.16,-.075,0x59523c,o)
    stone.scale.set(b+.04*j,.209,d)
   }
   const base=document.createElement('canvas');base.width=base.height=512
   const c=base.getContext('2d'),r=b+.03
   c.fillStyle='#586335';c.fillRect(0,0,512,512)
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
    const theta=rnd()*2*pi,rad=.916+rnd()*.085
    const x=r*rad*Math.cos(theta),z=-.043+d*rad*Math.sin(theta)
    if(!frog&&Math.abs(x)<.63&&z>-.22)continue
    for(let j=0;j<4;j++){
     const frond=part(leaf,x,y-.005,z,j%2?0x60822d:0x7b922e,o)
     const length=.028+rnd()*.093
     frond.scale.set(length*.24,length,length)
     frond.rotation.set(.43+rnd(),rnd()*2*pi,.46,'YXZ')
    }
   }
   const mat=new T.CanvasTexture(base);mat.colorSpace=T.SRGBColorSpace;mat.anisotropy=4
   const top=part(new T.CircleGeometry(1,72),0,y,-.043,new T.MeshStandardMaterial({map:mat,bumpMap:mat,bumpScale:.004}),o)
   top.rotation.x=-pi/2;top.scale.set(r,d,1)
   oval(o,0,y-.08,-.043,r,.079,d,0x4b542c)
   for(let j=0;j<110;j++){
    const angle=2*pi*random()
    oval(o,b*Math.cos(angle),y-.046-random()*.055,-.043+(d-.035)*Math.sin(angle),.058,.041,.057,j%2?0x708834:0x41552a)
   }
  }
  instance(o)
  animated.push(animateSpecimen(i,a,branch,y,Math.random))
 }
 instance(scene)
 for(const mat of painted.values()){
  mat.map=map;mat.bumpMap=map;mat.bumpScale=.00055
 }
 let elapsed=0
 return {scene,camera,focus:i=>animated[i].focus,animate(_time,dt){
  elapsed+=dt
  for(const animal of animated)animal.update(dt,elapsed)
 }}

}
