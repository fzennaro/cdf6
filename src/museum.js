import * as T from 'three'

// A walkable interpretation of Plan B. Coordinates are in metres, Y up.
export const tour=[
 ['Le grand bain','Un éléphant, une antilope, un canard… Suis les tubes blancs qui relient les espèces et leurs milieux.',0,5.72,0,.073],
 ['Le show','Sur la scène de l’Ancien-Stand, change l’éclairage pour voir ce que la disparition d’espèces laisse dans l’ombre.',0,-3.82,0,.055],
 ['La traversée','Cinq grandes extinctions ont marqué l’histoire du vivant. Suis la frise jusqu’à l’escalier.',9.38,-8.5,Math.PI,-.025],
 ['La mezzanine','Retrouve les collections du Jura à l’étage. Depuis la balustrade, observe les liens entre les animaux.',1.85,6.64,.21,-.36]
]
const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const stairs=z=>3.75*limit((z+1)/7.5,0,1)
export function museumStep(p,obstacles,dx,dz){
 function allowed(x,z){
  if(x>10.68||x< -7.54||z< -9.34||z>11.62)return false
  const upper=p.y>4.4
  if(x>7.64&&x<8.38&&!(upper?z>7.43&&z<9.47:z< -7.18))return false
  if(x>=8.38)return z<9.47
  if(upper&&z<6.47)return false
  return !obstacles.some(([a,b,r,d,level])=>level===Number(upper)&&Math.abs(x-a)<r&&Math.abs(z-b)<d)
 }
 if(allowed(p.x+dx,p.z))p.x+=dx
 if(allowed(p.x,p.z+dz))p.z+=dz
 p.y=1.65+(p.x>=8.38?stairs(p.z):p.y>4.4?3.75:0)
 return p.y>=5.39?3:p.x>8?2:p.z< -3.5?1:0
}

