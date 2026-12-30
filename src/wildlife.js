import * as T from 'three'
const V=T.Vector3, PI=Math.PI
const black=0x201c1b, nose=0x271f21, white=0xf4ead4, ivory=0xe8d7b0, brown=0x644631, horn=0x866849
const paint={lynx:0xbb8556,otter:0x684331,smallotter:0x695040,rabbit:0x9e8974,cavy:0xb56d3c,dog:0x79614c,raccoon:0x82766b,
deer:0x985932,fallow:0xb07244,reindeer:0x7a6853,ibex:0x926e4c,goat:0xc0905e,ram:0x865031,sheep:0x413831,alpaca:0xe5c9a0,boar:0x504033,donkey:0x88786a,
owl:0x825836,littleowl:0x82715b,grouse:0x293433,swan:white,goose:0xd5c6ac,duck:0x213a3a,mallard:0xafa598,hen:0xa34a22}
const size={lynx:1,otter:.88,smallotter:.65,rabbit:.52,cavy:.365,dog:.76,raccoon:.72,deer:1.12,fallow:.85,reindeer:1.04,ibex:.84,goat:.52,ram:.74,sheep:.56,alpaca:.88,boar:.87,donkey:1,owl:.94,littleowl:.46,grouse:.85,swan:1.42,goose:1.14,duck:.78,mallard:.78,hen:.77}
export const flying=t=>t==='owl'||t==='littleowl'
export const bird=t=>flying(t)||['swan','mallard','duck','goose','hen','grouse'].includes(t)
export const large=t=>['ibex','deer','fallow','reindeer','ram','sheep','boar','alpaca','goat','donkey'].includes(t)
export const water=t=>t.includes('otter')||t==='swan'||t==='mallard'
export const dimensions=(type,scale)=>size[type]*scale
// A single indexed surface per animal. Each cross-section specifies centre,
// vertical radius and lateral radius along a smooth anatomical centreline.
function sculpt(){
 const pos=[],rgb=[],ids=[],zones=[],tints=[]
 let zone=0,coat=0
 function joint(n){zone=n}
 function pattern(n){coat=n}
 function vertex(x,y,z,col,mask=coat){
  pos.push(x,y,z);rgb.push((col>>16)/255,(col>>8&255)/255,(col&255)/255)
  zones.push(zone);tints.push(mask)
 }
 function sweep(path,col,n=12,sub=2){
  let start=pos.length/3,m=(path.length-1)*sub
  let curve=new T.CatmullRomCurve3(path.map(p=>new V(...p.slice(0,3))),false,'catmullrom',.43)
  let axis=null
  for(let i=0;i<=m;i++){
   let j=Math.min(path.length-2,Math.floor(i/sub)),f=i/sub-j,a=path[j],b=path[j+1]
   let p=curve.getPoint(i/m),t=curve.getTangent(i/m)
   if(!axis)axis=Math.abs(t.z)>.92?new V(0,1,0):new V(0,0,1)
   let u=new V().crossVectors(axis,t).normalize();axis.crossVectors(t,u).normalize()
   let h=a[3]*(1-f)+b[3]*f,w=(a[4]??a[3])*(1-f)+(b[4]??b[3])*f
   for(let k=0;k<n;k++){
    let theta=2*PI*k/n,l=Math.cos(theta)*h,r=Math.sin(theta)*w
    vertex(p.x+u.x*l+axis.x*r,p.y+u.y*l+axis.y*r,p.z+u.z*l+axis.z*r,typeof col==='function'?col(i/m,theta):col)
    if(i<m){let o=start+i*n+k,q=start+i*n+(k+1)%n;ids.push(o,q,o+n,q,q+n,o+n)}
   }
  }
 }
 function oval(x,y,z,w,h,d,c,tilt=0,n=12){
  const co=Math.cos(tilt),si=Math.sin(tilt)
  let path=[]
  for(let i=0;i<=8;i++){
   let a=i*PI/8,u=-Math.cos(a)*w,k=Math.max(.0001,Math.sin(a))
   path.push([x+u*co,y+u*si,z,h*k,d*k])
  }
  sweep(path,c,n,1)
 }
 function line(a,b,r,s,c,n=7){sweep([[...a,r],[...b,s]],c,n,1)}
 function eye(x,y,z,r,c){
  pattern(8)
  for(let side of [-1,1]){
   oval(x,y,z*side,r*1.22,r,r*.85,black)
   oval(x+r*.39,y,(z+r*.35)*side,r*.87,r*.89,r*.66,c)
   oval(x+r*.65,y,(z+r*.74)*side,r*.5,r*.68,r*.37,0x0c0a0a)
   oval(x+r*.86,y+r*.38,(z+r*.91)*side,r*.18,r*.18,r*.16,0xffffff,0,7)
  }pattern(0)
 }
 function mesh(){
  let g=new T.BufferGeometry()
  for(let [name,a,n] of [['position',pos,3],['tint',rgb,3],['joint',zones,1],['pattern',tints,1]])g.setAttribute(name,new T.Float32BufferAttribute(a,n))
  g.setIndex(ids);g.computeVertexNormals();g.computeBoundingBox();return g
 }
 return {joint,pattern,sweep,oval,line,eye,mesh}
}
function legs(b,y,c,cat,hoof,ot,rabbit){
 const {sweep,oval,joint,pattern}=b
 for(let i=0;i<4;i++){
  let front=i<2,side=i%2?1:-1,sign=front?1:-1
  let x=(hoof?.495:ot?.259:.286)*sign,z=side*(hoof?.148:ot?.097:.106),w=hoof?1:cat?.76:ot?.54:.63
  joint(i+1)
  let k=front?-.048:.088,h=front?.007:-.056
  if(rabbit&&!front){k=.135;h=-.095}
  let pts=[[x-.04*sign,y*1.21,z,.008,.006],[x,y*1.02,z,.145*w,.118*w],[x-.035*sign,y*.8,z,.152*w,.105*w],[x+k,y*.59,z,.083*w,.065*w],[x+h,y*.32,z,.054*w,.05*w],[x+.003,y*.16,z,.037*w,.038*w],[x+.019,y*.088,z,.042*w,.041*w],[x+.032,y*.06,z,.016,.01]]
  pattern(1);sweep(pts,t=>t>.68&&hoof?0x554337:c,14)
  pattern(0)
  if(hoof){
   for(let s of [-1,1])oval(x+.04,.051,z+.026*s,.083,.055,.029,0x342c28,-.24)
  }else{
   let r=ot?.63:1
   oval(x+.046,.034*r,z,(rabbit&&!front?.129:.079)*r,.039*r,.052*r,c)
   for(let k=-1;k<=1;k++)oval(x+.098*r,.023*r,z+k*.028*r,.038*r,.025*r,.019*r,c)
  }
 }
 joint(0)
}
function carnivore(b,t){
 const {sweep:S,oval:E,line:L,eye,joint,pattern}=b
 const cat=t==='lynx',ot=t.includes('otter'),rabbit=t==='rabbit',cavy=t==='cavy',mask=t==='dog'||t==='raccoon'
 const y=cat?.55:ot?.178:rabbit?.286:.312,c=paint[t],h=cat?.752:ot?.27:rabbit?.426:.362
 const hx=cat?.434:ot?.425:rabbit?.316:.39
 pattern(cat?2:mask?11:1)
 S([[-.499,y,.0,.009],[-.446,y+.02,0,.126,.108],[-.335,y+.032,0,.19,.155],[-.182,y+.013,0,.172,.16],[-.053,y,0,.157,.143],[.115,y,0,.177,.159],[.227,y+.018,0,.203,.156],[.321,y+.049,0,.166,.131],[hx-.084,h-.047,0,.143,.124],[hx,h,0,.05]].map(([x,v,z,a,d])=>[x,v,z,ot?a*.65:a,ot?(d||a)*.715:d]),c,24,4)
 pattern(0);legs(b,y,c,cat,false,ot,rabbit)
 joint(5);pattern(cat?3:mask?11:1)
 let r=cat?1:ot?.71:mask?.89:.87
 function face(points,col){S(points.map(([x,v,a,w])=>[hx+x*r,h+v*r,0,a*r,w*r]),col,24,3)}
 face([[-.19,-.017,.015,.02],[-.141,.01,.131,.135],[-.052,.018,.164,.16],[.05,.009,.15,.152],[.112,-.006,.127,.125],[.146,-.042,.092,.091],[cat?.193:.236,-.068,.058,.061],[cat?.209:.25,-.072,.012,.02]],c)
 pattern(0)
 const muzzle=cat?.163:.204
 E(hx+(muzzle-.046)*r,h-.112*r,0,.096*r,.042*r,.079*r,ivory,.04)
 for(let s of [-1,1]){
  if(cat||ot||rabbit){
   E(hx+muzzle*r,h-.074*r,s*.037*r,.055*r,.04*r,.05*r,white)
   for(let i=0;i<9;i++)L([hx+(muzzle+.013)*r,h-r*(.054+.005*i),s*.071*r],[hx+(.254+.007*Math.sin(i))*r,h+(.013-i*.015)*r,s*(.206+.024*Math.sin(i*3))*r],.00135*r,.0001,0xf5eddb,4)
  }
  if(cat){
   pattern(1)
   E(hx+.006,h-.061,s*.112,.094,.085,.056,0xe6d5b8,.38)
   for(let j=0;j<44;j++){
    let f=j/44
    L([hx+.075-f*.124,h-.023,s*.147],[hx+.022-f*.12,h-.125-.025*Math.sin(f*PI)-.008*Math.sin(j*2),s*(.164+.008*Math.cos(f*7))],.006,.0004,j%7===1?0xb09773:0xe6d5b8)
   }
   pattern(0)
   L([hx+.132,h+.057,.089*s],[hx+.052,h+.071,.142*s],.008,.009,0xc0a07a)
   L([hx+.14,h+.001,.084*s],[hx+.105,h-.054,.111*s],.008,.003,0x523827)
  }
  if(mask){
   E(hx+.084,h+.008,.097*s,.09,.047,.05,0x282421,.22)
   E(hx+.074,h+.055,.094*s,.077,.02,.037,ivory,.18)
  }
  let ex=hx-.077*r,ey=h+.114*r,ez=s*.098*r
  if(cat||mask||rabbit){
   let len=rabbit?.33:cat?.144:.111
   S([[ex,ey-.054,ez,.065,.064],[ex-.006,ey+.026,ez+s*.019,.061,.052],[ex-.024,ey+len*.7,ez+s*.038,rabbit?.042:.034,.033],[ex-.044,ey+len,ez+s*.05,.003]],cat?0x49362b:c,14)
   E(ex+.022,ey+len*.37,ez+.021*s,.02,len*.45,.028,rabbit?0xc49385:0xcaa989,.34)
   if(cat)for(let j=-5;j<=5;j++)L([ex-.034+j*.002,ey+len-.021,ez+s*.05],[ex-.059+j*.002,ey+len+.075-.003*Math.abs(j),ez+s*.061],.0035,.0001,0x231c1b,5)
  }else E(ex,ey-.036,ez,.046,.044,.028,0x564235)
 }
 eye(hx+.112*r,h+.024*r,(mask?.143:.115)*r,(cat?.026:.022)*r,cat?0xcbb560:0x674329)
 E(hx+(cat?.207:.249)*r,h-.05*r,0,.021*r,.019*r,.037*r,cat?0x50312b:nose)
 if(!cavy&&!rabbit){
  joint(6)
  let len=cat?.218:ot?.559:.51
  S([[-.387,y+.083,0,.048],[-.47,y+.043,0,.065],[-.46-len*.34,y-.012,.024,.071],[-.46-len*.72,y-.07,.074,ot?.042:.074],[-.46-len*.96,y-.083,.125,ot?.014:.054],[-.46-len,y-.077,.142,.001]],
   u=>cat&&u>.6||t==='raccoon'&&Math.cos(u*PI*10)>.08?black:c,12,5)
 }else if(rabbit)E(-.453,y+.041,0,.086,.074,.074,white)
 return [y,hx-.123,h-.09]
}
function ungulate(b,t,young){
 const {sweep:S,oval:E,line:L,eye,joint,pattern}=b
 let stag=['deer','fallow','reindeer'].includes(t),ass=t==='donkey',alp=t==='alpaca',hog=t==='boar',ram=t==='ram'||t==='sheep',fleece=t==='sheep'||alp
 const c=paint[t],y=hog?.655:1,h=hog?.681:alp?2.04:ass?1.62:1.565,x=hog?.85:alp?.705:.887
 pattern(t==='fallow'||young&&stag?4:hog&&young?5:fleece?6:1)
 S([[-.81,y+.03,0,.01],[-.742,y+.02,0,.206,.173],[-.58,y+.018,0,.338,.279],[-.37,y,0,.332,.282],[-.077,y-.031,0,.319,.305],[.157,y-.026,0,.334,.293],[.396,y+.017,0,.367,.269],[.565,y+.022,0,.311,.235],[.683,y+.066,0,.211,.193],[.72,y+.056,0,.022]],c,24,4)
 if(!hog){
  S([[.305,y-.079,0,.16,.162],[.49,y+.082,0,.282,.243],[.584,y+.246,0,.235,.187],[x-.15,h-.144,0,.177,.143],[x-.092,h-.026,0,.139,.13],[x,h,0,.057]],t==='reindeer'?ivory:stag?0x744830:c,20)
  if(ass)S([[.36,1.332,0,.029],[.56,1.462,0,.065,.047],[.723,1.65,0,.078,.041],[.814,1.71,0,.022]],black)
 }else S([[.61,.765,0,.18],[.76,.721,0,.241,.213],[.899,.677,0,.127]],c,16)
 pattern(0)
 if(t==='ram')for(let s of [-1,1])E(-.089,y+.014,s*.286,.203,.124,.029,ivory,.22)
 legs(b,y,c,false,true,false,false)
 joint(6)
 S([[-.714,y+.16,0,.045],[-.8,y+.039,0,.058],[-.834,y-(ass?.385:.156),.03,ass?.026:.045],[-.832,y-(ass?.625:.205),.038,.006]],ass?black:hog?c:ivory)
 joint(5)
 const r=alp?.76:1
 S([[-.208,0,.06,.052],[-.119,.01,.167,.137],[.006,.003,.18,.145],[.114,-.026,.14,.12],[.211,-.094,.097,.088],[.321,-.152,.094,.084],[.387,-.166,.037,.037]].map(([u,v,a,w])=>[x+u*r,h+v*r,0,a*r,w*r]),c,20)
 E(x+.26*r,h-.18*r,0,.116*r,.051*r,.073*r,alp||ass?ivory:c,-.19)
 E(x+.354*r,h-.153*r,0,.064*r,.064*r,.082*r,hog?0x966955:ass?0xc3b29c:nose)
 eye(x+.087*r,h+.023*r,.117*r,.026*r,0x966b38)
 for(let s of [-1,1]){
  E(x+.402*r,h-.139*r,s*.043*r,.013,.018,.015,black)
  L([x+.213*r,h-.179*r,s*.075*r],[x+.367*r,h-.194*r,s*.069*r],.004,.003,black)
  let len=ass?.396:alp?.236:.149
  S([[x-.062,h+.073,s*.086,.036],[x-.128,h+.121,s*.163,.069,.052],[x-.15,h+len+.045,s*(ass?.183:.257),.009]],c)
  L([x-.081,h+.114,s*.139],[x-.135,h+len+.03,s*(ass?.172:.25)],.035,.004,0x765046)
  if(young)continue
  if(hog)L([x+.247,h-.199,s*.069],[x+.302,h-.121,s*.124],.022,.002,ivory)
  if(stag){
   let beam=[[x-.012,h+.13,s*.066,.043],[x-.059,h+.284,s*.161,.033],[x-.207,h+.455,s*.245,.028],[x-.281,h+.626,s*.335,.018],[x-.236,h+.805,s*.386,.002]]
   S(beam,u=>u>.7?0xc3a57e:0x795539,10,4)
   for(let k=1;k<4;k++){
    let [a,b,z]=beam[k];S([[a,b,z,.024],[a+.115,b+.077,z+s*.019,.016],[a+.165,b+.222,z+s*.042,.002]],0x987954,9)
   }
   if(t==='fallow')E(x-.238,h+.592,s*.314,.115,.192,.025,0xa58059,.28)
   if(t==='reindeer')L([x-.012,h+.24,s*.151],[x+.349,h+.206,s*.115],.023,.003,0xb5966c)
  }else if(ram||t==='ibex'||t==='goat'){
   let pts=[]
   for(let k=0;k<=33;k++){
    let u=k/33,a=ram?u*5.25:u*1.42,d=ram?.197:t==='goat'?.37:.746
    pts.push([x+d*(Math.cos(a)-1),h+.141+d*Math.sin(a),s*(.103+.19*u),.081*(1-.96*u)*(1+.086*Math.cos(k*PI))])
   }
   S(pts,u=>Math.cos(u*PI*33)>.3?0x6c533e:horn,12,1)
   if(!ram)S([[x+.082,h-.124,0,.047],[x+.075,h-.185,0,.048],[x+.013,h-.328,0,.001]],0x3c3026)
  }
 }
 return [y,x-.149,h-.119]
}
function avian(b,t){
 const {sweep:S,oval:E,line:L,eye,joint,pattern}=b
 let owl=flying(t),swan=t==='swan',goose=t==='goose',grouse=t==='grouse',hen=t==='hen',c=paint[t],y=owl?.284:grouse||hen?.36:.227
 let h=owl?.51:swan?.89:goose?.65:grouse?.752:hen?.61:.457,x=owl?.036:swan?.344:.33
 pattern(7)
 E(0,y,0,owl?.174:.378,owl?.264:.179,.181,c,owl?0:.082,20)
 if(!owl){
  let pts=[[.116,y,0,.091],[.213,y+.075,0,.12],[.285,(y+h)/2,0,grouse?.112:.082],[x-.051,h,0,.073]]
  if(swan)pts=[[.146,y,0,.127],[.28,.414,0,.092],[.244,.539,0,.079],[.18,.733,0,.067],[.232,.876,0,.071],[.337,.89,0,.063]]
  S(pts,t==='mallard'?0x1a4e3f:c,14,4)
  if(t==='duck')E(.279,.279,0,.093,.106,.126,white)
  if(grouse||hen)for(let j=-7;j<=7;j++)L([-.19,y,0],[-.61,y+.47*Math.cos(j*.191),.477*Math.sin(j*.191)],.028,.059,grouse?0x262627:0x193630)
 }
 for(let s of [-1,1]){
  joint(s>0?1:2)
  L([0,y,s*.067],[.027,.038,s*.067],.021,.014,0xad6b2d)
  for(let k=-1;k<=1;k++)L([.017,.033,s*.067],[.113,.015,s*.067+k*.046],.014,.006,0xca8738)
  joint(s>0?7:8);pattern(7)
  E(-.062,y+.011,s*.143,owl?.137:.316,owl?.185:.131,.072,owl?0x61432e:c,owl?-.33:-.14)
  for(let k=0;k<10;k++){
   let u=k/10
   E(owl?-.12:-.239,y-.063+u*.126,s*(.18+.021*Math.sin(u*PI)),owl?.134:.227,.025,.017,k%2?c:owl?0xa1815b:c,owl?.97:-.19,8)
  }
 }
 joint(5);pattern(7)
 if(owl){
  E(x,h,0,.176,.173,.192,c)
  for(let s of [-1,1]){
   E(.157,h,s*.084,.063,.128,.099,0xbca47e)
   E(.201,h+.017,s*.078,.034,.06,.058,0x342723)
   E(.229,h+.02,s*.078,.024,.041,.042,t==='owl'?0xea8c27:0xe2bd4b)
   E(.248,h+.017,s*.078,.016,.03,.027,black)
   L([.237,h+.033,.013*s],[.185,h+.121,s*.152],.023,.006,ivory)
   if(t==='owl')L([.02,h+.121,s*.091],[-.008,h+.263,s*.179],.048,.003,0x543927)
   E(.265,h+.029,s*.077,.005,.005,.005,white)
  }
  S([[.214,h+.016,0,.01],[.244,h-.027,0,.031],[.245,h-.086,0,.003]],black)
 }else{
  E(x,h,0,.119,.112,.102,t==='mallard'?0x174537:c)
  S([[x+.074,h-.014,0,.042,.053],[x+.134,h-.029,0,.032,.046],[x+.229,h-.049,0,.014,grouse||hen?.006:.033]],grouse?ivory:0xe38b35)
  if(swan)E(x+.092,h+.008,0,.042,.046,.056,black)
  eye(x+.043,h+.028,.089,.016,0x714e31)
  if(grouse||hen)E(x+.014,h+.095,0,.081,hen?.074:.023,.069,0xc12319)
 }
 return [y,x-.091,h-.105]
}
export function speciesModel(type,young=false){
 let b=sculpt(),rig=bird(type)?avian(b,type):large(type)?ungulate(b,type,young):carnivore(b,type)
 const geometry=b.mesh()
 return {geometry,rig}
}

