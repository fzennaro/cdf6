// Cockpit art drawn in calibrated panel coordinates, over the moving 3D view.
function drawPanel(){
 const d=driver,p=pilot
 if(!d&&!p?.cockpit)return
 const el=$('panelView'),c=el.getContext('2d'),w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio,1.5)
 if(el.width!==Math.round(w*r)||el.height!==Math.round(h*r)){el.width=Math.round(w*r);el.height=Math.round(h*r)}
 c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h)
 const jet=p?.jet,small=w<=910
 const pad=d&&small?79:52,scale=Math.max(.35,Math.min(w/(small?785:1180),(h*.41-pad)/215,1.5))
 const y=h-pad-214*scale
 if(d)$('desk').style.setProperty('--bench',h-y+'px')
 const dark='#101619',ivory='#e4ecee',teal='#73f4d2',amber='#ffce64'
 function grad(x,y,a,b,...colors){
  const g=c.createLinearGradient(x,y,a,b)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function rect(x,y,w,h,col,r=0){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
 }
 function path(pts,col,stroke=0){
  c.beginPath();for(let [x,y] of pts)c.lineTo(x,y)
  if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
 }
 function circle(x,y,r,col){c.beginPath();c.arc(x,y,r,0,pi*2);c.fillStyle=col;c.fill()}
 function print(t,x,y,s=13,col=ivory,align='center',max=1000){
  c.font='600 '+s+'px "Segoe UI", sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y,max)
 }
 function bolt(x,y){
  circle(x,y,4.4,'#0e1316');circle(x,y-1,3.4,'#7a8286');path([[x-2,y+1],[x+2,y-3]],'#181d1f',1.3)
 }
 function screen(x,y,w,h){
  rect(x-9,y-9,w+18,h+20,'#13181c',9);rect(x-7,y-9,w+14,h+16,grad(x,y,x,y+h,'#56616b','#222a30','#41494e'),7)
  rect(x-3,y-4,w+6,h+8,'#090d10',4);rect(x,y,w,h,grad(x,y,x+w,y+h,'#142f42','#081824','#071421'),3)
 }
 // Recessed windshield surround, sunshield, rubber seals and highlights.
 for(const s of [-1,1]){
  c.save()
  if(s<0){c.translate(w,0);c.scale(-1,1)}
  const a=d?.041:jet?.153:.119,b=d?.115:jet?.056:.031
  const edge=(k,t)=>w*(a+(b-a)*t)+k
  const thickness=Math.min(w*.057,62)
  for(const [width,col] of [[1,'#131b21'],[.89,'#556067'],[.79,grad(0,0,0,h,'#182025','#36454e','#13191d')],[.09,'#93a1a780']]){
   const m=thickness*width*.5
   path([[edge(-m,0),0],[edge(m,0),0],[edge(m,1),h],[edge(-m,1),h]],col)
  }
  path([[edge(13,0),0],[w*.34,0],[w*.14,h*.57]],grad(0,0,0,h*.48,'#d1f1ff21','#ffffff00'))
  c.restore()
 }
 rect(0,0,w,Math.min(h*.023,22),grad(0,0,0,18,'#141b21','#34404a','#12181b'))
 if(d){
  const l=w*.19
  for(let i of [0,1]){
   const x=i?w*.79:w*.23
   path([[x,y],[x+l*.32,y-27],[x+l*.53,y-32]],'#202426',6)
   path([[x-l*.08,y-31],[x+l*.93,y-31]],'#151a1d',4)
  }
 }
 c.save();c.translate(w/2,y);c.scale(scale,scale)
 const end=w/scale/2+10
 path([[-end,64],[-503,23],[-380,2],[380,2],[503,23],[end,64],[end,550],[-end,550]],grad(0,0,0,230,'#0a1115','#37424b','#131a1e'))
 rect(-end,52,end*2,500,grad(0,42,0,270,'#47515b','#303b43','#232e36','#131a20'),20)
 rect(-end,211,end*2,8,grad(0,211,0,219,'#0d1014','#65717b','#28353c'))
 function dial(x,y,r,label,v,max,step,col=ivory){
  c.save();c.translate(x,y)
  circle(0,2,r+3,'#0c1014');circle(0,0,r+1,grad(0,-r,0,r,'#83919a','#202629','#556067'))
  circle(0,0,r-2,'#12191e');circle(0,0,r-6,grad(0,-r,0,r,'#26333d','#0c1115'))
  for(let j=0;j<=step*5;j++){
   c.save();c.rotate(-2.36+4.72*j/(5*step));rect(-.85,-r+7,j%5?1:2,j%5?4:8,ivory)
   if(!(j%5)){c.translate(0,-r+22);c.rotate(2.36-4.72*j/(5*step));print(Math.round(max*j/step/5),0,0,r*.175)}
   c.restore()
  }
  print(label,0,r*.43,Math.max(9,r*.156),'#b1c5cc')
  c.rotate(-2.36+4.72*clamp(v/max,0,1));path([[0,10],[-2,1],[0,-r+10],[2,1]],col);circle(0,0,4.6,'#939ca1');circle(0,0,2,dark)
  c.restore()
 }
 function attitude(x,y,r){
  c.save();c.translate(x,y);circle(0,0,r+6,'#080e13');circle(0,0,r+3,'#77868e')
  circle(0,0,r,'#315d91');c.clip()
  c.save();c.rotate(p.bank);c.translate(0,p.pitch*r*1.26)
  rect(-r*2,-r*2,4*r,r*2,grad(0,-r,0,0,'#1359a0','#6dbcec'))
  rect(-r*2,0,4*r,r*2,grad(0,0,0,r,'#9c693d','#673816'))
  rect(-2*r,-1,4*r,2,ivory)
  for(let i=-5;i<=5;i++)if(i){const a=i%2?9:19;rect(-a,i*r*.145,a*2,1,ivory)}
  c.restore()
  for(let s of [-1,1])path([[s*r*.7,0],[s*r*.27,0],[s*r*.27,6]],'#ffdc62',3)
  circle(0,0,2.3,'#ffd457');c.restore()
 }
 function handle(x,y,v){
  rect(x-15,y-61,30,134,'#11181d',8)
  for(let i=-5;i<=5;i++)rect(x-22,y+i*10,8,1,ivory)
  const yy=y-v*48
  rect(x-5,Math.min(yy,y),10,Math.abs(yy-y)+12,grad(x-6,0,x+6,0,'#647078','#d8dcde','#3c4346'))
  rect(x-31,yy-10,62,32,'#0008',11)
  rect(x-33,yy-15,66,29,grad(0,yy-15,0,yy+14,'#95a1a6','#3b474f','#181d20','#101518'),9)
  rect(x-26,yy-8,52,2,'#eae7da')
 }
 if(d){
  screen(-358,23,322,173);screen(-10,23,368,173)
  const v=d.speed*3.6,limit=d.current.v
  dial(-265,111,78,'km/h',v,160,8,teal)
  c.beginPath();c.arc(-265,111,72,-3.93,-3.93+4.72*limit/160);c.strokeStyle=amber;c.lineWidth=3;c.stroke()
  print(Math.round(v),-124,66,46,ivory)
  print('km/h',-124,98,12)
  rect(-178,117,108,53,'#222e39',6)
  print('LIMITE  ·  '+(d.current.estimate?'EST.':'OSM'),-124,129,11,amber)
  print(limit,-124,153,25,amber)
  const s=d.signal,light=aspect(d,s),lamp=lampColors[light]
  circle(14,46,8,lamp);print(aspectNames[light]+'   '+s.ref,32,44,16,lamp,'left',185)
  print(metres(s.at-d.travel),342,44,17,ivory,'right')
  print(s.mapped?'Position OSM':'Position simulée',32,65,12,'#a5bac6','left')
  print(d.next,6,93,19,ivory,'left',235);print(metres(d.length-d.travel),341,94,17,teal,'right')
  rect(6,113,332,5,'#375367');rect(6,113,332*d.travel/d.length,5,teal)
  const next=d.future
  print(next?'Limite suivante   '+next.v+' km/h   ·   '+metres(next.begin-d.travel):'Arrêt   ·   '+metres(d.left),6,139,14,amber,'left')
  print('Cible   '+Math.floor(d.safe*3.6)+' km/h',6,174,15,teal,'left')
  print('Pente  '+Math.round(d.grade*1000)+' ‰',340,174,14,ivory,'right')
  if(small)print(d.lever>0?'T'+d.lever:d.lever<0?'F'+(-d.lever):'N',-69,57,19,teal)
  if(!small){
   dial(-474,102,57,'FREIN  bar',Math.max(0,-d.force*3.6,d.braking?2:0,d.urgent?5:0),6,6,amber)
   print(d.doors>0?'PORTES OUVERTES':'PORTES VERROUILLÉES',-474,181,12,d.doors>0?amber:teal)
   handle(462,110,d.lever/(d.lever>0?5:7));print(d.lever>0?'TRACTION  '+d.lever:d.lever<0?'FREIN  '+(-d.lever):'NEUTRE',463,31,13)
   print(d.lights?'FEUX  ●':'FEUX  ○',466,193,12,d.lights?teal:ivory)
  }
 }else{
  flightPanel(p,c,{screen,dial,attitude,handle,rect,path,print,grad,circle,small,bolt})
 }
 for(let s of [-1,1])for(let k of [53,192])bolt(s*376,k)
 c.restore()
}

