import {stationXY,stationPath,world,floorHall,floorQuai,stationYaw,visitors} from './station.js'
function walkLevel(x,z){
 const h=stationPath(x,z)
 return h==null?(platformAt(x,z)?.y??height(x,z)):h
}
function transitModels(part,sign){
 const silver=0xa5acae,white=0xf1f2ee,iron=0x354046,stone=0xc3baa6,blue=0x193654,red=0xdf232b,black=0x171b20
 function at(g,u,y,d,c,rx=0,rz=0,angle=0){
  const [x,z]=world(u,d)
  part(g,x,y,z,c,stationYaw+angle,rx,rz)
 }
 function block(u,y,d,w,h,k,c,rx,rz,ang){at(new T.BoxGeometry(w,h,k),u,y,d,c,rx,rz,ang)}
 function rod(u,y,d,r,h,c,rx,rz){at(new T.CylinderGeometry(r,r,h,12),u,y,d,c,rx,rz)}
 function signAt(text,u,y,d,w,h,a=pi,bg='#132f50',fg='#ffffff'){
  const c=ctx(1024,Math.max(90,Math.round(1024*h/w)))
  c.fillStyle=bg;c.fillRect(0,0,1024,c.canvas.height)
  c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
  c.font='600 '+Math.min(text.length===1?740:152,c.canvas.height*.6)+'px Segoe UI'
  c.fillText(text,512,c.canvas.height*.47,934)
  const [x,z]=world(u,d)
  sign(c,x,y,z,w,h,stationYaw+a)
 }
 // Hall, stone paving, ticket counters, lights and direction boards.
 block(0,-8.34,11.6,16,.2,26.2,0xa6a199)
 for(let u=-7.5;u<=7.5;u+=.75)block(u,-8.237,11.6,.013,.005,26,0x736f6a)
 for(let d=0;d<=24;d+=.75)block(0,-8.236,d,16,.005,.014,0x736f6a)
 block(0,-.36,14.1,15.7,.32,21.8,0xddd9c8)
 for(let s of [-1,1]){
  block(s*7.95,-4.42,14,.36,7.8,22,stone)
  block(s*5.29,-4.32,2,5.55,7.8,.32,stone)
  block(s*5.29,-4.32,24,5.55,7.8,.32,stone)
  block(s*2.55,-6.4,.64,.15,3.84,3.12,iron)
  for(let d=4;d<24;d+=4){
   rod(s*7.4,-4.44,d,.32,7.8,0xe6daca)
   rod(s*7.4,-7.84,d,.41,.82,0x948776)
   block(s*7.72,-6.37,d+2,.1,2.56,3.36,0x304859)
   block(s*7.57,-7.24,d+2,.46,.19,3.44,0x827360)
   block(s*4.7,-.65,d,.37,.15,3.45,0xfff8da)
  }
  for(let d of [9,17]){
   block(s*5.1,-7.79,d,.58,.12,3,0x825032)
   block(s*5.36,-7.49,d,.1,.62,3,0xa9764d)
   for(let k of [-1,1])block(s*5.1,-8.02,d+k,.32,.45,.15,iron)
  }
 }
 block(0,-2.43,2,5.22,4.12,.31,stone)
 block(0,-2.43,24,5.22,4.12,.31,stone)
 for(let d of [6,19]){
  block(0,-4.87,d,5.62,.84,.16,blue)
  signAt('↑   Voies   1   2       •       Trains',0,-4.87,d-.09,5.62,.84)
  signAt('↑    Sortie       Place de la Gare',0,-4.87,d+.09,5.62,.84,0)
  for(let s of [-1,1])rod(s*2,-2.48,d,.023,4.3,iron)
 }
 signAt('Billets   ·   Tickets',-7.31,-4.7,12,4.78,.68,pi/2)
 signAt('La Chaux-de-Fonds',7.31,-4.7,12,5,.68,-pi/2)
 // Clock and departure board suspended above the passage.
 const board=ctx(1024,330)
 board.fillStyle='#142739';board.fillRect(0,0,1024,330)
 board.fillStyle='#254b7b';board.fillRect(0,0,1024,86)
 board.fillStyle='white';board.font='bold 47px Segoe UI';board.fillText('Départs    Abfahrt',28,58)
 board.font='36px Segoe UI';board.fillText('Voie',875,57)
 for(let [j,line] of ['R        Le Locle','R        Neuchâtel'].entries()){
  board.fillStyle=j?'#1b344e':'#172c42';board.fillRect(0,88+j*120,1024,118)
  board.fillStyle='white';board.font='600 60px Segoe UI';board.fillText(line,32,166+j*120)
  board.fillText(String(j+1),891,166+j*120)
 }
 const [bx,bz]=world(0,23.7)
 sign(board,bx,-2.56,bz,6.9,2.22,stationYaw+pi)
 for(let s of [-1,1]){
  const dial=ctx(400);dial.translate(200,200)
  dial.fillStyle='#faf9f1';dial.beginPath();dial.arc(0,0,197,0,2*pi);dial.fill()
  dial.fillStyle='#171c1f'
  for(let j=0;j<60;j++){dial.fillRect(j%5?-2:-7,-188,j%5?4:14,j%5?14:49);dial.rotate(pi/30)}
  dial.save();dial.rotate(-1.13);dial.fillRect(-9,-116,18,144);dial.rotate(2.14);dial.fillRect(-5,-161,10,184);dial.restore()
  dial.fillStyle='#c22b25';dial.fillRect(-2,0,4,155);dial.beginPath();dial.arc(0,127,17,0,pi*2);dial.fill()
  const [x,z]=world(s*5.94,23.59)
  at(new T.CylinderGeometry(.95,.95,.2,48),s*5.94,-3.42,23.72,iron,pi/2)
  sign(dial,x,-3.42,z,1.79,1.79,stationYaw+pi)
 }
 for(let d=25;d<41;d+=.8)block(0,-8.233,d,4.95,.01,.012,0x756f69)
 for(let s of [-1,1])for(let j=0;j<8;j++)block(2.47*s,-8.17+j*.34,30.46,.018,.017,12.84,0x989389)
 // Cut-and-cover underpass and stairway to the island platform.
 block(0,-8.34,33.12,5.4,.2,17.76,0x939693)
 block(-2.59,-6.55,33,.21,3.55,18,0xd4d0bf)
 block(2.59,-6.55,30.45,.21,3.55,13.1,0xd4d0bf)
 block(5.76,-6.55,41.69,16.95,3.55,.23,0xc5c4b8)
 block(0,-5.34,30.36,5.5,.22,13.14,0xb9bbb2)
 for(let d of [25,29,33,36])block(0,-5.48,d,2,.05,.28,0xfff6cd)
 signAt('Voies    1   2    ←',0,-6.54,41.55,4.35,.75)
 signAt('Sortie   →',-2.47,-6.68,39.2,3.38,.63,pi/2)
 for(let j=0;j<20;j++){
  let h=(j+1)*.161
  block(2.56+.6*j,floorHall+h*.5-.045,39.28,.602,h+.09,4.96,0xaaa8a3)
  block(2.3+.6*j,floorHall+h+.007,39.28,.065,.014,4.85,0xede7ca)
 }
 for(let s of [-1,1]){
  block(8.31,-6.63,39.29+s*2.43,12.08,3.23,.18,0x999997)
  for(let j=0;j<=8;j++)rod(2.31+1.49*j,-4.55,39.29+s*2.43,.036,1,iron)
  block(8.27,-4.04,39.29+s*2.43,12.06,.08,.095,silver)
  block(8.27,-5.69,39.29+s*2.31,12.4,.07,.07,iron,0,.262)
 }
 block(-2.65,-4.55,39.3,.1,1,4.98,iron)
 // Platform 1 / 2, 3 / 4 and 5 / 6. The gap in the first slab opens onto the stairs.
 function slab(a,b,l,r){block((a+b)*.5,-5.29,(l+r)*.5,b-a,.54,r-l,0x8a8781)}
 slab(-7,-2.65,35.6,43);slab(14.26,136,35.6,43)
 slab(-2.65,14.26,35.6,36.94);slab(-2.65,14.26,41.64,43)
 slab(-24,140,50.7,59.25);slab(-34,140,66.85,75.28)
 for(let [k,d] of [39.3,55,71].entries()){
  const l=[35.6,50.7,66.85][k],r=[43,59.25,75.28][k]
  for(let v of [l+.53,r-.53]){
   block(64,-5.01,v,143,.024,.27,0xf8efce)
   block(64,-4.995,v,143,.012,.035,0xbdb596)
  }
  for(let u=28;u<130;u+=12){
   rod(u,-2.65,d,.128,4.72,iron)
   block(u,-.77,d,.16,.18,6.7,iron)
   for(let s of [-1,1])block(u,-1.44,d+s*1.05,.11,.14,2.56,silver,-s*.565)
  }
  block(69,-.49,d,122,.22,7.65,0xb3b4b2)
  block(69,-.68,d,122,.14,.48,iron)
  for(let u of [23,57,93]){
   signAt('La Chaux-de-Fonds',u,-2.04,d,4.31,.59,-pi/2)
   signAt('La Chaux-de-Fonds',u+.018,-2.04,d,4.31,.59,pi/2)
   for(let s of [-1,1]){
    let n=String(k*2+(s<0?1:2))
    block(u,-1.27,d+s*2.72,.085,1.36,.062,iron)
    signAt(n,u-.1,-2.1,d+s*2.72,.78,.85,-pi/2)
    signAt(n,u+.1,-2.1,d+s*2.72,.78,.85,pi/2)
   }
  }
 }
 // Continue the rails past the points at the eastern end.
 for(let k=0;k<6;k++){
  for(let u=-30;u<310;u+=5){
   if(k===0&&u<60||k===1&&u>=50)continue
   const a=track(k,u),b=track(k,u+5)
   const angle=-Math.atan2(b.d-a.d,5),slope=Math.atan2(b.rise-a.rise,5)
   const len=dist(5,b.d-a.d),mid=(a.d+b.d)/2,h=(a.rise+b.rise)/2
   block(u+2.5,-5.87+h,mid,len+.09,.29,3.22,0x615d56,0,slope,angle)
   for(let j=0;j<6;j++){
    const f=(j+.5)/6
    block(u+5*f,-5.694+a.rise+(b.rise-a.rise)*f,a.d+(b.d-a.d)*f,.219,.121,2.42,0x71655c,0,slope,angle)
   }
   for(let sign of [-1,1])block(u+2.5,-5.592+h,mid+sign*(.717),len+.09,.139,.095,silver,0,slope,angle)
   for(let y of [.63,1.56])block(u+2.5,h+y,mid,len+.066,.023,.023,iron,0,slope,angle)
  }
 }
 // General aviation on the apron. Local X runs from tail to nose.
 function plane(px,pz,angle,c,jet=false,moving=null){
  const y=moving?0:height(px,pz)+.034,t=moving?1:jet?1.49:1
  function item(g,x,h,z,color,rx=0,rz=0,da=0){
   if(moving)return moving.part(g,x,h,z,color,da,rx,rz)
   part(g.scale(t,t,t),px+t*(x*Math.cos(angle)+z*Math.sin(angle)),y+h*t,pz+t*(-x*Math.sin(angle)+z*Math.cos(angle)),color,angle+da,rx,rz)
  }
  airframe((g,x,y,z,col,ry=0,rx=0,rz=0)=>item(g,x,y,z,col,rx,rz,ry),jet,c,!moving)
 }
 plane(-1859,1966,2.2,0xbe2531)
 plane(-1838,1949,2.36,0x213c63,true)
 plane(-1880,1983,2.01,0x244778)
 startTraffic(plane)
 runwaySurface()
 plane(-1749,1883,2.44,0x255988)
}
function visitorStart(p){
 if(p.halt){mode(true);X=p[1];Z=p[2];yaw=p.halt.angle;pitch=-.06;altitude=1.72;return}
 let [n]=p,k=visitors.findIndex(v=>v[0]===n)
 if(k<0&&n!=='Gare de La Chaux-de-Fonds'&&n!=='Les Éplatures Airport')return
 mode(true);altitude=1.72;pitch=.012;yaw=pi-stationYaw
 if(k===0){[X,Z]=world(0,4.3)}
 else if(k===1){[X,Z]=world(16.4,38.14);yaw=pi/2-stationYaw+.032;pitch=.026}
 else if(k===2||n==='Les Éplatures Airport'){
  X=-1870;Z=1962;yaw=Math.atan2(12,-3);pitch=.009
 }else if(k>=3){
  X=p[1]-13.9;Z=p[2]-14.8;yaw=pi-.76;pitch=.27
 }else{
  ;[X,Z]=world(0,-26);pitch=.134
 }
 camera.fov=68;camera.updateProjectionMatrix()
}
function stationUi(){
 const [u,d]=stationXY(X,Z),b=$('transit')
 b.hidden=!!onboard||watchPlane!==-1||!walking||zooActive||Math.abs(u)>137||d< -38||d>43||(d<23&&Math.abs(u)>15)
 if(b.hidden)return
 let i=d<1?0:(d<36||u<14&&d<42?1:2)
 b.textContent=['Entrer dans la gare   →','Accéder aux quais   →','←   Retour au hall'][i]
 b.onclick=()=>jump(visitors[i===1?1:0],true)
}
