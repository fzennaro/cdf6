// Injected only with node build.mjs --test-page. Replays all individuals on
// the same geometry and obstacle list that were loaded by the browser.
window.verifyHabitat = () => {
 let state=30107
 const random=()=>((state=state*16807%2147483647)/2147483647)
 const herd=zMotion.map(a=>({...a,goal:null,travel:0}))
 let count=0
 for(let step=0;step<2400;step++){
  for(let a of herd){
   const x=a.x,z=a.z
   roam(a,.05,herd,random)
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
