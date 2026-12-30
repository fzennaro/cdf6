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
[61,"Loutres d’Europe","otter",249,366,242,366,15,"Repère la longue queue effilée, dans le prolongement du corps. Le bassin est reconstitué."],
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
function animal(type,x,z,ang,scale=1,juvenile=false){
 let group=new T.Group();zroot.add(group)
 let body=shapeBatch(),head=shapeBatch(),{egg:e,rod:r}=body,{egg:h,rod:l}=head
 const dark=0x241d1c,cream=0xf2e6cd,tan=0xb58658,ash=0x796d60,white=0xfaf4e5,black=0x1d1d20,leg=0x4b372c
 let offset=0,pivot=[0,0,0],bird=false
 const eyes=(a,b,c,r=.022,col=black)=>{for(let s of [-1,1]){h(a,b,s*c,r,r*1.1,r,col);h(a+r*.55,b+r*.48,s*(c+r*.68),r*.28,r*.28,r*.28,white)}}
 if(['deer','fallow','ram','ibex','reindeer','sheep','donkey','goat','alpaca','boar'].includes(type)){
  let buck=['deer','fallow','reindeer'].includes(type),ram=type=='ram'||type=='sheep',alp=type=='alpaca',hog=type=='boar',ass=type=='donkey',creamNeck=alp||type=='reindeer'
  let color={deer:0x9a5733,fallow:0xb77243,ram:0x85492b,ibex:0x947151,reindeer:0x766253,sheep:0x473d36,donkey:0x898077,goat:0xd0a46c,alpaca:0xe9d0ab,boar:0x544239}[type]
  scale*=({deer:1.12,fallow:.87,ram:.74,ibex:.85,reindeer:1.03,sheep:.56,donkey:1,goat:.52,alpaca:.88,boar:.86}[type])
  let y=hog?.67:1
  e(0,y,0,.76,.35,.295,color);e(-.5,y,0,.34,.37,.305,color);e(.49,y+.025,0,.326,.366,.30,color)
  if(hog){e(.29,y+.23,0,.59,.26,.235,0x453932,.06);if(juvenile)for(let s of [-1,1])for(let j=0;j<3;j++)e(-.1,y+j*.085,s*(.294-j*.018),.54,.02,.022,tan)}
  if(type=='sheep'||alp)for(let i=0;i<60;i++){let a=rand()*pi*2;e(rand()*1.23-.61,y+.27*Math.sin(a),.21*Math.cos(a),.19,.15,.15,color)}
  if(type=='fallow'||juvenile&&buck)for(let i=0;i<45;i++)for(let s of [-1,1]){
   let u=rand()*.78-.39,v=rand()*.22,w=.294*Math.sqrt(Math.max(0,1-u*u/.5776-v*v/.1225))
   e(u,y+v,s*w,.03,.026,.008,cream)
  }
  if(type=='ram')for(let s of [-1,1])e(-.08,y+.02,s*.27,.24,.16,.047,cream)
  for(let s of [-1,1]){
   for(let j of [-1,1]){
    let a=.51*j+s*.045,b=s*.17,t=a+(j<0?-.135:.028)
    e(a,y-.15,b,.166,.27,.117,color)
    r(a,y-.24,b,t,y*.37,b,.068,color);r(t,y*.37,b,a,y*.09,b,.044,leg)
    e(a+.025,.057,b,.092,.065,.06,dark)
   }
  }
  e(-.802,y+.08,0,.095,.19,.09,ass?dark:cream,.3)
  if(ass){r(-.8,y,0,-.94,.5,0,.026,leg);e(-.94,.45,0,.06,.16,.05,dark)}
  let hx=hog?.93:alp?.73:.92,hy=hog?.65:alp?2.04:ass?1.53:1.54
  if(!hog){r(.5,1.054,0,hx-.07,hy,0,alp?.155:.188,creamNeck?cream:color);e(.625,1.225,0,.265,.34,.23,creamNeck?cream:color,-.46)}
  pivot=[hx-.11,hy-.09,0]
  h(hx,hy,0,hog?.28:.228,.192,.17,color)
  h(hx+.19,hy-.088,0,alp?.14:hog?.265:.212,.13,.122,ass||alp?cream:color,-.32)
  h(hx+(alp?.284:hog?.432:.36),hy-.144,0,.07,.072,.099,hog?0x997264:dark)
  eyes(hx+.105,hy+.034,.141,.027)
  for(let s of [-1,1]){
   h(hx-.095,hy+(ass?.302:.17),s*.122,.058,ass?.236:.12,.052,color,.29)
   h(hx-.065,hy+(ass?.316:.19),s*.146,.033,ass?.157:.063,.025,leg,.29)
   if(juvenile)continue
   if(buck){
    let ox=hx,oy=hy+.14,oz=s*.085
    for(let j=0;j<5;j++){
     let nx=ox-.092+j*.011,ny=oy+.155,nz=oz+s*(.11-j*.022)
     l(ox,oy,oz,nx,ny,nz,.036-j*.004,0x705137)
     if(j>0)l(ox,oy,oz,ox+.12,oy+.21,oz+s*.045,.017,0xb29875)
     if(type=='fallow'&&j==3)h(nx,ny,nz,.124,.19,.025,0x977753,.3)
     ox=nx;oy=ny;oz=nz
    }
   }else if(ram||type=='ibex'||type=='goat'){
    let a=hx,b=hy+.14,z=s*.115
    for(let j=1;j<=13;j++){
     let t=j/13,angle=ram?t*5.1:t*1.35,rad=ram?.205:type=='goat'?.45:.82
     let u=hx+rad*(Math.cos(angle)-1),v=hy+.14+rad*Math.sin(angle),w=s*(.115+.17*t)
     l(a,b,z,u,v,w,.071*(1-.82*t),j%2?0x70533a:0x907052);a=u;b=v;z=w
    }
   }
  }
 }else if(['owl','littleowl','grouse','swan','duck','goose','hen','mallard'].includes(type)){
  bird=true
  let owl=type.includes('owl'),swan=type=='swan',grouse=type=='grouse',hen=type=='hen',goose=type=='goose'
  let c=owl?0x886343:swan||goose?white:grouse?0x233639:hen?0xba6233:type=='mallard'?0x8b8175:0x32484b
  scale*=swan?1.5:goose?1.15:type=='littleowl'?.49:owl?.96:.81
  if(owl){
   offset=1.35;let y=height(x,z)
   let b=shapeBatch();b.rod(x,y-.3,z,x,y+1.35,z,.069,leg);b.rod(x-.58,y+1.35,z,x+.58,y+1.35,z,.046,0x755033);b.mesh(zroot)
   e(0,.267,0,.166,.26,.169,c);e(.11,.265,0,.078,.175,.134,0xe6c598)
   h(.029,.497,0,.18,.17,.192,c)
   for(let s of [-1,1]){
    h(.15,.514,.087*s,.067,.107,.093,0xe0bb88)
    h(.205,.531,.087*s,.029,.049,.051,black)
    h(.23,.53,.087*s,.014,.031,.03,0xffb02d)
    h(.244,.531,.087*s,.01,.021,.019,black)
    if(type=='owl')h(.01,.647,s*.128,.038,.105,.04,c,.48)
    e(-.055,.25,s*.136,.127,.205,.065,0x543d2c,-.24)
    for(let k=0;k<5;k++)e(.182,.18+k*.04,s*.052,.009,.024,.012,leg)
   }h(.207,.457,0,.039,.051,.027,dark);pivot=[0,.4,0]
  }else{
   let y=grouse||hen?.37:.21,b=swan?.86:goose?.625:grouse?.786:hen?.65:.44
   e(0,y,0,.38,.186,.18,c);for(let s of [-1,1]){
    e(-.066,y+.035,.124*s,.29,.135,.075,c,-.12)
    r(0,y,0,0,.022,.073*s,.022,0xc87d30);e(.055,.018,s*.073,.088,.018,.045,0xc57f29)
   }
   if(grouse||hen)for(let i=-6;i<=6;i++)r(-.23,y,0,-.55,y+.45*Math.cos(i*.22),.43*Math.sin(i*.22),.056,grouse?black:0x263f3d)
   if(swan){
    let prev=[.18,y,0]
    for(let i=1;i<=12;i++){
     let a=i/12,n=[.18+.135*a+.101*Math.sin(2*a*pi),y+(b-y)*a,0]
     r(...prev,...n,.068,c);e(...n,.069,.071,.069,c);prev=n
    }
    h(.409,b+.005,0,.053,.069,.092,black)
   }else r(.22,y,0,.315,b,0,grouse?.135:.071,c)
   if(type=='duck')e(.27,y+.056,0,.095,.125,.117,cream)
   h(.336,b,0,.117,.109,.098,type=='mallard'?0x175b48:c)
   h(.477,b-.031,0,.092,.029,.041,grouse?cream:0xee8d30);eyes(.387,b+.022,.081,.016)
   if(grouse||hen)h(.34,b+.087,0,.086,hen?.077:.025,.078,0xd33222)
   pivot=[.312,b-.08,0]
  }
 }else{
  let cat=type=='lynx',ot=type.includes('otter'),rabbit=type=='rabbit',cavy=type=='cavy',dog=type=='dog',masked=dog||type=='raccoon'
  let y=cat?.566:ot?.17:.30,col=cat?0xc49154:ot?0x69452c:rabbit?0xa8988a:cavy?0xc0713e:dog?0x806854:0x79736a
  scale*=cat?1:ot?(type=='smallotter'?.71:.89):rabbit?.55:cavy?.39:.76
  e(-.04,y,0,.45,ot?.13:.198,ot?.114:.168,col);e(-.31,y,0,.20,ot?.145:.211,.157,col)
  let a=.397,b=y+(cat?.213:ot?.065:.1)
  e(.31,y+.061,0,.161,.177,.15,col);h(a,b,0,.182,.166,.166,col)
  h(a+(cat?.107:.131),b-.046,0,.116,.076,.107,cream);h(a+(cat?.202:.239),b-.025,0,.031,.029,.044,black)
  if(cat||ot||rabbit)for(let s of [-1,1])for(let i=0;i<4;i++)l(a+.168,b-.037-i*.009,s*.07,a+.24,b-.016-i*.032,s*.237,.0018,cream)
  pivot=[a-.14,b-.075,0]
  for(let s of [-1,1]){
   for(let j of [-1,1]){
    let u=.313*j+.042*s
    e(u,y*.62,s*.10,.08,y*.56,.061,col)
    e(u+.032,.042,.11*s,.091,.046,.068,masked?black:col)
   }
   if(masked)h(a+.104,b+.023,s*.104,.068,.053,.056,0x29272a)
   h(a-.04,b+(rabbit?.24:ot?.085:.142),s*.108,.06,rabbit?.206:cat?.088:.051,.047,cat?leg:col,.36)
   if(cat){for(let f=-1;f<=1;f++)l(a-.063,b+.19,s*.12,a-.085+f*.009,b+.302-Math.abs(f)*.02,s*.13,.005,black)
    h(a+.03,b-.064,s*.118,.089,.078,.051,cream)
    for(let j=0;j<50;j++){let u=rand()*.55-.265,v=rand()*.25-.085
     e(u,y+v,s*.167*Math.sqrt(Math.max(.1,1-(u+.04)**2/.2025-v*v/.0392)),.014,.011,.004,leg)}
   }
  }
  if(cat)for(let s of [-1,1])h(a+.143,b+.039,s*.087,.024,.025,.026,0xaa872d)
  eyes(a+(cat?.156:.147),b+.038,masked?.148:.09,cat?.014:.019,cat?0x352717:black)
  if(rabbit)e(-.492,y,0,.087,.078,.079,white)
  else if(!cavy){
   let len=cat?.19:.54
   for(let j=0;j<9;j++){
    let t=j/8
    e(-.438-len*t,y-(cat?.107:.116)*Math.sin(t*1.6),-.11*t,.095,.084*(ot?1-t*.81:1),.084*(ot?1-t*.81:1),cat&&j>=6||type=='raccoon'&&j%3==1?black:col)
   }
  }
 }
 let torso=body.mesh(group);let neck=head.mesh(group)
 if(!offset){
  let p=torso.geometry.attributes.position
  for(let j=0;j<p.count;j++){
   let u=p.getX(j)*scale,v=p.getZ(j)*scale
   let ax=x+u*Math.cos(ang)+v*Math.sin(ang),az=z-u*Math.sin(ang)+v*Math.cos(ang)
   let dy=height(ax,az)-height(x,z)
   p.setY(j,p.getY(j)+dy/scale*clamp(1-p.getY(j)*1.85,0,1))
  }
 }
 let pv=new V(...pivot);if(neck){neck.geometry.translate(-pv.x,-pv.y,-pv.z);neck.position.copy(pv)}
 let y=height(x,z)
 group.position.set(x,y+offset,z);group.rotation.y=ang;group.scale.setScalar(scale)
 zMotion.push({group,neck,phase:rand()*6,scale,bird,type})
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
  if(stops.some(p=>dist(p[3]-x,p[4]+z)<8||dist(p[5]-x,p[6]+z)<4)||nearby(x,z,2).length||blocked(x,z))continue
  let y=height(x,z),h=6+rand()*7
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
   if(!isInPen(x,z,poly)||stops.some(p=>dist(x-p[3],z+p[4])<2.3))continue
   let y=height(x,z)
   if(rand()<.14){
    let t=rand()*.45+.21
    b.egg(x,y,z,t,t*.64,t*.81,rand()>.4?0x8f8b79:0x6f823e,rand()*.45)
   }else{
    let l=.085+rand()*.17
    for(let r=-1;r<=1;r++)b.rod(x,y-.035,z,x+r*l*.57,y+l,z+l*(rand()-.5),.014,rand()>.4?0x748339:0x9aa651)
   }
  }
 }
 for(let [a,c,w,h] of [[201,357,3.5,2],[137,414,1.2,.85],[141,411,1.3,1],[205,354,2,1.45],[211,354,1.8,1],[252,370,1,.55],[291,397,1,.75]]){
  for(let j=0;j<8;j++){
   let x=a+w*(rand()-.5)*2,z=-c+w*(rand()-.5)*2,y=height(x,z)
   b.egg(x,y,z,w*.7,h*(.45+rand()),w*.8,rand()>.5?0x928977:0x716d62,rand()-.5)
  }
 }
 for(let [x,z] of [[131,-411],[243,-343],[258,-340],[246,-367],[251,-365],[269,-368],[142,-372],[160,-380],[200,-400],[286,-402],[192,-359]]){
  b.rod(x,height(x,z)+.14,z,x+2.8,height(x+2.8,z-1)+.18,z-1,.165,0x6a492c)
 }
 b.mesh(zroot)
 for(let [id,name,type,x,c,ax,az] of stops){
  let a=Math.atan2(az-c,ax-x)
  if(type==='smallotter')a=-1.85
  animal(type,x,-c,a+(type.includes('owl')?0:1.02))
 }
 for(let [type,x,z,a,s] of [['lynx',142,416,1,.87],['deer',134,371,.5,.79],['deer',168,396,-.3,1],['alpaca',205,380,1.4,.92],['donkey',286,400,.5,.84],['ibex',212,347,1,.72],['reindeer',230,412,.6,.87],['goat',285,398,-1.9,.82],['ram',206,397,-1,.88],['boar',278,415,-.4,.58],['boar',278.8,414.8,-.4,.52],['fallow',254,391,-.5,.71],['sheep',188,334,1,.87],['sheep',191,333,2,.8],['raccoon',262,337,1.2,.94],['dog',240,345,2.1,.92],['otter',267,357,.7,1],['smallotter',270,372,2,.88],['hen',220,370,-.7,1],['hen',221,369.6,1.8,.87],['mallard',112,376,-1,1],['mallard',111,378,.5,1],['duck',236,372.45,1,.9],['rabbit',231.48,382,.7,.92],['rabbit',232.5,381.7,-.7,.78],['cavy',220.54,378.54,.1,.94],['cavy',220.21,379.46,1,.91]]){
  animal(type,x,-z,a,s,s<.8)
 }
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
 for(let [x,z,w,d] of [[251,-368,3.6,2],[267,-359,4,1.85],[268,-374.5,2.4,1.32]]){
  c.fillStyle='#46999a';c.lineWidth=.41;c.strokeStyle='#aaa189';c.beginPath();c.ellipse(x,z,w,d,.19,0,pi*2);c.stroke();c.fill()
 }
 for(let {group,type} of zMotion){
  let {x,z}=group.position
  let size=['deer','ibex','donkey','fallow','reindeer','ram','alpaca','boar'].includes(type)?1.24:.68
  let g=c.createRadialGradient(x,z,0,x,z,size);g.addColorStop(0,'#20180fa8');g.addColorStop(1,'#251f1000');c.fillStyle=g;c.fillRect(x-size,z-size,size*2,size*2)
 }
 c.restore()
}
function animateZoo(t){
 if(!zroot)return
 let near=dist(X-206,Z+370)<310&&altitude<180
 zroot.visible=near||dist(X-206,Z+370)<900
 if(!near||t-zLast<50)return
 zLast=t;dirty=true
 for(let {group,neck,phase,scale,bird} of zMotion){
  let v=phase+t*.001
  if(neck){neck.rotation.y=.24*Math.sin(v*1.72)*Math.cos(v*.72);neck.rotation.z=(bird?.12:.07)*Math.cos(v*1.94)}
  group.scale.y=scale*(1+.008*Math.sin(3*v))
 }
}
function zooStop(i,close=true){
 zooActive=true;zClose=close;zooIndex=(i+stops.length)%stops.length
 let [id,n,type,x,c,a,b,f,tip]=stops[zooIndex],z=-c
 $('zlist').close();$('find').close();$('atlas').close();$('notice').hidden=true
 select(null);mode(true);document.body.classList.add('zoo')
 let sz={deer:1.25,ibex:.96,ram:.78,reindeer:1.15,alpaca:1.1,donkey:1.01,goat:.52,lynx:.56,fallow:.93,boar:.57,owl:1.72,littleowl:1.55,grouse:.43,goose:.51,swan:.6,sheep:.57,otter:.23,smallotter:.2,cavy:.13,rabbit:.19,duck:.205}[type]||.28
 let dx=a-x,dz=-b-z,d=dist(dx,dz)
 if(close){
  let radius=clamp(sz*2.8+1.35,1.7,4.85)
  if(type.includes('owl')||type=='grouse')radius=type=='littleowl'?1.32:2.12
  radius=Math.min(radius,d*.81)
  for(let j=0;j<16;j++){
   let angle=Math.atan2(dz,dx)+(j%2?-1:1)*Math.ceil(j/2)*.12
   X=x+radius*Math.cos(angle);Z=z+radius*Math.sin(angle)
   if(isInPen(X,Z,pens[id])&&!blocked(X,Z))break
   if(j%4==3)radius*=.82
  }
  if(type==='smallotter'){X=267.28;Z=-371.49}
  altitude=clamp(sz+.62,.72,2.1)
  let vfov=[47,56,59,39,54,48,46,59,44,56,49,62,49,28,26,43,39,42,46,30,39,37,25][zooIndex]
  camera.fov=Math.min(103,2*Math.atan(Math.tan(vfov*pi/360)*Math.max(1,.99/camera.aspect))*180/pi)
 }else{
  ;[X,Z]=safe(a,-b);altitude=1.72;camera.fov=55
 }
 eye=height(X,Z)+altitude;yaw=Math.atan2(x-X,Z-z);pitch=Math.atan2(height(x,z)+sz+(type=='swan'?.22:0)-eye,dist(x-X,z-Z))-camera.fov*pi/180*.05
 camera.updateProjectionMatrix();dirty=true
 $('zcount').textContent='MUZOO   ·   '+String(zooIndex+1).padStart(2,'0')+' / '+stops.length
 $('zname').textContent=n;$('ztip').textContent=tip
 $('zzoom').textContent=close?'Depuis l’allée':'Gros plan'
 $('zofficial').href='https://muzoo.ch/animal/'+animalPages[zooIndex]+'/'
 $('zname').title='Centrer le regard sur '+n
 $('zprogress').style.width=(zooIndex+1)*100/stops.length+'%'
}
function exitZoo(){
 if(!zooActive)return
 zooActive=false;document.body.classList.remove('zoo')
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
  let x=(stops[i][3]-70)*4.5,y=(449-stops[i][4])*4.5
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
}

