import {runway} from './traffic.js'
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
export function ready(jet,ground){
 const [x,z]=runway(12)
 return {x,z,y:ground(x,z)+.07,jet,heading:.61494,v:0,pitch:0,bank:0,gas:0,agl:0,air:false,failed:'',cockpit:true,roll:0}
}
// Simplified assisted controls, using SI units. Substeps keep contact with
// the sloping runway independent of the display frame rate.
export function flyPlane(p,dt,controls,ground){
 const min=p.jet?37:25,top=p.jet?162:81,acc=p.jet?4.7:3.4
 const {turn,lift,power,brake}=controls
 while(dt>0&&!p.failed){
  const t=Math.min(.025,dt);dt-=t
  p.gas=brake&&!p.air?0:clamp(p.gas+power*t*.51,0,1)
  p.v=clamp(p.v+t*(acc*(p.gas-(p.v/top)**2)-(p.air?1.1+7*Math.sin(p.pitch):.34)-(brake?p.air?2:7:0)),0,top)
  p.bank+=(turn*(p.air?.87:0)-p.bank)*t*2.25
  p.heading-=t*(p.air?9.81*Math.tan(p.bank)/Math.max(16,p.v):turn*Math.min(.55,p.v*.058))
  p.pitch=clamp(p.pitch+t*(lift*.32-(lift?0:p.pitch*.32)),p.air?-.49:0,p.air?clamp(.19+(p.v-min)*.012,.14,.45):p.v>=min*.91?.21:0)
  if(!p.air&&p.v>=min&&p.pitch>.058)p.air=true
  const vertical=p.v*Math.sin(p.pitch)-clamp((min*.9-p.v)*1.4,0,18)
  const travel=p.v*Math.cos(p.pitch)*t
  p.x+=travel*Math.cos(p.heading);p.z-=travel*Math.sin(p.heading)
  const floor=ground(p.x,p.z)+.07
  p.y=p.air?p.y+vertical*t:floor
  p.agl=Math.max(0,p.y-floor)
  const dx=p.x+2426.5,dz=p.z-2310.9
  const u=dx*.81684-dz*.57687,d=dx*.57687+dz*.81684
  if(p.air&&p.y<=floor){
   if(Math.abs(p.bank)>.24||vertical< -5.8||Math.abs(d)>13||u< -35||u>1055)p.failed='Contact avec le relief'
   p.air=false;p.y=floor;p.pitch=0;p.bank=0
  }
  if(!p.air&&!p.failed&&(Math.abs(d)>16||u< -35||u>1055))p.failed='Sortie de piste'
  if(p.x< -8840||p.x>12840||p.z< -7840||p.z>16840||p.z< -1800&&Math.abs(p.x)>5800)p.failed='Limite de la carte'
  if(p.y>2050){p.y=2050;p.pitch=Math.min(0,p.pitch)}
 }
}
