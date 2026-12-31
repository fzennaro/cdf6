import * as T from 'three'

// Loft transverse sections. X points forward, Y up, Z to starboard.
// The last two parameters also allow curved panels on a subset of the shell.
function shell(rows,power=1,lo=-Math.PI,hi=Math.PI,n=44){
 const vertices=[],triangles=[],signed=a=>Math.sign(a)*Math.pow(Math.abs(a),power)
 for(let j=0;j<rows.length;j++){
  const [x,y,w,h,z=0]=rows[j]
  for(let k=0;k<=n;k++){
   const angle=lo+(hi-lo)*k/n
   vertices.push(x,y+h*signed(Math.cos(angle)),z+w*signed(Math.sin(angle)))
   if(j&&k){
    const a=vertices.length/3-1
    if(hi<lo)triangles.push(a-n-2,a,a-n-1,a-n-2,a-1,a)
    else triangles.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(triangles)
 geo.computeVertexNormals()
 return geo
}
function panelShape(points,thickness){
 const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 const g=new T.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:true,bevelThickness:.022,bevelSize:.019,bevelSegments:2})
 g.translate(0,0,-thickness/2)
 g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 return g
}
export function railCab(part,side,red){
 const ink=0x172734,light=0xf6f3df,iron=0x37414a
 const piece=(g,x,y,z,c)=>part(g,x*side,y,z*side,c,side<0?Math.PI:0)
 const rows=[[9.86,2.05,1.392,1.43],[10.32,2.04,1.387,1.427],[10.75,1.99,1.36,1.385],[11.12,1.91,1.324,1.273],[11.51,1.814,1.262,1.146],[11.94,1.683,1.169,.98],[12.28,1.571,1.062,.74],[12.39,1.54,.896,.6],[12.45,1.53,.64,.46],[12.47,1.52,.01,.01]]
 piece(shell(rows,.49),0,0,0,red)
 const glass=rows.slice(1,7).map(([x,y,w,h])=>[x+.019,y+.007,w+.019,h+.024])
 piece(shell(glass,.49,-1.61,1.61),0,0,0,ink)
 for(let s of [-1,1]){
  piece(shell(glass.slice(1).map(([x,y,w,h])=>[x+.014,y+.012,w+.014,h+.016]),.49,s*.009,s*1.01),0,0,0,0x3c5669)
  piece(shell(glass.slice(0,3).map(([x,y,w,h])=>[x,y,w+.018,h+.025]),.49,s*1.15,s*1.56),0,0,0,0x4c697d)
  piece(new T.SphereGeometry(1,20,12).scale(.22,.185,.342),12.19,1.416,.917*s,ink)
  piece(new T.SphereGeometry(1,20,12).scale(.147,.084,.274),12.302,1.429,.923*s,0xfff5c7)
  piece(new T.BoxGeometry(.035,.079,.45),12.422,1.341,.713*s,light)
 }
 piece(shell([[9.8,.716,1.279,.297],[11.5,.682,1.237,.298],[12.25,.702,1.053,.242],[12.37,.696,.01,.01]],.46),0,0,0,iron)
 piece(new T.BoxGeometry(.53,.269,.514),12.43,.696,0,0x182431)
 piece(new T.BoxGeometry(.054,.137,.439),12.489,1.651,0,light)
 piece(new T.BoxGeometry(.06,.439,.137),12.488,1.649,0,light)
}
export function airframe(part,jet,paint,propeller){
 const white=0xf5f3ee,black=0x192531,glass=0x314f66,alloy=0xa7b4ba
 const fit=(g,x=0,y=0,z=0,c=white,ry=0,rx=0,rz=0)=>part(g,x,y,z,c,ry,rx,rz)
 const bar=(x,y,z,w,h,l,c,rz=0,rx=0)=>fit(new T.BoxGeometry(w,h,l),x,y,z,c,0,rx,rz)
 const hull=jet?
 [[-5.75,2.02,.04,.06],[-4.6,1.954,.283,.285],[-3.2,1.77,.483,.554],[-2.1,1.61,.68,.737],[-.98,1.59,.793,.838],[1.9,1.59,.794,.836],[2.79,1.59,.766,.827],[3.21,1.55,.702,.762],[3.8,1.405,.626,.598],[4.28,1.268,.498,.453],[4.79,1.2,.341,.288],[5.119,1.16,.178,.141],[5.23,1.16,.008,.012]]:
 [[-4.57,1.632,.058,.122],[-3.876,1.642,.144,.163],[-2.85,1.573,.228,.304],[-1.58,1.597,.413,.495],[-.802,1.657,.57,.67],[.44,1.633,.618,.697],[1.207,1.563,.586,.611],[1.76,1.42,.515,.497],[2.89,1.413,.453,.41],[3.254,1.421,.377,.354],[3.31,1.42,.288,.292],[3.31,1.42,.003,.003]]
 const power=jet?.887:.714
 fit(shell(hull,power))
 const wind=hull.slice(jet?6:5,jet?10:8).map(([x,y,w,h])=>[x+.006,y+.009,w+.011,h+.01])
 for(let s of [-1,1]){
  fit(shell(wind,power,s*.037,s*1.23),0,0,0,glass)
  fit(shell(hull.slice(1,-2).map(([x,y,w,h])=>[x,y,w+.007,h+.006]),power,1.66*s,1.82*s),0,0,0,paint)
  fit(shell(hull.slice(1,-2).map(([x,y,w,h])=>[x,y,w+.009,h+.009]),power,1.91*s,1.948*s),0,0,0,0x444e61)
  const wing=(x,y,z,root,tip,span,rake,dihedral,t)=>{
   const section=[],index=[],n=28
   for(let a of [0,.42,.91,.98,1]){
    const chord=(root+(tip-root)*a)*(a===1?.82:1)
    for(let k=0;k<n;k++){
     const theta=2*Math.PI*k/n,p=.5-.5*Math.cos(theta)
     section.push(x-a*rake+(.42-p)*chord,y+dihedral*a+Math.sin(theta)*t*chord*(1.25-p)*.5,z+s*span*a)
     const i=section.length/3-1,j=k===n-1?i-n+1:i+1
     if(a)index.push(i-n,j-n,j,i-n,j,i)
    }
   }
   for(let i=n*4+1;i<n*5-1;i++)index.push(n*4,i,i+1)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(section,3));g.setIndex(index);g.computeVertexNormals()
   if(s<0)g.getAttribute('normal').array.forEach((x,i,a)=>a[i]=-x)
   fit(g)
  }
  if(jet){
   wing(-.51,1.02,.15,2.64,.72,6.12,1.71,.48,.112)
   wing(-5.38,3.398,0,1.44,.47,2.13,.54,.088,.086)
   fit(panelShape([[-2.61,1.48],[-1.952,1.48],[-2.24,2.12],[-2.49,2.19]],.059),0,0,s*6.226,paint)
   bar(-2.838,1.76,s*.868,1.032,.16,1.02,alloy)
   const engine=[[-4.04,1.89,.246,.246],[-3.78,1.89,.346,.346],[-3.19,1.89,.425,.425],[-2.435,1.89,.431,.431],[-2.385,1.89,.392,.392]]
   fit(shell(engine),0,0,s*1.218)
   for(let [x,r,col] of [[-2.38,.386,alloy],[-2.366,.314,black],[-4.03,.252,black]])fit(new T.CylinderGeometry(r,r,.032,32),x,1.89,s*1.218,col,0,0,Math.PI/2)
   for(let j=0;j<6;j++)fit(new T.SphereGeometry(1,16,10).scale(.144,.179,.055),1.99-.565*j,1.845,s*.758,glass)
  }else{
   wing(.04,2.29,.25,1.77,1.034,5.31,.08,.171,.124)
   wing(-3.833,1.724,0,1.13,.53,1.95,.134,.038,.094)
   bar(.082,1.757,1.83*s,.107,3.206,.055,alloy,0,s*1.142)
   for(let [x,w,z] of [[.121,.426,.584],[-.609,.245,.536]])fit(new T.SphereGeometry(1,20,13).scale(w,.249,.072),x,1.946,z*s,glass)
  }
  fit(new T.SphereGeometry(.068,10,6),jet?-2.27:-.04,jet?1.513:2.45,s*(jet?6.256:5.56),s<0?0xe63325:0x039a70)
 }
 fit(panelShape(jet?[[-5.72,1.944],[-4.15,1.91],[-5.211,3.568],[-5.938,3.606]]:[[-4.484,1.65],[-3.051,1.65],[-4.14,2.863],[-4.58,2.863]],.083),0,0,0,paint)
 for(let s of [-1,0,1]){
  const x=s?-.53:jet?3.31:2.2,z=s*(jet?1.41:1.015)
  bar(x,.677,z*.822,.101,1.04,.098,alloy,0,s*.36)
  fit(new T.CylinderGeometry(.258,.258,.174,26),x,.261,z,0x222326,0,Math.PI/2)
  fit(new T.CylinderGeometry(.132,.132,.186,20),x,.261,z,alloy,0,Math.PI/2)
 }
 if(!jet){
  fit(shell([[3.292,1.422,.22,.22],[3.51,1.422,.149,.149],[3.684,1.422,.001,.001]]),0,0,0,paint)
  if(propeller)for(let k=0;k<3;k++)bar(3.392,1.422+.61*Math.cos(k*2.094),.61*Math.sin(k*2.094),.063,1.104,.122,black,0,k*2.094)
 }
}