function flightPanel(p,c,{screen,dial,attitude,handle,rect,path,print,grad,circle,small,bolt}){
 const kt=p.v*1.94384,ft=(p.y+1000)*3.28084,hdg=((90-p.heading*180/pi)%360+360)%360
 const cyan='#77ebef',green='#83ec9e',gold='#ffcc69'
 const map=(x,y,w,h)=>{
  screen(x,y,w,h)
  c.save();rect(x+3,y+3,w-6,h-6,'#233b38');c.clip()
  const zoom=w/5500
  c.save();c.translate(x+w/2,y+h*.61);c.rotate(p.heading-pi/2)
  c.filter='brightness(.65) saturate(.7)'
  c.save();c.translate(-4700*zoom,-4700*zoom)
  aerial(c,p.x-4700,p.z-4700,9400,9400,9400*zoom,9400*zoom)
  c.restore();c.filter='none'
  c.translate(-p.x*zoom,-p.z*zoom);c.scale(zoom,zoom)
  path([runway(0),runway(1030)],'#ffb654',5/zoom)
  for(let [x,z] of [[450,410],[-5605,4885],[8750,11795]])circle(x,z,4/zoom,cyan)
  c.restore()
  c.translate(x+w/2,y+h*.61)
  for(let r of [h*.29,h*.58]){c.beginPath();c.arc(0,0,r,0,2*pi);c.strokeStyle='#d2efe781';c.stroke()}
  path([[0,-12],[2,-3],[13,2],[13,4],[2,2],[1,9],[5,12],[-5,12],[-1,9],[-2,2],[-13,4],[-13,2],[-2,-3]],'#fff')
  c.restore()
  rect(x+3,y+3,w-6,25,'#03121fee')
  print('LSGC',x+11,y+15,13,cyan,'left')
  print('CAP  '+Math.round(hdg)+'°',x+w-12,y+15,13,green,'right')
 }
 if(p.jet){
  screen(-352,23,344,173)
  attitude(-180,112,70)
  for(let [x,v,step,unit] of [[-304,kt,10,'KT'],[-55,ft,100,'FT']]){
   rect(x-37,28,74,161,'#182534',4)
   for(let n=-2;n<=2;n++){
    const u=Math.floor(v/step)+n
    if(u>=0)print(u*step,x,106-(u-v/step)*23,12,'#b6c6d2')
   }
   rect(x-34,91,68,31,'#070d11',4);print(Math.round(v),x,106,20,green)
   print(unit,x,177,11,cyan)
  }
  print('HDG   '+Math.round(hdg)+'°',-180,186,12,cyan)
  map(16,23,222,173)
  screen(260,23,95,173)
  print('N1   %',307,41,12)
  for(let j of [0,1]){
   const x=278+j*34,v=22+76*p.gas
   rect(x,63,23,97,'#273746',3);rect(x,160-v*.95,23,v*.95,green,2)
   print(v.toFixed(1),x+11,176,11)
  }
 }else{
  for(let [x,y,n,v,m,k] of [[-293,64,'KNOTS',kt,180,9],[-68,64,'FT ×100',ft/100,100,10],[-293,161,'RPM ×100',7+p.gas*19,30,6],[-68,161,'CAP',hdg,360,8]])dial(x,y,46,n,v,m,k)
  attitude(-180,106,62)
  map(12,25,214,165)
  screen(247,25,107,165)
  for(let [i,n,v] of [[0,'GAZ',Math.round(p.gas*100)+' %'],[1,'VITESSE',Math.round(kt)+' kt'],[2,'ALTITUDE',Math.round(ft)+' ft']]){
   print(n,300,43+i*51,11,cyan);print(v,300,65+i*51,18,green)
  }
 }
 if(!small){
  handle(470,104,p.gas*2-1)
  if(p.jet)handle(519,104,p.gas*2-1)
  print('THROTTLE',p.jet?496:470,31,12)
  for(let x of [-516,-466,-416]){
   bolt(x,85);rect(x-10,103,20,45,'#10171c',6);rect(x-7,107,14,20,grad(0,106,0,126,'#566571','#8697a2','#25353e'),4)
   circle(x,162,4,green)
  }
  print('BAT       NAV       PITOT',-467,61,11)
 }
 // Moving yoke, in front of the lower panel.
 c.save();c.translate(-180,218-p.pitch*25);c.rotate(p.bank*.58)
 for(let i of [22,17,10]){
  path([[-76,-40],[-74,-12],[-32,2],[32,2],[74,-12],[76,-40]],i===22?'#080c10':i===17?'#323b44':'#161d25',i)
 }
 rect(-34,-16,68,35,grad(0,-14,0,17,'#495562','#182029'),9)
 print('✚',0,0,17,'#e6eaef')
 rect(-82,-47,12,5,'#d94d35',2);c.restore()
 if(!small)rect(-144,222,288,36,'#0a1720',8)
 if(!small)print(Math.round(p.v*3.6)+' km/h     ·     Sol  '+Math.round(p.agl)+' m     ·     '+Math.round(p.gas*100)+' %',0,240,15,gold)
}
