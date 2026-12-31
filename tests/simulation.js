// Injected only with node build.mjs --test-page. Replays all individuals on
// the same geometry and obstacle list that were loaded by the browser.
window.verifyHabitat = () => {
 let state=30107
 const random=()=>((state=state*16807%2147483647)/2147483647)
 const herd=zMotion.map(a=>({...a,goal:null,travel:0}))
 for(const a of herd)if(a.pool)swimOtter(a,0,0,true)
 let count=0
 for(let step=0;step<2400;step++){
  for(let a of herd){
   const x=a.x,z=a.z
   if(a.pool)swimOtter(a,(step+1)*.05,.05,true)
   else roam(a,.05,herd,random)
   if(!a.area.valid(x,z,a.x,a.z,a.radius))throw Error(a.type+' hors du secteur '+a.id)
   if(herd.some(b=>b!==a&&b.area===a.area&&Math.hypot(a.x-b.x,a.z-b.z)<a.radius+b.radius))throw Error('Collision '+a.type)
   count++
  }
 }
 return {animals:herd.length,checks:count,stationary:herd.filter(a=>a.travel<.5).map(a=>a.type),min:Math.min(...herd.map(a=>a.travel)),max:Math.max(...herd.map(a=>a.travel))}
}
window.cameraAngles=()=>[yaw,pitch]
window.setView=(x,z,a,b)=>{X=x;Z=z;yaw=a;pitch=b;eye=height(x,z)+altitude;dirty=true}
window.gareStep=(u,d,r)=>{
 yaw=r?pi/2-stationYaw:pi-stationYaw;pitch=.006
 let [x,z]=world(u,d),n=Math.max(1,Math.ceil(dist(x-X,z-Z)/.21)),dx=(x-X)/n,dz=(z-Z)/n
 for(let j=0;j<n;j++)move(dx,dz)
 dirty=true;return [...stationXY(X,Z),walkLevel(X,Z)]
}
window.travelTime=(time,air=false)=>{
 if(air){airClock=time;positionPlanes()}else{railClock=time;positionTrains()}
 dirty=true
 return {rail:trains.map(t=>[t.state.u,t.state.open]),alt:aircraft.map(a=>a.state.y),touchdown,circuit}
}
window.surveyTrip=()=>{
 let out={min:1e6,below:[],invalid:[],collision:[],points:0}
 scene.traverse(o=>{if(o.geometry?.boundingSphere&&!Number.isFinite(o.geometry.boundingSphere.radius))out.invalid.push(o.id)})
 for(let t=0;t<circuit;t+=.4){
  const a=flight(t);if(a.y<2)continue
  const [x,z]=runway(a.u,a.d)
  const y=20+4.7*clamp((a.s-50)/(touchdown-50),0,1)+a.y
  out.points++
  let h=roof(x,z)
  out.min=Math.min(out.min,y-h)
  if(y<h+.3)out.below.push([t,x,z,y,h])
 }
 for(let k of [0,1,3,5]){
  for(let u=0;u<=294;u+=2){
   const {d,rise}=track(k,u),[x,z]=world(u,d)
   const h=roof(x,z)
   if(h>rise-4.65&&h<rise-.95)out.collision.push([k,u,h])
  }
 }
 return out
}

window.railQA={
 jump(i){jump(visitors[i],true)},
 next(){nextStop(onboard.train.run);onboard.train.run.t=2;positionTrains();dirty=true;return onboard.train.state.here},
 go(t){const r=onboard.train.run;r.t=t;positionTrains();dirty=true},
 flight(index){startPilot(index);keys.z=true;keys.ArrowUp=true;flyManual(14);keys={};dirty=true;return {...pilot}},
 info(){return [X,eye,Z,watchPlane,onboard?.train.state.here,pilot?.agl]}
}
window.cabQA={
 move(t){advanceDriver(driver,t);positionTrains();dirty=true},
 state(){return [driver.travel,driver.speed,driver.current.v,driver.pending,driver.urgent,driver.lever]},
 zoo(i){zooStop(i)},
 otters(){return zMotion.filter(a=>a.type.includes('otter')).map(a=>[a.id,a.x,a.z,a.radius,a.rig,a.area.x0,a.area.x1,a.area.z0,a.area.z1])},
 pools(){return [[251,-368],[267,-359],[268,-374.5]].map(([x,z])=>[height(x,z),height(x-3,z),height(x+3,z),height(x,z+2),height(x,z-2)])}
}
window.vivaQA={
 advance(seconds){
  for(let t=0;t<seconds;t+=.04)gallery.animate(0,.04)
  return gallery.focus(caseNo).toArray()
 },
 show(i){showExhibit(i,true)}
}
