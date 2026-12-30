// Station and airport in local Swiss coordinates.
const stationYaw=.681,co=Math.cos(stationYaw),si=Math.sin(stationYaw)
function world(u,d){return [411.01+co*u+si*d,408.3-si*u+co*d]}
function stationXY(x,z){let a=x-411.01,b=z-408.3;return [co*a-si*b,si*a+co*b]}
const visitors=[
 ['Gare · Hall et passage',...world(0,7),'À pied'],
 ['Gare · Quais et trains',...world(17,39.3),'À pied'],
 ['Aéroport des Éplatures',-1860,1962,'Avions'],
 ['Rue Numa-Droz 45',564.6,-186.1,'Façade'],
 ['Rue Numa-Droz 47',545.6,-167.8,'Façade'],
 ['Rue Numa-Droz 55',500.4,-124.4,'Façade']
]
const floorHall=-8.24,floorQuai=-5.02
function stationPath(x,z){
 if(Math.abs(x-411)>160||Math.abs(z-408)>136)return
 let [u,d]=stationXY(x,z),a=Math.abs(u)
 if(d<.8&&d> -2&&a<2.26)return floorHall
 if(d>=.8&&d<23.8&&a<7.55)return floorHall
 if(d>=23.8&&d<41.25&&a<2.26)return floorHall
 if(d>=37.26&&d<=41.25&&u>=2.26&&u<14.26)return floorHall+3.22*(u-2.26)/12
 if(u> -5.8&&u<133&&d>=36.1&&d<=42.53){
  if(u<14.26&&u> -2.8&&d>36.86&&d<41.8)return null
  return floorQuai
 }
 if(d>31.5&&d<81&&u> -7&&u<135||d> -1&&d<26&&a<8.15||d>=23&&d<42&&a<3)return null
}
export {stationXY,stationPath,world,floorHall,floorQuai,stationYaw,visitors}
