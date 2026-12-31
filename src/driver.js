import {routes} from './railData.js'
import {sampleLine,nextStop} from './line.js'
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
export function createDriver(run,n){
 const d={run,n,half:n?42.95:32.73,assist:true,lights:true,rate:1,doors:1,closing:false,forward:false,lever:0,speed:0,force:0,urgent:'',grade:0}
 section(d)
 return d
}
function section(d){
 const {run,n,half}=d,{index,dir,links,stops}=run
 const link=links[dir>0?index:index-1],{a,b,length,sign,leg}=link
 const start=dir>0?a:b
 const route=routes[n===0?0:leg===links[0].leg?1:2]
 const limits=[],signals=[]
 // Speed reductions apply to the front, increases wait for the last axle.
 for(let i=0;i<route.limits.length;i++){
  const [s,v,estimate]=route.limits[i]
  const end=route.limits[i+1]?.[0]??Infinity
  const begin=(dir===1?s-start:start-end)-half
  const finish=(dir===1?end-start:start-s)+half
  if(begin<=length&&finish>=0)limits.push({begin,finish,v,estimate:!!estimate})
 }
 limits.sort((a,b)=>a.begin-b.begin)
 const post=(at,kind,ref='',mount='left',mapped=false)=>signals.push({at,kind,ref,mount,mapped})
 for(const [s,f,ref,type,mount] of route.signals){
  const at=dir*(s-start)-half
  if(f===dir&&at>20&&at<length-30)post(at,type,ref,mount,true)
 }
 // A virtual block in each line can be occupied, independent of real traffic.
 const block=(n===0&&Math.min(index,index+dir)===1||n===1&&Math.min(index,index+dir)===0)?Math.round(length*.55):null
 if(block)post(block,'block','B')
 if(!signals.some(q=>q.at<180&&q.kind==='exit'))post(65,'exit','D')
 post(length+26,'end','S')
 for(let at=1350;at<length-1000;at+=1550)
  if(!signals.some(s=>Math.abs(s.at-at)<480))post(at,'intermediate')
 for(const stop of [block,length+26].filter(Boolean)){
  const at=stop-Math.min(950,length*.47)
  if(!signals.some(s=>s.kind==='distant'&&Math.abs(at-s.at)<230))post(at,'distant','S*')
 }
 signals.sort((a,b)=>a.at-b.at)
 Object.assign(d,{link,dir,start,length,limits,signals,block,released:!block,holding:0,travel:0,rate:1,lever:0,speed:0,force:0,
  pending:false,ackTime:0,atStation:true,closing:false,switched:false,grade:0,
  here:stops[index].name,next:stops[index+dir].name,destination:stops[dir===1?stops.length-1:0].name})
 updateAdvice(d)
}
export function aspect(d,s){
 if(s.kind==='end'||s.kind==='block'&&!d.released||s.kind==='exit'&&d.atStation&&(!d.forward||d.doors>0||d.urgent))return 'stop'
 if(s.warn)return 'warn'
 return s.kind==='distant'?'clearDistant':'clear'
}
function updateAdvice(d){
 const x=d.travel
 let current={v:Infinity}
 for(const l of d.limits)if(x>=l.begin&&x<l.finish&&l.v<current.v)current=l
 const target=d.released?d.length:d.block-18
 const left=Math.max(0,target-x)
 let safe=Math.min(current.v/3.6,Math.sqrt(1.05*left)),future=null
 for(const l of d.limits)if(l.begin>x&&l.begin<target&&l.v<current.v){
  safe=Math.min(safe,Math.sqrt((l.v/3.6)**2+1.02*(l.begin-x)))
  future??=l
 }
 // Link each warning to the next stop aspect. Combined signals have two heads.
 let red=false
 for(let j=d.signals.length-1;j>=0;j--){
  const item=d.signals[j]
  item.warn=false
  if(aspect(d,item)==='stop')red=true
  else{item.warn=red;red=false}
 }
 const signal=d.signals.find(s=>s.at>x)
 Object.assign(d,{left,target,safe,future,current,signal})
}
export function command(d,k){
 const rest=d.speed===0
 if(k==='space'){d.urgent='Urgence';d.lever=-7;d.rate=1}
 if(k==='ack'){
  d.pending=false
  if(rest&&d.urgent){d.urgent='';d.lever=0;d.force=0}
 }
 if(k==='assist')d.assist=!d.assist
 if(k==='lamp')d.lights=!d.lights
 if(k==='rate')d.rate=d.rate===1?3:d.rate===3?8:1
 if(d.urgent)return
 if(k==='direction'&&rest&&d.lever===0)d.forward=!d.forward
 if(k==='doors'&&rest&&d.atStation&&d.lever<=0)d.closing=!d.closing
 if(k==='neutral')d.lever=0
 if(k==='down')d.lever=Math.max(-7,d.lever-1)
 if(k==='up'&&(d.lever<0||d.forward&&d.closing&&d.doors===0&&(d.released||d.left>0)))d.lever=Math.min(5,d.lever+1)
}
export function advanceDriver(d,delta){
 let time=delta*d.rate
 while(time>0){
  const dt=Math.min(.05,time)
  time-=dt
  d.doors=clamp(d.doors+(d.closing?-1:1)*dt/1.55,0,1)
  updateAdvice(d)
  if(d.pending&&!d.urgent&&(d.ackTime-=dt/d.rate)<=0){command(d,'space');d.urgent='Vigilance'}
  if(!d.released&&d.left<9&&!d.speed){
   d.lever=0;d.rate=1
   if((d.holding+=dt)>=6){d.released=true;d.pending=false;updateAdvice(d)}
   continue
  }
  if(d.atStation&&(!d.forward||d.doors>0||!d.closing||d.lever<=0||d.urgent))continue
  d.atStation=false
  const pos=d.start+d.travel*d.dir,leg=d.link.leg
  d.grade=clamp((sampleLine(leg,pos+30*d.dir)[1]-sampleLine(leg,pos-30*d.dir)[1])/60,-.045,.045)
  const drag=.021+.000058*d.speed*d.speed+d.grade*9.81
  let effort=d.lever<0?d.lever*.16:d.lever*.214*Math.min(1,17/Math.max(1,d.speed))
  d.force+=clamp(effort-d.force,-1.55*dt,1.02*dt)
  let a=d.force-drag
  const v=d.speed
  d.braking=false
  if(d.assist){
   const ceiling=(d.safe-v)*2.3
   if(a>ceiling){a=Math.max(-1.15,ceiling);d.braking=true}
  }
  if(!d.assist&&(v*3.6>d.current.v+4||v*v>2.1*d.left+1)){
   command(d,'space');d.urgent='Contrôle de vitesse'
  }
  if(d.urgent)a=-1.38
  d.speed=Math.max(0,v+dt*a)
  if(v===0&&d.lever<=0)d.speed=0
  const move=(d.speed+v)*.5*dt
  if(d.signal?.warn&&d.travel+move>=d.signal.at){
   d.pending=true;d.ackTime=10;d.rate=1
  }
  d.travel=Math.min(d.target,d.travel+move)
  if(d.travel>=d.target||d.left<.35&&d.speed<.65){
   d.travel=d.target;d.speed=0;d.lever=0;d.force=0
  }
  if(d.released&&d.length-d.travel<8&&!d.speed){
   const facing=d.dir*d.link.sign
   nextStop(d.run);section(d)
   d.switched=facing!==d.dir*d.link.sign
   if(d.switched)d.forward=false
   break
  }
 }
 updateAdvice(d)
 return {leg:d.link.leg,sign:d.link.sign,s:d.start+d.travel*d.dir,speed:d.speed,door:d.doors,open:d.doors===1,
  stopped:d.atStation,remaining:d.length-d.travel,here:d.here,next:d.next,destination:d.destination}
}