export function makeMuseum(animal){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.025,58)
 scene.background=new T.Color(0xe7e6db)
 const obstacles=[],materials=new Map(),models=new Map()
 const boxGeo=new T.BoxGeometry(),tubeGeo=new T.CylinderGeometry(1,1,1,24)
 const white=0xedece6,ink=0x1d292a,wall=0xe2e1dd,vermilion=0xe25329,slate=0x153438
 const glow=new T.MeshBasicMaterial({color:0xfffce4})
 const glass=new T.MeshStandardMaterial({color:0xaad9e0,roughness:.18,transparent:true,opacity:.115,depthWrite:false})
 function mesh(geo,mat,x,y,z){
  if(!mat.isMaterial){
   if(!materials.has(mat))materials.set(mat,new T.MeshStandardMaterial({color:mat}))
   mat=materials.get(mat)
  }
  const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);scene.add(obj);return obj
 }
 function box(x,y,z,w,h,d,mat){
  const m=mesh(boxGeo,mat,x,y,z);m.scale.set(w,h,d);return m
 }
 function post(x,y,z,r,h,mat){
  const m=mesh(tubeGeo,mat,x,y,z);m.scale.set(r,h,r);return m
 }
 function pipe(a,b,r,mat){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),mid=p.clone().lerp(q,.5)
  post(mid.x,mid.y,mid.z,r,p.distanceTo(q),mat).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize())
 }
 function canvas(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
 }
 function panel(x,y,z,w,yaw,n,title,text='',bg='#123236'){
  const map=canvas(1024,440,c=>{
   c.fillStyle=bg;c.fillRect(0,0,1024,440)
   c.fillStyle='#f37c50';c.fillRect(52,52,48,48)
   c.font='bold 34px Segoe UI';c.fillStyle='#ffffff';c.fillText(n,130,89,840)
   c.font='bold 104px Segoe UI';c.fillText(title,48,246,920)
   c.font='42px Segoe UI';c.fillStyle='#d4e8e4';c.fillText(text,54,363,914)
  })
  mesh(new T.PlaneGeometry(w,w*440/1024),new T.MeshBasicMaterial({map}),x,y,z).rotation.y=yaw
 }
 let seed=45491
 const random=()=>((seed=seed*48271%2147483647)/2147483647)
 const oak=canvas(1024,1024,c=>{
  c.fillStyle='#845d43';c.fillRect(0,0,1024,1024)
  for(let i=0;i<32;i++){
   const start=-(i%3)*170
   for(let x=start;x<1024;x+=512){
    c.fillStyle='hsl(31,40%,'+(58+random()*14)+'%)';c.fillRect(x,i*32,511,31)
    for(let j=0;j<85;j++){
     c.fillStyle=j%2?'#fff3be19':'#5c320f14'
     c.fillRect(x+random()*355,i*32+random()*31,random()*154,1)
    }
   }
  }
 })
 oak.wrapS=oak.wrapT=T.RepeatWrapping;oak.repeat.set(3,5)
 const floor=new T.MeshStandardMaterial({map:oak,roughness:.68})
 box(0,-.1,-1.5,16,.2,27,floor)
 box(0,3.58,9,16,.34,6,floor)
 box(0,8.58,-1.5,22,.16,27,wall)
 box(0,4.25,12.1,16.3,8.5,.2,wall)
 box(-8.1,4.25,-1.5,.2,8.5,27,wall)
 box(0,4.25,-15.1,16,8.5,.2,ink)
 // Diffuse contact shadows keep the display bases and feet grounded.
 const blob=canvas(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#151005aa');g.addColorStop(.62,'#15100542');g.addColorStop(1,'#15100500')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const shade=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false})
 const plane=new T.PlaneGeometry()
 function shadow(x,y,z,w,d,angle=0){
  const m=mesh(plane,shade,x,y+.009,z);m.scale.set(w,d,1);m.rotation.set(-Math.PI/2,angle,0,'YXZ')
 }
 function specimen(key,x,y,z,size,yaw){
  if(!models.has(key))models.set(key,animal(key))
  const a=models.get(key).clone()
  a.position.set(x,y,z);a.rotation.y=yaw;a.scale.setScalar(size);scene.add(a)
  const imported=['elephant','antelope','zebra'].includes(key)
  shadow(x,y,z,size*.64,size*1.17,yaw+(imported?0:Math.PI/2))
  return a
 }
 function podium(x,z,r,h,key,size,yaw){
  post(x,h/2,z,r*.46,h,white);post(x,h-.075,z,r,.15,white)
  post(x,.045,z,r*.78,.09,white);shadow(x,0,z,r*2.6,r*2.6)
  obstacles.push([x,z,r+.19,r+.19,0])
  specimen(key,x,h,z,size,yaw)
 }
 scene.add(new T.HemisphereLight(0xfffcf7,0xe3d5cd,1.72))
 const day=new T.DirectionalLight(0xfff3dd,1.57);day.position.set(-6,10,5);scene.add(day)
 for(let z of [-7,-1,5,10]){
  for(let x of [-4.4,0,4.4]){
   const ring=mesh(new T.TorusGeometry(1.26,.048,8,58),glow,x,7.5,z)
   ring.rotation.x=Math.PI/2
   for(let s of [-1,1])post(x+s,8,z,.009,1,ink)
  }
  box(0,8.29,z,16,.28,.16,white)
 }
 for(let x of [-7.7,7.7])for(let z of [-9.8,-5.9,-2,2,5.91,10]){
  post(x,4.25,z,.109,8.5,ink);post(x,.2,z,.155,.4,ink)
 }
 for(let z of [-7.84,-3.95,0,3.95,8]){
  box(-7.97,5.38,z,.075,4.2,3.28,white)
  box(-7.91,5.38,z,.045,3.98,3.06,new T.MeshBasicMaterial({color:0xe3eff3}))
  for(let dy of [-1,0,1])box(-7.86,5.38+dy,z,.07,.055,3.14,white)
  box(-7.86,5.38,z,.07,4,.059,white)
 }
 // The linked islands of the first room.
 panel(-7.93,1.92,.05,3.69,Math.PI/2,'MUZOO   /   PLAN B     01','Le grand bain','Espèces     •     Gènes     •     Milieux')
 panel(7.85,2.02,1.5,4,-Math.PI/2,'BIODIVERSITÉ','Tout est lié','Un milieu change, tout un réseau réagit.')
 box(-.55,.54,-.42,5.68,.24,3.04,white)
 obstacles.push([-.55,-.42,3.09,1.78,0])
 for(const x of [-2.5,1.4])for(const z of [-1.41,.57])post(x,.23,z,.26,.46,white)
 shadow(-.55,0,-.42,7.7,4.6)
 specimen('elephant',-.58,.66,-.42,4.98,-1.14)
 podium(4.5,-1.04,1.28,1.02,'antelope',1.95,-.8)
 podium(-5.49,-2.56,1.17,1.13,'deer',.86,-.41)
 podium(3.98,2.12,.72,.84,'mallard',.69,.34)
 podium(-4.68,2.34,.74,.78,'rabbit',.62,-.5)
 for(const [x,z,y] of [[4.5,-1.04,.6],[-5.49,-2.56,.8],[3.98,2.12,.54],[-4.68,2.34,.47]]){
  const p=[x*.66,.31,z*.66]
  pipe([x,y,z],p,.11,white);pipe(p,[x*.32,.31,z*.32],.11,white)
 }
 panel(-.55,.543,1.112,1.36,0,'01    /    MAMMIFÈRES','Éléphant','Ordre des proboscidiens')

 // Stage of the former Ancien-Stand.
 box(0,3.8,-14.85,16,8,.2,0x112229)
 box(0,.32,-12.35,16,.64,5.3,ink)
 box(0,.65,-12.35,16,.07,5.3,0x506163)
 for(let s of [-1,1]){
  for(let i=0;i<12;i++)post(s*(6.67+i*.115),3.9,-10.23+.08*Math.cos(i),.147,7.8,i%2?0x673431:0x8d473b)
  box(s*7,6.76,-10.23,2,.38,.55,ink)
 }
 box(0,6.87,-10.26,16,.5,.66,ink)
 panel(0,4.67,-14.721,5.7,0,'PLAN B   /   02','Le show','Combien en reste-t-il dans la lumière ?')
 const dimmed=[],lamps=[]
 const cast=[
  ['reindeer',-4.73,1.19,-.52],['zebra',-1.99,2.84,.92],['goat',.58,1.19,-.7],['donkey',3.93,1.14,-.44],
  ['boar',-4.68,.83,.22],['raccoon',-3.18,.93,-.54],['lynx',-1.24,1.24,-.54],['grouse',.23,.96,.3],
  ['otter',1.76,1.13,-.43],['hen',3.22,.6,-.25],['deer',4.64,.79,2.58]
 ]
 for(let [j,[key,x,size,yaw]] of cast.entries()){
  const back=j<4,h=back?1.52:.91,z=back?-12.93:-10.7
  post(x,(h+.68)/2,z,Math.max(size*.53,back?1.12:.72),h-.68,0x354a4a)
  const figure=specimen(key,x,h,z,size,yaw)
  if(![0,6,8,10].includes(j)){
   figure.material=figure.material.clone()
   dimmed.push(figure.material)
  }
 }
 let dark=false
 for(let i=0;i<5;i++){
  const x=(i-2)*2.55
  const bulb=new T.PointLight(i%2?0x98dbff:0xffbd75,28,6.6)
  bulb.position.set(x,4.6,-10.1);scene.add(bulb);lamps.push(bulb)
  post(x,6.42,-10.18,.19,.55,ink);post(x,6.12,-10.18,.14,.05,glow)
  box(x,.65,-9.685,2.19,.032,.04,glow)
 }
 // Side gallery. Open on the ground floor at the stage and upstairs at the balcony.
 box(8,4.25,-12.4,.24,8.5,5.2,wall)
 box(8,5.86,-8.33,.24,5.28,2.94,wall)
 box(8,4.25,.12,.24,8.5,14,wall)
 box(8,1.86,9.56,.24,3.72,4.88,wall)
 box(9.58,7.95,-1.62,2.91,.18,16.15,ink)
 box(11.06,4,-.43,.18,8.5,20.6,ink)
 box(9.51,4,-9.78,3.02,8,.18,ink)
 box(9.5,-.1,-5.35,3,.2,8.7,ink)
 box(9.5,3.65,8.15,3,.2,3.3,ink)
 box(9.5,5.87,9.89,3.04,4.26,.18,ink)
 panel(7.858,3.77,-8.3,2.58,-Math.PI/2,'PLAN B   /   03','La traversée','Vers la mezzanine    →')
 const ages=[['Ordovicien','444'],['Dévonien','372 à 359'],['Permien','252'],['Trias','201'],['Crétacé','66']]
 for(let [i,[age,my]] of ages.entries()){
  const z=-8.44+i*1.56
  panel(10.948,1.53,z,1.43,-Math.PI/2,'EXTINCTION   /   0'+(i+1),age,'Il y a '+my+' millions d’années','#242328')
  box(10.94,.84,z,.032,.037,1.58,vermilion)
  box(9.53,.015,z,2.86,.018,.036,glow)
  box(9.53,3.6,z,2.86,.17,1.57,ink);box(9.53,3.48,z,2.86,.13,.11,ink);box(9.53,3.4,z,1.76,.04,.045,glow)
 }
 panel(8.146,1.59,-4.58,3.38,Math.PI/2,'AUJOURD’HUI','Et maintenant ?','Pollution, climat, disparition des habitats…')
 for(let i=0;i<22;i++){
  const h=3.75*(i+1)/22,z=-1+7.5*(i+.5)/22
  box(9.51,h-.106,z,3,.212,7.5/22,0x485253)
  box(9.51,h,z-.157,2.81,.018,.029,glow)
 }
 for(const x of [8.32,10.79])pipe([x,1,-1],[x,4.75,6.5],.041,vermilion)
 panel(9.53,5.49,9.785,2.45,Math.PI,'PLAN B    /    04','La mezzanine','Collections    →')
 // Upper walkway, collection cases and benches.
 for(let i=0;i<=44;i++)post(-7.84+i*.356,4.28,6.08,.021,1.08,ink)
 box(0,4.85,6.08,15.93,.082,.09,ink)
 box(0,3.68,5.986,16,.32,.055,slate)
 panel(0,2.03,11.96,3.62,Math.PI,'MUZOO    /    ENTRÉE','Plan B','Le vivant et la biodiversité')
 panel(-3.56,6.66,11.96,3.31,Math.PI,'PLAN B   /   04','Jura vivant','Les collections du musée')
 panel(4.25,5.64,11.96,3.42,Math.PI,'À VOUS DE JOUER','Mon engagement','Quel geste pour le vivant, demain ?','#833d28')
 for(const [i,key] of ['lynx','mallard','grouse','otter'].entries()){
  const x=-6.35+i*2.13
  box(x,4.13,10.94,1.96,.76,1.19,slate)
  box(x,4.54,10.94,1.96,.065,1.19,white)
  box(x,5.11,10.94,1.96,1.11,1.19,glass)
  box(x,5.705,10.94,1.96,.079,1.19,ink)
  for(let s of [-1,1])post(x+s*.963,5.11,10.36,.016,1.11,ink)
  specimen(key,x,4.57,10.94,[1.18,1.03,.89,.98][i],Math.PI+.32)
  panel(x,4.18,10.335,.97,Math.PI,'FAUNE   /   0'+(i+1),['Lynx','Colvert','Grand tétras','Loutre'][i])
  obstacles.push([x,10.94,1.2,.8,1])
 }
 for(let x of [-4.49,4.39]){
  post(x,3.99,8.62,.56,.49,vermilion);shadow(x,3.75,8.62,1.6,1.6)
  obstacles.push([x,8.62,.8,.8,1])
 }
 // Wayfinding in the lower foyer.
 panel(-5.2,1.66,11.95,3.03,Math.PI,'MUZOO    /    PARC','Vivarium','Bouton Vivarium pour entrer')
 for(let i=0;i<4;i++){
  box(4.2+i*.7,1.44,11.88,.62,2.88,.15,slate)
  box(4.2+i*.7,1.85,11.79,.48,1.68,.04,glass)
 }
 box(5.25,3.06,11.89,2.89,.3,.18,ink)
 panel(5.25,3.09,11.75,.92,Math.PI,'MUZOO','Sortie')
 // Batch architectural pieces without merging the individual specimens.
 for(const geo of [boxGeo,tubeGeo]){
  const batches=new Map()
  for(const m of scene.children)if(m.geometry===geo&&!m.material.transparent){
   if(!batches.has(m.material))batches.set(m.material,[])
   batches.get(m.material).push(m)
  }
  for(const [mat,list] of batches)if(list.length>1){
   const batch=new T.InstancedMesh(geo,mat,list.length)
   list.forEach((m,i)=>{m.updateMatrix();batch.setMatrixAt(i,m.matrix);scene.remove(m)})
   scene.add(batch)
  }
 }
 function navigate(i){
  const [,,x,z,yaw,pitch]=tour[i]
  camera.position.set(x,1.65+(i===3?3.75:0),z)
  camera.rotation.set(pitch,yaw,0,'YXZ');camera.fov=62
 }
 const walk=(dx,dz)=>museumStep(camera.position,obstacles,dx,dz)
 function toggle(){
  dark=!dark
  for(const m of dimmed)m.color.setScalar(dark?.017:1)
  return dark
 }
 function animate(t){
  lamps.forEach((l,j)=>l.intensity=(dark?2:28)*(1+.26*Math.sin(t*1.38+j)))
 }
 return {scene,camera,walk,navigate,toggle,animate,get dark(){return dark}}
}
