const [pens,zpaths]=ZOO_DATA
const animalPages='lynx cygne-tubercule cerf-elaphe mouton-douessant-ouessantschaf-ouessant-sheep bouquetin alpaga mouflon-de-corse renne grand-tetras daim sanglier ane chevre-naine lapin cochon-dinde oie-de-toulouse canard-de-pomeranie loutre-deurope loutre-cendree grand-duc-deurope chien-viverrin raton-laveur cheveche-dathena'.split(' ')
// Index du tracé, espèce, sujet, position, point de vue sur l'allée, champ, indication.
const stops=[
[9,"Lynx d’Europe","lynx",135,408,132,403,26,"Observe les pinceaux noirs au bout des oreilles et la courte queue du félin."],
[91,"Canards et cygnes","swan",111,377,119,376,22,"Compare le long cou du cygne tuberculé à la silhouette du colvert. Le bassin est reconstitué."],
[35,"Cerfs élaphes","deer",129,368,120,368,32,"Les bois ramifiés du mâle se détachent sur la lisière du parc."],
[90,"Moutons d’Ouessant","sheep",190,335,190,341,20,"Cherche les cornes enroulées du bélier sous sa laine sombre. La limite de ce pré est indicative."],
[18,"Bouquetins des Alpes","ibex",207,346,207,338,24,"Les cornes recourbées vers le dos permettent de distinguer le bouquetin du mouflon."],
[20,"Alpagas","alpaca",210,381,216,381,28,"Observe la laine épaisse et le profil du cou de cet animal des Andes."],
[28,"Mouflons de Corse","ram",211,398,213,402,30,"Regarde les cornes du mâle qui forment une boucle de chaque côté de sa tête."],
[39,"Rennes","reindeer",205,416,205,409,32,"Le pelage clair du cou contraste avec les flancs plus sombres."],
[24,"Grands tétras","grouse",188.9,422,186,422,32,"Observe la queue en éventail et le sourcil rouge du mâle."],
[71,"Daims d’Europe","fallow",256,389,262,387,29,"Repère les taches claires du pelage estival et les extrémités aplaties des bois."],
[72,"Sangliers d’Eurasie","boar",279,416,284,414,27,"Cherche le groin allongé et les rayures du marcassin."],
[58,"Enclos de contact · ânes","donkey",291,404,287,404,42,"Les longues oreilles et la crinière courte distinguent l’âne du cheval."],
[58,"Chèvres naines","goat",281,397,278,398,35,"L’enclos de contact accueille aussi des chèvres. Observe leurs petites cornes."],
[49,"Lapins domestiques","rabbit",232,382,232,387,13,"Les longues oreilles se repèrent au ras de l’herbe, près de l’abri."],
[26,"Cochons d’Inde","cavy",220,379,216,379,13,"Regarde le museau arrondi et les oreilles courtes de ces petits rongeurs."],
[25,"Oies et poules","goose",222,369,221,365,26,"Compare le bec plat de l’oie avec le bec court des poules de la basse-cour."],
[27,"Canards de Poméranie","duck",237,372,242,372,15,"Cherche le plastron blanc sur le plumage sombre."],
[61,"Loutres d’Europe","otter",249,366,242,366,15,"Suis le sillage de la loutre et observe sa queue quand elle plonge. Le bassin est reconstitué."],
[78,"Loutres cendrées","smallotter",268.5,372,263,371,16,"Cette espèce asiatique a un museau clair et de petites griffes. La forme du bassin est indicative."],
[65,"Grand-duc d’Europe","owl",243,352,242,357,21,"Les deux aigrettes au sommet de la tête donnent au grand-duc sa silhouette caractéristique."],
[67,"Chiens viverrins","dog",238,344,231,344,17,"Ce canidé porte un masque sombre, comme son voisin le raton laveur."],
[67,"Ratons laveurs","raccoon",265,335,265,329,18,"Cherche les anneaux noirs de la queue pour le distinguer du chien viverrin."],
[68,"Chevêche d’Athéna","littleowl",266,304,269,299,14,"Près du Replat du Dahu, cette petite chouette se reconnaît à ses yeux jaunes."]
]
let zooIndex=-1,zooActive=false,zroot,zMat,zMotion=[],ztime=0,zLast=0,zButtons=[],zMapDots=[],zClose=true
function isInPen(x,z,poly){
 let yes=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  let [a,b]=poly[i],[c,d]=poly[j]
  if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes
 }return yes
}
let ballGeo,rodGeo
function shapeBatch(){
 const ps=[],ns=[],cs=[],ids=[],mat=new T.Matrix4(),rot=new T.Quaternion(),v=new V,ax=new V(0,1,0),norm=new T.Matrix3()
 function part(g,p,q,size,color){
  let off=ps.length/3
  mat.compose(p,q,size);norm.getNormalMatrix(mat)
  let r=(color>>16)/255,b=(color&255)/255,a=((color>>8)&255)/255
  for(let i=0;i<g.attributes.position.count;i++){
   v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(mat);ps.push(v.x,v.y,v.z)
   v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(norm);ns.push(v.x,v.y,v.z)
   cs.push(r,a,b)
  }
  for(let i of g.index.array)ids.push(i+off)
 }
 function egg(x,y,z,w,h,d,color,angle=0){part(ballGeo,new V(x,y,z),rot.setFromAxisAngle(new V(0,0,1),angle),new V(w,h,d),color)}
 function rod(x,y,z,a,b,c,width,color){
  let delta=new V(a-x,b-y,c-z),len=delta.length()
  if(len>.0001)part(rodGeo,new V((x+a)/2,(y+b)/2,(z+c)/2),rot.setFromUnitVectors(ax,delta.normalize()),new V(width,len,width),color)
 }
 function mesh(parent){
  if(!ps.length)return
  let obj=new T.Mesh(geom({position:[ps,3],normal:[ns,3],tone:[cs,3]},ids),zMat)
  obj.layers.enable(1);parent.add(obj);return obj
 }
 return {egg,rod,mesh}
}
function zooScene(){
 for(let j=0;j<3251;j++){
  let z=j*4-8000;if(z> -341||z< -390)continue
  for(let i=1500;i<1600;i++){
   let x=i*4-6000
   for(let [ax,az,w,d] of [[105,-374,14,12],[251,-368,6,4.5],[268,-374.5,4,4],[267,-359,5,4]]){
    let r=dist((x-ax)/w,(z-az)/d),idx=j*3001+i
    if(r<1.3){let blend=clamp((1.3-r)*2,0,1);dem[idx]=Math.round(dem[idx]*(1-blend)+20*height(ax,az)*blend)}
   }
  }
 }
 ballGeo=new T.SphereGeometry(1,12,8);rodGeo=new T.CylinderGeometry(1,1,1,7)
 zroot=new T.Group();scene.add(zroot)
 zMat=shader(`varying vec3 coat,N;
 void main(){
 vec3 n=normalize(N);float d=distance(cameraPosition,p);
 if(d<closeCut)discard;
 float a=shading(p,.00016);
 float key=max(dot(n,sun),0.);
 float fleck=texture2D(tex,vec2(p.x+p.z*.3,p.y-p.z*.5)*.38).r;
 float fur=texture2D(tex,vec2(p.x+p.z*.53,p.y*.61)*.12).g;
 vec3 col=coat*(.89+fleck*.15+fur*.090)*(vec3(.70,.75,.79)+key*vec3(.43,.38,.32)+.18*n.y);
 col*=mix(vec3(.75,.806,.87),vec3(1.),a);
 col+=.067*pow(1.-max(0.,dot(n,normalize(cameraPosition-p))),3.)*max(n.y,0.);
 gl_FragColor=vec4(atmosphere(col,d),1.);
 }`,`attribute vec3 tone; varying vec3 p,coat,N;void main(){p=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;coat=tone;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`)
 let b=shapeBatch(),edges=new Set()
 for(let j=0;j<115;j++){
  let x=80+rand()*224,z=-447+rand()*122
  if(nearPool(x,z,1)||stops.some(p=>dist(p[3]-x,p[4]+z)<8||dist(p[5]-x,p[6]+z)<4)||nearby(x,z,2).length||blocked(x,z))continue
  zooRocks.push([x,z,.2]);let y=height(x,z),h=6+rand()*7
  b.rod(x,y-.4,z,x,y+.78*h,z,.13,0x574332)
  for(let k=0;k<8;k++)b.egg(x+rand()*3-1.5,y+h*.65+rand()*3,z+rand()*3-1.5,1.4,1.9,1.45,[0x3d632e,0x536d34,0x617c38,0x769243][k%4])
 }
 for(let [key,poly] of Object.entries(pens)){
  let id=+key;if(id===91)continue
  let tall=[65,68,69,24,9,67,63].includes(id),low=[25,26,27,49,90].includes(id),h=tall?2.76:low?.85:1.45
  for(let i=1;i<poly.length;i++){
   let [x,z]=poly[i-1],[xx,zz]=poly[i],len=dist(xx-x,zz-z),count=Math.ceil(len/2.75)
   let code=[poly[i-1].join(),poly[i].join()].sort().join('|')
   if(edges.has(code))continue;edges.add(code)
   for(let j=0;j<count;j++){
    let a=x+(xx-x)*j/count,c=z+(zz-z)*j/count,y=height(a,c),u=a+(xx-x)/count,v=c+(zz-z)/count,w=height(u,v)
    b.rod(a,y-.29,c,a,y+h+.099,c,.058,0x735639)
    for(let f of [h,.22])b.rod(a,y+f,c,u,w+f,v,.038,0x846749)
    for(let f=.47;f<h-.09;f+=.28)b.rod(a,y+f,c,u,w+f,v,.008,0x49534b)
    if(tall)for(let k=1;k<9;k++){let f=k/9;b.rod(a+(u-a)*f,y+(w-y)*f,c+(v-c)*f,a+(u-a)*f,y+(w-y)*f+h,c+(v-c)*f,.006,0x414b47)}
   }
  }
  let xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1])
  for(let i=0;i<Math.min(230,(Math.max(...xs)-Math.min(...xs))*(Math.max(...zs)-Math.min(...zs))*.65);i++){
   let x=Math.min(...xs)+rand()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+rand()*(Math.max(...zs)-Math.min(...zs))
   if(nearPool(x,z)||!isInPen(x,z,poly)||stops.some(p=>dist(x-p[3],z+p[4])<2.3))continue
   let y=height(x,z)
   if(rand()<.14){
    let t=rand()*.45+.21
    zooRocks.push([x,z,t]);b.egg(x,y,z,t,t*.64,t*.81,rand()>.4?0x8f8b79:0x6f823e,rand()*.45)
   }else{
    let l=.085+rand()*.17
    for(let r=-1;r<=1;r++)b.rod(x,y-.035,z,x+r*l*.57,y+l,z+l*(rand()-.5),.014,rand()>.4?0x748339:0x9aa651)
   }
  }
 }
 for(let [a,c,w,h] of [[201,357,3.5,2],[137,414,1.2,.85],[141,411,1.3,1],[205,354,2,1.45],[211,354,1.8,1],[291,397,1,.75]]){
  for(let j=0;j<8;j++){
   let x=a+w*(rand()-.5)*2,z=-c+w*(rand()-.5)*2,y=height(x,z)
   zooRocks.push([x,z,w*.81]);b.egg(x,y,z,w*.7,h*(.45+rand()),w*.8,rand()>.5?0x928977:0x716d62,rand()-.5)
  }
 }
 for(let [x,z] of [[131,-411],[243,-343],[258,-340],[269,-368],[142,-372],[160,-380],[200,-400],[286,-402],[192,-359]]){
  for(let i=0;i<=7;i++)zooRocks.push([x+i*.4,z-i/7,.23]);b.rod(x,height(x,z)+.14,z,x+2.8,height(x+2.8,z-1)+.18,z-1,.165,0x6a492c)
 }
 b.mesh(zroot)
 for(let [id,name,type,x,c,ax,az] of stops){
  let a=Math.atan2(az-c,ax-x)
  if(type==='smallotter')a=-1.85
  animal(type,x,-c,a+1.02,1,false,id)
 }
 for(let [type,x,z,a,s] of [['lynx',142,416,1,.87],['deer',134,371,.5,.79],['deer',168,396,-.3,1],['alpaca',205,380,1.4,.92],['donkey',286,400,.5,.84],['ibex',212,347,1,.72],['reindeer',230,412,.6,.87],['goat',285,398,-1.9,.82],['ram',206,397,-1,.88],['boar',278,415,-.4,.58],['boar',278.8,414.8,-.4,.52],['fallow',254,391,-.5,.71],['sheep',188,334,1,.87],['sheep',191,333,2,.8],['raccoon',262,337,1.2,.94],['dog',240,345,2.1,.92],['otter',267,357,.7,1],['smallotter',270,372,2,.88],['hen',220,370,-.7,1],['hen',221,369.6,1.8,.87],['mallard',112,376,-1,1],['mallard',111,378,.5,1],['duck',236,372.45,1,.9],['rabbit',231.48,382,.7,.92],['rabbit',232.5,381.7,-.7,.78],['cavy',220.54,378.54,.1,.94],['cavy',220.21,379.46,1,.91]]){
  animal(type,x,-z,a,s,s<.8)
 }
 buildPools()
}
function habitat(c,x,z){
 if(dist(x-205,z+369)>440)return
 c.save()
 for(let [id,poly] of Object.entries(pens)){
  c.beginPath();for(let p of poly)c.lineTo(...p);c.closePath()
  c.fillStyle=[61,60,78,67,9,65,68,49,26].includes(+id)?'#857450':+id==91?'#428688':'#788444'
  c.fill();c.save();c.clip()
  let px=poly[0][0],pz=poly[0][1]
  for(let i=0;i<60;i++){
   c.fillStyle=i%2?'#414b2f22':'#f7d8791f';c.beginPath();c.arc(px+Math.sin(i*3.7)*30,pz+Math.cos(i*1.52)*30,1+(i%5),0,pi*2);c.fill()
  }c.restore()
 }
 for(let {x,z,w,r:d} of otterPools){
  c.fillStyle='#46999a';c.lineWidth=.41;c.strokeStyle='#aaa189';c.beginPath();c.ellipse(x,z,w,d,.19,0,pi*2);c.stroke();c.fill()
 }
 c.restore()
}
function zooStop(i,close=true){
 if(indoors)leaveRoom()
 zooActive=true;zClose=close;zooIndex=(i+stops.length)%stops.length
 let [id,n,type,x,c,a,b,f,tip]=stops[zooIndex],z=-c
 $('zlist').close();$('find').close();$('atlas').close();$('notice').hidden=true
 select(null);mode(true);document.body.classList.add('zoo')
 let sz={deer:1.25,ibex:.96,ram:.78,reindeer:1.15,alpaca:1.1,donkey:1.01,goat:.52,lynx:.56,fallow:.93,boar:.57,owl:1.72,littleowl:1.55,grouse:.43,goose:.51,swan:.6,sheep:.57,otter:.23,smallotter:.2,cavy:.13,rabbit:.19,duck:.205}[type]||.28
 const animal=zMotion[zooIndex]
 follow=close
 if(close){
  focusDistance=animal.pool?animal.scale*3.45:animal.scale*(large(type)?4.85:flying(type)?1.64:type==='swan'?2.85:bird(type)?2.09:2.48)
  camera.fov=Math.min(102,2*Math.atan(Math.tan(.433)*Math.max(1,1.19/camera.aspect))*180/pi)
  followAnimal(true)
 }else{
  ;[X,Z]=safe(a,-b);altitude=1.72;camera.fov=55
  eye=height(X,Z)+altitude;yaw=Math.atan2(animal.x-X,Z-animal.z)
  pitch=Math.atan2(animal.group.position.y+sz-eye,dist(animal.x-X,animal.z-Z))
 }
 camera.updateProjectionMatrix();dirty=true
 $('zcount').textContent='MUZOO   ·   '+String(zooIndex+1).padStart(2,'0')+' / '+stops.length
 $('zname').textContent=n;$('ztip').textContent=tip
 $('zzoom').textContent=close?'Depuis l’allée':'Gros plan'
 $('zofficial').href='https://muzoo.ch/animal/'+animalPages[zooIndex]+'/'
 $('zname').title='Centrer le regard sur '+n
 $('zprogress').style.width=(zooIndex+1)*100/stops.length+'%'
}
function exitZoo(){
 if(indoors)leaveRoom()
 if(!zooActive)return
 follow=false;U.closeCut.value=0;zooActive=false;document.body.classList.remove('zoo')
 camera.fov=61;camera.updateProjectionMatrix();altitude=walking?1.72:altitude;dirty=true
}
function zooMap(){
 let el=$('zplan'),c=el.getContext('2d')
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#dce5cc';c.fillRect(0,0,1200,735)
 c.save();c.scale(4.5,4.5);c.translate(-70,449)
 for(let [id,p] of Object.entries(pens)){
  c.beginPath();for(let pt of p)c.lineTo(...pt);c.closePath();c.fillStyle=id==91?'#69afbc':'#91b581';c.fill();c.strokeStyle='#52775a';c.lineWidth=.42;c.stroke()
 }
 c.beginPath();for(let p of zpaths){c.moveTo(...p[0]);for(let a of p)c.lineTo(...a)}c.strokeStyle='#fff9e6';c.lineWidth=2.3;c.stroke();c.restore()
 zMapDots=[]
 for(let i=0;i<stops.length;i++){
  let x=(zMotion[i].x-70)*4.5,y=(449+zMotion[i].z)*4.5
  for(let j=0;j<16;j++){
   let t=zMapDots.find(([a,b])=>dist(x-a,y-b)<47)
   if(!t)break
   x+=Math.sign(x-t[0]||1)*7;y+=Math.sign(y-t[1]||1)*7
  }
  zMapDots.push([x,y]);c.beginPath();c.arc(x,y,20,0,7);c.fillStyle=i===zooIndex?'#cb482c':'#143b38';c.fill();c.strokeStyle='white';c.lineWidth=2;c.stroke();c.fillStyle='white';c.textAlign='center';c.font='bold 22px Segoe UI';c.fillText(i+1,x,y+8)
 }
 c.fillStyle='#264234';c.font='bold 21px Segoe UI';c.textAlign='left';c.fillText('N ↑',24,45);c.fillText('Replat du Dahu',970,706)
 if(zooIndex>=0)zButtons[zooIndex].scrollIntoView({block:'nearest'})
}
function zooUI(){
 $('zcount').insertAdjacentHTML('afterend','<a id="zofficial" target="_blank" rel="noopener">Fiche MUZOO ↗</a>')
 $('zoo').onclick=()=>zooStop(zooIndex<0?0:zooIndex)
 $('znext').onclick=()=>zooStop(zooIndex+1);$('zprev').onclick=()=>zooStop(zooIndex-1)
 $('zzoom').onclick=()=>zooStop(zooIndex,!zClose);$('zname').onclick=()=>zooStop(zooIndex,zClose)
 $('zexit').onclick=()=>{zooStop(zooIndex,false);exitZoo()}
 $('zall').onclick=()=>{$('zlist').showModal();zooMap()}
 $('zplan').onclick=e=>{let c=e.currentTarget;let i=zMapDots.findIndex(([x,y])=>dist(x-e.offsetX/c.clientWidth*1200,y-e.offsetY/c.clientHeight*735)<28);if(i>=0)zooStop(i)}
 stops.forEach((p,i)=>{
  let el=document.createElement('button');el.textContent=(i+1)+' · '+p[1];el.onclick=()=>zooStop(i);$('zitems').append(el);zButtons.push(el)
 })
 connectRoom()
}

