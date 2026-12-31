// Local tracks sampled from the same OpenStreetMap extract as the platforms.
// u increases towards the north-east. The short shuttle reverses outside the station.
const tracks=[
 [[144,34.1],[154,34.6],[171,36.6],[191,40.6],[228,49.5],[255,57],[290,69],[320,82]],
 [[170,44.78],[185,45.8],[201,47.9],[228,54.4],[255,62.5],[290,75],[320,88]],
 [[158,49.1],[171,49.7],[194,52.6],[216,56.9],[228,58.7],[255,66.4],[290,78.8],[320,92]],
 [[182,61],[195,61.1],[216,63],[235,66],[255,70.5],[290,83],[320,96]],
 [[180,65.1],[192,65.3],[214,67.4],[237,71.8],[255,76],[290,87.6],[320,100]],
 [[191,76.7],[210,77.1],[236,79.8],[256,83.5],[275,88.4],[290,93.1],[320,104]]
]
const bound=x=>Math.max(0,Math.min(x,1))
const ease=x=>bound(x)**2*(3-2*bound(x))
export const lines=[
 {route:0,start:30,count:3,color:0xd82834,name:'Le Locle',offset:49},
 {route:1,start:9,count:4,color:0xba202d,name:'Neuchâtel',offset:3},
 {route:3,start:-5,count:4,color:0xd9222b,name:'Bienne',offset:26},
 {route:5,start:25,count:4,color:0xad2932,name:'Delémont',offset:38}
]
export const period=60
export function track(k,u){
 const nodes=tracks[k]
 let d=nodes[0][1]
 for(let i=1;i<nodes.length;i++){
  const [a,p]=nodes[i-1],[b,q]=nodes[i]
  if(u<a)break
  d=p+(q-p)*bound((u-a)/(b-a))
  if(u<=b)break
 }
 return {d,rise:Math.max(0,u-140)*.019}
}
export function service(t,line){
 const phase=((t+line.offset)%period+period)%period
 const door=Math.min(ease(phase/1.4),ease((22-phase)/1.4))
 const open=phase>=1.4&&phase<20.6
 const delta=phase<23?0:phase<41?(phase-23)/18:phase<42?1:(60-phase)/18
 const active=phase>23&&phase<41||phase>42
 const length=line.route===5?162:186
 const displacement=length*(1-Math.cos(Math.PI*delta))/2
 const speed=active?Math.sin(Math.PI*delta)*length*Math.PI/36:0
 return {phase,door,open,speed,u:line.start+displacement,
  status:phase<1.4?'Ouverture':open?'À quai':phase<23?'Fermeture':phase<41?'Départ':phase<42?'Demi-tour':'Arrivée',
  seconds:Math.ceil(open?20.6-phase:phase<1.4?1.4-phase:61.4-phase)}
}

// Runway centre line from the south-west threshold. The return leg is
// offset to the north-west. Two aircraft share a staggered traffic pattern.
const speed=36,radius=330,turn=Math.PI*radius/speed,straight=2250/speed
const final=25
export const touchdown=50+2*turn+straight+final
const rollout=touchdown+29,curve=Math.PI*16/8
const back=rollout+curve+92.5
export const circuit=back+curve+3
export function runway(u,d=0){return [-2426.5+.81684*u+.57687*d,2310.9-.57687*u+.81684*d]}
export function flight(t){
 const s=(t%circuit+circuit)%circuit
 let u=18,d=0,y=0,heading=0,pitch=0,bank=0,v=0,label=''
 if(s<20){
  v=s*1.8;u+=.9*s*s
  label=s<17?'Accélération':'Décollage'
  pitch=.125*ease((s-17)/3)
 }else if(s<50){
  const a=s-20
  u=378+speed*a;v=speed
  pitch=.125
  label=a<6?'Décollage':'Montée'
 }else if(s<50+turn){
  const a=(s-50)/turn
  heading=Math.PI*a
  u=1458+radius*Math.sin(heading);d=radius*(Math.cos(heading)-1)
  v=speed;bank=-.38*Math.sin(heading);label='Premier virage'
 }else if(s<50+turn+straight){
  const a=(s-50-turn)/straight
  heading=Math.PI;u=1458-2250*a;d=-2*radius
  v=speed;label='Vent arrière'
 }else if(s<touchdown-final){
  const a=(s-50-turn-straight)/turn
  heading=Math.PI*(1+a)
  u=-792+radius*Math.sin(heading);d=radius*(Math.cos(heading)-1)
  v=speed;bank=.38*Math.sin(heading);label='Dernier virage'
 }else if(s<touchdown){
  const a=touchdown-s
  v=speed;u=108-speed*a
  y=66*(a/25)*(.55+.45*ease(a/5))
  pitch=-.046+.134*ease(1-a/3.4)
  label=a>5?'Approche':'Atterrissage'
 }else if(s<rollout){
  const a=s-touchdown
  v=36-a*28/29;u=108+a*(36-14*a/29)
  pitch=.088*(1-ease(a/2.4))
  label=a<4?'Atterrissage':'Freinage'
 }else if(s<back){
  const a=Math.min(Math.PI,(s-rollout)*8/16)
  u=746+16*Math.sin(a)-Math.max(0,s-rollout-curve)*8
  d=16*(1-Math.cos(a));heading=-a;v=8;label='Roulage'
 }else{
  const a=Math.min(Math.PI,(s-back)*8/16)
  const run=Math.max(0,s-back-curve)
  u=6-16*Math.sin(a)+run*(8-run*4/3);d=16*(1+Math.cos(a));heading=-Math.PI-a
  v=8-run*8/3;label='Alignement'
 }
 // Smoothly clear the higher ground north-west of the airfield before
 // descending on base. Match the final approach sink rate at the join.
 if(s>=20&&s<touchdown-final){
  const keys=[[20,0,4.5],[55,155,2.3],[73,178,0],[129,178,0],
   [150,142,-3.7],[touchdown-final,66,-66/final]]
  const j=keys.findIndex(p=>p[0]>s)
  const [a,h,m]=keys[j-1],[b,k,n]=keys[j],dur=b-a,f=(s-a)/dur,g=1-f
  y=h+(k-h)*ease(f)+dur*f*g*(m*g-n*f)
  const climb=6*(k-h)*f*g/dur+m*g*(1-3*f)+n*f*(3*f-2)
  pitch=Math.atan2(climb,speed)+.027*ease((s-20)/8)
 }
 return {u,d,y,heading,pitch,bank,v,label,s}
}
