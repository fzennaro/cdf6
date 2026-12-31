import {CatmullRomCurve3,Vector3 as V} from 'three'

const tau=Math.PI*2
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const smooth=t=>(t=clamp(t),t*t*(3-2*t))
const wrap=(x,n)=>x-n*Math.floor(x/n)

// One circuit connects the low and high forks. The same spline builds the wood
// and provides a tangent frame for the animal's grip.
export function canopy(shortcut=false){
 const branch=new CatmullRomCurve3([
  [1,1.4,-.035],[.76,1.24,.213],[.29,1.41,.265],[-.27,1.68,.245],
  [-.79,1.82,.159],[-.99,1.94,-.074],[-.77,2.086,-.318],
  ...(shortcut?[[-.23,1.935,.025],[.32,1.876,.08]]:[[-.25,2.136,-.342],[.32,2.028,-.335]]),[.81,1.77,-.282]
 ].map(p=>new V(...p)),true)
 branch.arcLengthDivisions=640
 return branch
}

export function branchFrame(branch,distance){
 const u=wrap(distance/branch.getLength(),1),pivot=branch.getPointAt(u)
 const x=branch.getTangentAt(u).negate(),z=new V(-x.z,0,x.x).normalize()
 const y=new V().crossVectors(z,x)
 return {pivot,x,y,z}
}

export const snakeLength=1.47
export const snakeSteps=118
// The paths share the entry and exit. Switch at the common start of the
// next lap, before the fork, so the feet stay fixed to the same piece of wood.
export function climb(branches,rng){
 const advance=pace(rng,.114,6.36,1.5)
 let path=branches[0],origin=-.885
 return dt=>{
  const {distance}=advance(dt)
  if(distance-origin>=path.getLength()){
   origin+=path.getLength()
   path=branches[rng()<.5?1:0]
  }
  return {...branchFrame(path,distance-origin),distance}
 }
}

// Each half of the route starts in a spiral. The opposite spiral is entered
// tangentially after a winding traverse. Distance, not time, indexes the spine.
export function pythonRoute(){
 const knots=[]
 for(const sign of [1,-1]){
  for(let j=0;j<=48;j++){
   const a=Math.PI/2+3*Math.PI*j/48,r=.105+.19*j/48
   knots.push(new V(sign*(-.663+r*Math.cos(a)),0,sign*r*Math.sin(a)))
  }
  for(const [x,z] of [[-.45,-.28],[-.145,-.07],[.12,.057],[.405,-.086],[.55,-.122]]){
   knots.push(new V(sign*x,0,sign*z))
  }
 }
 const path=new CatmullRomCurve3(knots,true)
 path.arcLengthDivisions=2200
 const length=path.getLength()
 const table=Array.from({length:3000},(_,i)=>path.getPointAt(i/3000))
 const pts=Array.from({length:snakeSteps+1},()=>new V())
 const raised=new Float32Array(pts.length)
 // Tail first. A crossing rides over the earlier coils and settles as the
 // taper passes through. Spread the lift along the backbone, avoiding kinks.
 function pose(distance){
  for(let j=0;j<=snakeSteps;j++){
   const u=wrap((distance-snakeLength*(1-j/snakeSteps))/length,1)*table.length,k=Math.floor(u)
   const p=pts[j].copy(table[k]).lerp(table[(k+1)%table.length],u-k)
   const central=smooth((.47-Math.abs(p.x))/.34)
   p.z+=central*.047*Math.sin(1.86*distance+5*p.x)
   p.z-=.043
   raised[j]=0
   for(let i=0;i<j-12;i++){
    const dx=pts[i].x-p.x,dz=pts[i].z-p.z
    const height=.093*smooth((i+1)/31)
    const weight=smooth((.15-Math.hypot(dx,dz))/.085)
    if(weight)raised[j]=Math.max(raised[j],weight*(height+raised[i]))
   }
  }
  for(let j=0;j<=snakeSteps;j++){
   let h=0,total=0
   for(let i=Math.max(0,j-6);i<=Math.min(snakeSteps,j+6);i++){
    const w=7-Math.abs(j-i);h+=w*raised[i];total+=w
   }
   pts[j].y=h/total+.032*smooth((j-102)/13)*(.56+.44*Math.sin(4*distance))
  }
  return pts
 }
 return {length,pose}
}

// Stepped pace with short pauses. Resting never rewinds the animation.
export function pace(rng,base,walk,pause){
 let speed=0,goal=base,left=walk*.66,distance=0
 return dt=>{
  left-=dt
  if(left<=0){
   goal=goal?0:base*(.76+.47*rng())
   left=(goal?walk:pause)*(.59+.82*rng())
  }
  speed+=(goal-speed)*(1-Math.exp(-dt*6.5))
  distance+=dt*speed
  return {distance,speed}
 }
}

export function hopping(rng){
 let current=new V(.12,0,.025),target,heading=-.46,turn,start,elapsed=0,duration,rest=.52
 function choose(){
  start=heading
  // Draw a fresh landing point from the interior of the moss bank.
  for(let i=0;i<20;i++){
   const angle=rng()*tau,r=.45+.55*rng()
   target=new V(.654*r*Math.cos(angle),0,.237*r*Math.sin(angle))
   if(target.distanceTo(current)>.27&&target.distanceTo(current)<.66)break
  }
  const d=target.sub(current).clampLength(0,.66)
  turn=wrap(Math.atan2(d.x,d.z)-start+Math.PI,tau)-Math.PI
  duration=.265+.25*d.length()
  rest=1.1+rng()*2.05
 }
 choose();rest=.46
 return dt=>{
  elapsed+=dt
  if(elapsed>=rest+.44+duration+.16){
   current.add(target);elapsed=0;choose()
  }
  const t=elapsed-rest-.44,u=clamp(t/duration)
  heading=start+turn*smooth((t+.44)/.405)
  const point=current.clone().addScaledVector(target,u)
  const air=4*u*(1-u)
  point.y=air*duration*duration*1.226
  const squash=smooth((t+.14)/.13)*(1-smooth(t/.055))+smooth((t-duration+.037)/.06)*(1-smooth((t-duration)/.14))
  return {point,heading,air,squash,u}
 }
}

export function wallCrawl(rng){
 let point=new V(.11,-.054,0),angle=.84,wanted=.84,goal=new V(-.47,.28,0),pause=.42
 let run=0
 return dt=>{
  if(pause>0)pause-=dt
  else if(point.distanceTo(goal)<.072){
   pause=.47+1.45*rng()
   goal.set((rng()-.5)*1.24,(rng()-.5)*.61,0)
  }
  wanted=Math.atan2(point.x-goal.x,goal.y-point.y)
  const delta=wrap(wanted-angle+Math.PI,tau)-Math.PI
  angle+=clamp(delta,-dt*3.25,dt*3.25)
  const travel=pause>0?0:dt*(.18+.069*Math.sin(run*16))*Math.max(0,Math.cos(delta))
  point.x-=Math.sin(angle)*travel
  point.y+=Math.cos(angle)*travel
  run+=travel
  return {point,angle,run}
 }
}
