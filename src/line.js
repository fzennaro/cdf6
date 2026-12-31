// All distances in metres. A segment joins two successive scheduled stops.
// The sign of a leg preserves the same physical car order through reversals.
export function timetable(legs){
 const links=[],stops=[]
 for(const [leg,sign] of legs){
  const {p,st}=leg
  let s=leg.s=[0]
  for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][2]-p[i-1][2]))
  for(const [i,name] of st){
   const last=stops.at(-1)
   if(last?.name===name)continue
   if(last){
    const a=last.leg===leg?last.s:0,length=s[i]-a
    const v=Math.min(26,Math.sqrt(length*.72)),ramp=v/.8
    links.push({a,b:s[i],length,v,ramp,duration:length/v+ramp,leg,sign})
   }
   stops.push({name,leg,s:s[i],sign})
  }
 }
 return {stops,links,index:0,dir:1,t:2,rate:1}
}
export function summon(run,index){
 Object.assign(run,{index,dir:index===run.stops.length-1?-1:1,t:2,rate:1})
}
const wait=27
export function nextStop(run){
 const index=run.index+run.dir
 Object.assign(run,{index,t:0,rate:1})
 if(!index||index===run.stops.length-1)run.dir*=-1
}
export function depart(run){run.t=Math.max(run.t,wait-1.75)}
export function advanceRun(run,dt){
 const {stops,links,index,dir}=run
 const link=links[dir>0?index:index-1]
 run.t+=dt*run.rate
 if(run.t>=wait+link.duration){nextStop(run);return advanceRun(run,0)}
 const {leg,sign,a,b,length,v,ramp,duration}=link
 const t=Math.max(0,run.t-wait),tau=Math.min(t,duration-t,ramp)
 const speed=v*tau/ramp
 const d=t<ramp?speed*t/2:t>duration-ramp?length-speed*(duration-t)/2:v*(t-ramp/2)
 const door=Math.max(0,Math.min(1,run.t/1.5,(wait-run.t-.25)/1.5))
 return {leg,sign,s:dir===1?a+d:b-d,speed,door,open:door===1,stopped:run.t<wait,
  seconds:Math.max(0,Math.ceil(wait-run.t-1.75)),remaining:length-d,
  here:stops[index].name,next:stops[index+dir].name,destination:stops[dir===1?stops.length-1:0].name}
}
export function sampleLine(leg,s){
 let a=0,b=leg.s.length-1
 while(b-a>1){const i=(a+b)>>1;if(leg.s[i]>s)b=i;else a=i}
 const t=(s-leg.s[a])/(leg.s[b]-leg.s[a]),p=leg.p[a],q=leg.p[b]
 return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t,p[3]]
}
