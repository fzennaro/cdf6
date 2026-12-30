// All distances are metres. Test the whole swept disc, not just its destination.
const tau=2*Math.PI
export function inside(x,z,p){
 let hit=false
 for(let i=1;i<p.length;i++){
  const [a,b]=p[i-1],[c,d]=p[i]
  if((b>z)!=(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
 }
 return hit
}
function distance2(x,z,a,b,c,d){
 const u=c-a,v=d-b
 const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
 return (x-a-u*t)**2+(z-b-v*t)**2
}
function clear(x,z,u,v,p,r){
 const rr=r*r
 for(let i=1;i<p.length;i++){
  let [a,b]=p[i-1],[c,d]=p[i]
  let g=(u-x)*(d-b)-(v-z)*(c-a)
  if(g){
   let t=((a-x)*(d-b)-(b-z)*(c-a))/g
   let s=((a-x)*(v-z)-(b-z)*(u-x))/g
   if(t>=0&&t<=1&&s>=0&&s<=1)return false
  }
  if(distance2(a,b,x,z,u,v)<rr||distance2(x,z,a,b,c,d)<rr||distance2(u,v,a,b,c,d)<rr)return false
 }
 return true
}
export function habitatArea(outline,obstacles=[],rocks=[]){
 const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1])
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const intersects=(x,z,r=0)=>x+r>x0&&x-r<x1&&z+r>z0&&z-r<z1
 const near=rocks.filter(p=>intersects(...p)), buildings=obstacles.filter(p=>p.some(v=>intersects(...v,15)))
 function valid(x,z,u,v,r){
  if(!inside(u,v,outline)||!clear(x,z,u,v,outline,r))return false
  for(let p of buildings)if(inside(u,v,p)||!clear(x,z,u,v,p,r))return false
  for(let [a,b,w] of near)if(distance2(a,b,x,z,u,v)<(r+w)**2)return false
  return true
 }
 return {valid,x0,x1,z0,z1,outline,buildings,near}
}
export function seedAgent(agent,others){
 const {area,radius:r}=agent
 let best=Infinity,at
 const step=Math.min(.34,r*.7)
 function consider(x,z){
  let d=(x-agent.x)**2+(z-agent.z)**2
  if(d>=best||!area.valid(x,z,x,z,r))return
  if(others.some(o=>o.area===area&&Math.hypot(x-o.x,z-o.z)<r+o.radius+.12))return
  best=d;at=[x,z]
 }
 consider(agent.x,agent.z)
 if(best>0)for(let x=area.x0;x<area.x1;x+=step)for(let z=area.z0;z<area.z1;z+=step)consider(x,z)
 if(!at)throw Error('Espace insuffisant pour '+agent.type+' dans le secteur '+agent.id)
 ;[agent.x,agent.z]=at;agent.travel=0;agent.speed=0;agent.goal=null
}
export function roam(a,dt,herd,random=Math.random){
 const r=a.radius
 const can=(x,z)=>a.area.valid(a.x,a.z,x,z,r)&&!herd.some(b=>b!==a&&b.area===a.area&&distance2(b.x,b.z,a.x,a.z,x,z)<(r+b.radius+.015)**2)
 a.wait=Math.max(0,a.wait-dt)
 if(a.perches&&!a.goal&&!a.wait){
  const options=a.perches.filter(([x,z])=>Math.hypot(a.x-x,a.z-z)>.43&&can(x,z))
  if(options.length){
   a.goal=options[Math.floor(random()*options.length)]
   a.rate=a.pace*(1.1+random()*.5)
  }
 }
 if(!a.goal&&!a.wait){
  const maxRun=Math.min(a.run,Math.hypot(a.area.x1-a.area.x0,a.area.z1-a.area.z0)*.64)
  for(let i=0;i<42;i++){
   let t=a.angle+(random()-.5)*(i<9?1.8:tau)
   let d=(.3+.7*random())*maxRun*(i<18?1:i<31?.45:.17)
   let x=a.x+Math.cos(t)*d,z=a.z-Math.sin(t)*d
   if(can(x,z)){a.goal=[x,z];a.rate=a.pace*(.68+.48*random());break}
  }
  if(!a.goal)a.wait=.35+random()
 }
 if(!a.goal){a.speed=0;return}
 let dx=a.goal[0]-a.x,dz=a.goal[1]-a.z,left=Math.hypot(dx,dz)
 let diff=Math.atan2(-dz,dx)-a.angle
 diff=Math.atan2(Math.sin(diff),Math.cos(diff))
 let rate=(a.fly?3.7:2.05)*dt
 a.angle+=Math.min(rate,Math.max(-rate,diff))
 let desired=Math.min(a.rate,Math.sqrt(3.5*left*a.pace))*Math.max(0,1-1.5*Math.abs(diff))
 a.speed+=Math.min(1,dt*6)*(desired-a.speed)
 let ds=Math.min(a.speed*dt,left),x=a.x+ds*Math.cos(a.angle),z=a.z-ds*Math.sin(a.angle)
 if(!can(x,z)){a.goal=null;a.speed=0;a.wait=.12+random()*.48;return}
 a.x=x;a.z=z;a.travel+=ds
 if(left<Math.max(.035,ds+.003)){
  a.goal=null;a.wait=a.fly?1.25+random()*3.8:random()<.37?.1:.8+random()*3.9
 }
}
