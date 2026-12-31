import {ready,flyPlane} from './flying.js'
let pilot=null
function startPilot(index){
 mode(false);select(null);$('notice').hidden=true;keys={};held=joyX=joyY=0;watchPlane=index
 pilot=ready(aircraft[index].jet,height)
 document.body.classList.add('planeView','piloting','cockpit')
 for(const plane of aircraft)plane.root.visible=false
 camera.fov=73;camera.updateProjectionMatrix();dirty=true
}
function toggleCabin(){
 pilot.cockpit=!pilot.cockpit
 document.body.classList.toggle('cockpit',pilot.cockpit)
 aircraft[watchPlane].root.visible=!pilot.cockpit
 dirty=true
}
function flyManual(dt){
 const p=pilot
 flyPlane(p,dt,{
  power:Number(!!(keys.z||keys.w))-Number(!!keys.s),
  lift:clamp(Number(!!keys.ArrowUp)-Number(!!keys.ArrowDown)-joyY,-1,1),
  turn:clamp(Number(!!(keys.ArrowRight||keys.d))-Number(!!(keys.ArrowLeft||keys.q||keys.a))+joyX,-1,1),
  brake:keys.b
 },height)
 const plane=aircraft[watchPlane]
 plane.root.position.set(p.x,p.y,p.z)
 plane.root.rotation.set(p.bank,p.heading,p.pitch,'YXZ')
 plane.rotor.rotation.x+=dt*(5+p.gas*55)
 if(p.failed){p.v=0;p.gas=0}
 if(!p.failed&&p.air&&p.agl<28&&roof(p.x,p.z)>p.y+.4)p.failed='Contact avec un bâtiment'
}
function pilotCamera(){
 const p=pilot,theta=p.heading,scale=p.jet?1.49:1
 const offset=p.cockpit?(p.jet?3:.83):-17
 const angle=theta+(p.cockpit?0:.36)
 X=p.x+scale*offset*Math.cos(angle);Z=p.z-scale*offset*Math.sin(angle)
 yaw=pi/2-angle
 pitch=p.cockpit?p.pitch-.068:-.218
 eye=p.y+scale*(p.cockpit?2.014+offset*Math.sin(p.pitch):5.51)
 if(!p.cockpit)eye=Math.max(eye,height(X,Z)+1.5)
 altitude=eye-height(X,Z);p.roll=p.cockpit?p.bank:0
}
function pilotHud(set){
 const p=pilot
 const label=p.failed||(p.air?p.v<(p.jet?37:25)?'Vitesse faible':p.agl<20?'Montée / approche':'En vol':p.v>=(p.jet?36:24)?'↑  Lever le nez':p.v>1?'Roulage':'Z ou W  ·  Mettre les gaz')
 set('jTitle',(p.jet?'Jet':'Monomoteur')+'   ·   '+label)
 set('jMain',p.cockpit?'Vue extérieure':'Cockpit')
 set('jSecond','Revenir en piste')
 set('jThird',p.jet?'Monomoteur':'Jet')
 set('speedAir',Math.round(p.v*3.6)+' km/h')
 set('powerAir',Math.round(p.gas*100)+' %')
 set('heightAir',Math.round(p.agl)+' m')
 const bearing=a=>String((Math.round(a*180/pi)%360+360)%360).padStart(3,'0')+'°'
 set('compassAir',bearing(pi/2-p.heading))
 const [rx,rz]=runway(495),range=dist(rx-p.x,rz-p.z)
 $('homeAir').hidden=!p.air
 set('homeAir','Les Éplatures   ·   '+(range/1000).toFixed(1)+' km   ·   cap '+bearing(Math.atan2(rx-p.x,p.z-rz)))
 $('attitude').style.transform='rotate('+p.bank+'rad) translateY('+(p.pitch*60)+'px)'
}
function wirePilot(){
 for(const btn of document.querySelectorAll('[data-control]')){
  const key=btn.dataset.control
  btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys[key]=true}
  btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=()=>{keys[key]=false}
 }
}