// Hair cards are generated only for the animal being watched. Base and tip
// share the underlying joint, so the silhouette stays attached during a stride.
export function coatGeometry(g,longHair){
 const out={position:[],normal:[],tint:[],joint:[],pattern:[]},p=g.attributes.position
 let state=47
 const rng=()=>((state=state*16807%2147483647)/2147483647)
 const a=new V(),b=new V(),c=new V(),d=new V(),e=new V(),n=new V(),q=new V(),r=new V()
 let emitted=0
 for(let i=0;i<g.index.count;i+=3){
  const [ia,ib,ic]=[g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2)]
  let m=g.attributes.pattern.getX(ia),j=g.attributes.joint.getX(ia)
  if(!m||m>=8&&m<10)continue
  a.fromBufferAttribute(p,ia);b.fromBufferAttribute(p,ib);c.fromBufferAttribute(p,ic)
  d.subVectors(b,a);e.subVectors(c,a);n.crossVectors(d,e)
  const count=Math.floor(n.length()*3900+rng())
  if(!count||emitted>24500)continue
  n.normalize()
  for(let k=0;k<count;k++){
   let u=rng(),v=rng()
   if(u+v>1){u=1-u;v=1-v}
   q.copy(a).addScaledVector(d,u).addScaledVector(e,v)
   const len=(.009+rng()*.018)*(longHair?1.8:1)*(j===5?.48:1)
   r.set(rng()-.5,rng()-.5,rng()-.5).cross(n).normalize().multiplyScalar(len*.104)
   out.position.push(q.x-r.x,q.y-r.y,q.z-r.z,q.x+r.x,q.y+r.y,q.z+r.z,
    q.x+len*(n.x*.65-.62),q.y+len*(n.y*.65-.44),q.z+len*n.z*.65)
   const shade=.82+.28*rng()
   for(let v=0;v<3;v++){
    out.normal.push(n.x,n.y,n.z);out.joint.push(j);out.pattern.push(m)
    for(let l=0;l<3;l++)out.tint.push(g.attributes.tint.array[ia*3+l]*shade)
   }
   emitted++
  }
 }
 let hair=new T.BufferGeometry()
 for(let [name,arr] of Object.entries(out))hair.setAttribute(name,new T.Float32BufferAttribute(arr,['joint','pattern'].includes(name)?1:3))
 return hair
}
