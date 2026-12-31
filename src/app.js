import * as T from 'three'
const $=s=>document.getElementById(s),V=T.Vector3, pi=Math.PI, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),dist=Math.hypot
let seed=4;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const paths={fly:"M3 9l18-6-6 18-3-9z",walk:"M13 4a1.6 1.6 0 1 0 0-.01M6 13V9l5-2 4 5 4 1M12 8l-2 6 4 3 1 5M10 14l-4 7",pin:"M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",map:"M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16",help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.2",search:"M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5",close:"M6 6l12 12M18 6L6 18",full:"M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",plus:"M4 12h16M12 4v16",minus:"M4 12h16",home:"M2 11L12 3l10 8M5 9v12h5v-7h4v7h5V9",museum:"M2 9l10-6 10 6zM5 12v6M10 12v6M14 12v6M19 12v6M2 21h20"}
paths.paw='M5 17Q12 5 19 17Q21 23 12 20Q3 23 5 17M6 10a1.6 2.1 0 1 1-3.2 0 1.6 2.1 0 1 1 3.2 0M11 6a1.7 2.4 0 1 1-3.4 0 1.7 2.4 0 1 1 3.4 0M17 6a1.7 2.4 0 1 1-3.4 0 1.7 2.4 0 1 1 3.4 0M22 10a1.6 2.1 0 1 1-3.2 0 1.6 2.1 0 1 1 3.2 0'
paths.closeZoo=paths.close;paths.previous='M15 5L8 12l7 7'
paths.photo='M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
function icon(n){return '<svg viewBox="0 0 24 24"><path d="'+paths[n]+'"/></svg>'}
for(const el of document.querySelectorAll('[data-i]')){el.insertAdjacentHTML('afterbegin',icon(el.dataset.i));if(el.title)el.setAttribute('aria-label',el.title);if(el.dataset.i=='close')el.onclick=()=>el.closest('dialog').close()}
const canvas=$('world'),scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.15,15500)
let renderer,dem,base,detail,roads,places,addresses,trees,boundary,city,blocks=[],treeBlocks=[],target=null,labels=[],suggestions,walking=false,showTags=true,X=0,Z=0,altitude=0,yaw=0,pitch=0,eye=0
const U={},sun=new V(-.62,.85,.45).normalize(),light=new T.OrthographicCamera(-480,480,480,-480,1,3800)
function u(k,v){U[k]={value:v};return v}
u('sun',sun);u('smat',new T.Matrix4());u('roadC',new T.Vector2());u('fade',0)
function ctx(w,h=w){let a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
function texture(c,repeat=false){let t=new T.CanvasTexture(c.canvas||c);t.anisotropy=4;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function geom(attr,idx){let g=new T.BufferGeometry();for(let n in attr)g.setAttribute(n,new T.Float32BufferAttribute(...attr[n]));if(idx)g.setIndex(idx);g.computeBoundingSphere();return g}
function add(g,m){let o=new T.Mesh(g,m);scene.add(o);return o}
async function unpack(a,img=false){let b=Uint8Array.from(atob(a),s=>s.charCodeAt(0)),blob=new Blob([b]);if(img){let i=new Image;i.src=URL.createObjectURL(blob);await i.decode();return i}return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
function height(x,z){
 if((Math.abs(x)>6000||z>5000)&&z>=-2000){
  let p=clamp((x+9000)/8,0,2749.999),q=clamp((z+2000)/8,0,2374.999),a=p|0,b=q|0,i=b*2751+a,f=p-a,g=q-b
  return ((reg[i]*(1-f)+reg[i+1]*f)*(1-g)+(reg[i+2751]*(1-f)+reg[i+2752]*f)*g)/4
 }
 let p=clamp((x+6000)/4,0,2999.999),q=clamp((z+8000)/4,0,3249.999),a=p|0,b=q|0,i=b*3001+a,f=p-a,g=q-b
 return (f+g<=1?dem[i]*(1-f-g)+dem[i+1]*f+dem[i+3001]*g:dem[i+3002]*(f+g-1)+dem[i+1]*(1-g)+dem[i+3001]*(1-f))/20
}
function aerial(c,x,z,w,h,W,H){
 c.drawImage(region,(x+9000)/4,(z+2000)/4,w/4,h/4,0,0,W,H)
 c.drawImage(base,(x+6000)/2,(z+8000)/2,w/2,h/2,0,0,W,H)
 c.drawImage(detail,(-1160-x)*W/w,(-1032-z)*H/h,3072*W/w,2048*H/h)
}
function noiseTexture(){
 let c=ctx(256),d=c.createImageData(256,256)
 for(let i=0;i<d.data.length;i+=4){d.data[i]=255*rand();d.data[i+1]=255*rand();d.data[i+2]=255*rand();d.data[i+3]=255}c.putImageData(d,0,0);return texture(c,true)
}
function facades(){
 let c=ctx(1024,2048),r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 for(let row=0;row<8;row++){
  let j=row%4,ground=row>=4;c.save();c.translate(0,2048-(row+1)*256)
  r(0,0,1024,256,'#ffffff')
  if(ground){r(0,212,1024,44,'#b6b1a7');r(0,212,1024,3,'#716b64')}
  if(j==1||ground){r(0,0,1024,14,'#ada7a2');r(0,0,1024,7,'#fffdf9')}
  for(let i=0;i<4;i++){
   let door=ground&&i===1,shop=ground&&j==2,l=256*i+128,w=shop?204:j==2?170:j==3?84:104,h=door?211:shop?162:j==3?146:125,x=l-w/2,y=door?45:shop?41:j==3?51:58
   r(x+6,y+5,w+15,h+19,'#c7c2ba')
   r(x-8,y-8,w+16,h+16,j==1?'#e4d8c5':'#eeebe5')
   if(j==0&&!door)for(let s of [-1,1]){let xx=s<0?x-54:x+w+8;r(xx,y,46,h,'#485e57');for(let k=4;k<h;k+=5)r(xx+4,y+k,38,2,'#334741')}
   r(x,y,w,h,'#3f4243')
   let g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#21313b');g.addColorStop(.48,'#648295');g.addColorStop(.52,'#526572');g.addColorStop(1,'#24333d')
   r(x+4,y+5,w-8,h-9,door?'#403938':g)
   if(door){r(x+12,y+12,w-24,h*.55,g);r(x+13,y+150,w-26,46,'#594d43');r(x+w-16,y+106,4,20,'#eacb81')}
   else{
    if(rand()<.7)r(x+4,y+5,w-8,(h-10)*rand()*.7,'#d1c9b9')
    for(let v=1;v<(j==2?3:2);v++)r(x+w*v/(j==2?3:2)-2,y+3,4,h-6,'#f2eee6')
    r(x+2,y+h*.31,w-4,4,'#eee9df');r(x+3,y+3,w-6,11,'#19262766')
    r(x-12,y+h+4,w+24,6,'#f4f4ed');r(x-10,y+h+10,w+21,4,'#867d73')
   }
  }c.restore()
 }
 return texture(c,true)
}
u('closeCut',0);u('headlamp',0)
const common=`
uniform float closeCut,headlamp;
uniform sampler2D baseMap,hiMap,regional,tex,shad;
uniform mat4 smat;
uniform vec3 sun;
uniform float fade;
varying vec3 p;
vec3 aerial(vec2 at){
 bool outsideRegion=(abs(at.x)>6000.||at.y>5000.)&&at.y>=-2000.;
 vec2 q=(at+vec2(1160.,1032.))/vec2(3072.,2048.);
 vec3 c=texture2D(baseMap,vec2((at.x+6000.)/12000.,(5000.-at.y)/13000.)).rgb;
 if(outsideRegion)c=texture2D(regional,vec2((at.x+9000.)/22000.,(17000.-at.y)/19000.)).rgb;
 if(min(min(q.x,q.y),min(1.-q.x,1.-q.y))>0.)c=texture2D(hiMap,vec2(q.x,1.-q.y)).rgb;
 return c;
}
float shading(vec3 pt,float bias){
 vec3 a=(smat*vec4(pt,1.)).xyz*.5+.5;
 float f=smoothstep(.0,.06,min(min(a.x,a.y),min(1.-a.x,1.-a.y)));
 if(f<=.001)return 1.;
 float s=0.;
 for(int i=0;i<4;i++){
 vec2 off=vec2(float(i/2),float(i-2*(i/2)))-.5;
 s+=step(a.z-bias,textureLod(shad,a.xy+off/2048.,0.).r);
 }return mix(1.,s*.25,f);
}
vec3 atmosphere(vec3 c,float d){
 if(headlamp>.5&&d<105.){
  vec3 view=(viewMatrix*vec4(p,1.)).xyz;
  float beam=length(vec2(view.x*.69,view.y+.016*d))/(1.2+d*.22);
  c+=vec3(.33,.306,.23)*(1.-smoothstep(.15,1.,beam))*(1.-smoothstep(18.,105.,d));
 }
 float haze=1.-exp(-d*.000275*mix(1.,1.7,fade));
 return mix(c,vec3(.78,.855,.905),haze);
}
`
const stdV=`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`
function shader(f,v=stdV,opt={}){return new T.ShaderMaterial({uniforms:U,vertexShader:v,fragmentShader:common+f,side:T.DoubleSide,...opt})}
function makeBuildings(buf){
 const mat=shader(`
 varying vec4 style;
 uniform sampler2D fac;
 uniform sampler2D tour0,tour2,tour14,gare22,cdf11,cdf12,cdf13;
 // Map each surveyed wall to four matching image points in the source photograph.
 vec2 rectified(vec2 uv,vec2 a,vec2 b,vec2 c,vec2 d){
  vec2 r=a-b+c-d,g=b-c,h=d-c;
  float det=g.x*h.y-g.y*h.x;
  vec2 k=vec2(r.x*h.y-r.y*h.x,g.x*r.y-g.y*r.x)/det;
  vec2 st=(a+(b-a+b*k.x)*uv.x+(d-a+d*k.y)*uv.y)/(1.+dot(k,uv));
  return vec2(st.x/500.,1.-st.y/667.);
 }
 vec3 residence(float id,vec2 uv){
  vec3 sampleColor=vec3(0.);
  uv=clamp(uv,.003,.997);
  if(id==7.)sampleColor=texture2D(cdf11,rectified(uv,vec2(59,222),vec2(309,108),vec2(326,548),vec2(47,526))).rgb;
  else if(id==8.)sampleColor=texture2D(cdf12,rectified(uv,vec2(164,124),vec2(442,252),vec2(476,556),vec2(115,601))).rgb;
  else sampleColor=texture2D(cdf13,rectified(uv,vec2(101,163),vec2(403,300),vec2(421,523),vec2(50,571))).rgb;
  return sampleColor;
 }
 vec3 towerWall(vec3 pos){
  vec2 q=pos.xz-vec2(705.66,-1.29);
  float x=dot(q,vec2(.735,-.679)),z=dot(q,vec2(.679,.735));
  float h=pos.y;vec3 sampleColor=vec3(0.);
  float a=atan(x,z);
  if(x< -6.18){
   float u=clamp((x+19.5)/13.3,0.,1.);
   if(h< -2.)sampleColor=texture2D(tour0,vec2((116.+u*102.)/500.,1.-(489.+clamp((-2.-h)/10.,0.,1.)*110.)/667.)).rgb;
   else if(x< -18.8)sampleColor=texture2D(tour14,vec2((136.+clamp(z*.12+.5,0.,1.)*59.)/500.,1.-(105.+clamp((41.-h)/43.,0.,1.)*231.)/667.)).rgb;
   else sampleColor=texture2D(tour0,rectified(vec2(u,clamp((41.-h)/43.,0.,1.)),vec2(127,168),vec2(218,157),vec2(213,488),vec2(122,495))).rgb;
  }else if(h< -2.){
   float fx=clamp(a/2.48+.5,.005,.995);
   float fy=clamp((-2.-h)/10.,0.,1.);
   sampleColor=texture2D(tour2,vec2((mix(186.,155.,fy)+fx*mix(531.,583.,fy))/960.,1.-(145.+fy*392.)/640.)).rgb;
  }else{
  float l=(h+2.)/3.53;
  float t=clamp(1.-l/12.,0.,1.);
  float f=fract(a*1.27324+.5);
  float v=104.+301.*t+68.*t*t+pow(abs(f-.5)*2.,2.)*mix(6.,1.6,t);
  if(l>12.)v=clamp(103.-(l-12.)*45.,54.,103.)+4.*abs(f-.5);
  sampleColor=texture2D(tour0,vec2((mix(261.,251.,t)+f*mix(76.,100.,t))/500.,1.-v/667.)).rgb;
  }
  return sampleColor;
 }

 void main(){
  if(closeCut>0.&&distance(cameraPosition,p)<closeCut)discard;
  vec3 norm=normalize(cross(dFdx(p),dFdy(p)));
  float d=distance(p,cameraPosition),sh=shading(p,.00013);
  float diff=max(0.,dot(norm,sun));
  vec3 col;
  if(style.w<0.){
   // Roof colours follow the aerial mosaic.
   vec3 a=aerial(p.xz);
   vec3 r=vec3(.56,.36,.285);
   if(a.g>a.r*.91)r=vec3(.48,.465,.445);
   if(a.b>a.r)r=vec3(.375,.398,.415);
   col=mix(r,a,.61)+.038;
   if(d<180.&&abs(norm.y)<.97){
    float tile=fract((p.y+.05)*4.3);
    col*=1.-.118*(1.-smoothstep(.0,.26,tile))*(1.-smoothstep(10.,38.,d));
   }
   col*=.82+.32*diff+.035*texture2D(tex,p.xz*.17).g;
  }else{
   float h=p.y-style.x;
   float story=style.y;
   float fl=h/story;
   float x=abs(norm.x)>abs(norm.z)?p.z:p.x;
   float row=style.w+4.*(fl<1.?1.:0.);
   vec2 uv=vec2(x/(style.z>0.85?9.7:10.4), (row+clamp(fract(fl),.003,.997))/8.);
   vec2 grad=vec2(uv.x,fl/8.);
   vec3 w=textureGrad(fac,uv,dFdx(grad)*.8,dFdy(grad)*.8).rgb;
   vec3 refl=reflect(normalize(p-cameraPosition),norm);
   float tint=texture2D(tex,vec2(floor(uv.x*4.),floor(fl))*.041).b;
   vec3 skyReflect=mix(vec3(.095,.129,.138),vec3(.43,.61,.74),smoothstep(-.23,.38,refl.y));
   if(w.b>w.r+.015&&fl>.0)w=mix(w,skyReflect*(.61+.56*tint),.52);
   if(fl<0.) w=vec3(.62);
   float t=style.z;
   vec3 paint=t<.2?vec3(.95,.815,.61):t<.34?vec3(.93,.73,.61):t<.48?vec3(.8,.82,.765):t<.64?vec3(.925,.91,.85):t<.85?vec3(.97,.885,.755):vec3(.87,.87,.855);
   col=w*mix(vec3(1.),paint,smoothstep(.45,.95,w.r));
   col*=.83+.17*smoothstep(-.4,2.2,h);
   if(style.w==4.||style.w==5.){
    bool drum=style.w==4.;
    float level=drum?(p.y+7.8)/3.53:(p.y+11.18)/4.09;
    float line=fract(level);
    float band=drum?atan(p.z+1.29,p.x-705.66)*6.3662:dot(p.xz,vec2(.72,-.694))*.72;
    float seam=fract(band);
    float module=texture2D(tex,vec2(floor(level),floor(band))*.035).g;
    vec3 glass=mix(vec3(.111,.178,.208),vec3(.56,.712,.79),smoothstep(-.72,.35,refl.y));
    glass*=.72+.35*module;
    float metal=step(.60,line)+step(line,.036);
    col=mix(glass,vec3(.719,.749,.744),min(metal,1.));
    if(line>.945||abs(line-.63)<.015||seam<.037)col=vec3(.32,.364,.378);
    if(seam<.017||abs(line-.45)<.007)col=vec3(.72,.735,.715);
    if(level<0.||p.y>41.9)col=seam<.066?vec3(.417,.44,.454):glass*.93;
    if(!drum&&level<1.)col=seam<.19?vec3(.754,.747,.717):glass;
    col+=.125*pow(max(dot(normalize(cameraPosition-p+sun*d),norm),0.),38.);
   }
   if(style.w==6.){
    float ix=dot(p.xz-vec2(411.01,408.3),vec2(.777,-.63));
    float fx=abs(fract(ix/3.17+.5)-.5)*3.17;
    float fy=mod(h,4.09);
    vec3 stone=vec3(.818,.718,.585);
    col=stone*(.96+.08*texture2D(tex,vec2(floor(ix),floor(h*2.))*.014).r);
    if(fract(h*2.)<.044||fract(ix+.5*floor(h*2.))<.018)col*=.82;
    if(fx<.99&&fy>.59&&fy<3.76)col=vec3(.96,.888,.742);
    if(fx<.816&&fy>.79&&fy<3.58)col=fx<.043||abs(fy-2.74)<.049?vec3(.30,.266,.206):skyReflect*.82;
    if(fy<.19)col=vec3(.658,.564,.475);
    if(h<3.74)col=fx>1.06?stone*.83:skyReflect*.72;
   }
   if(style.w==4.)col=towerWall(p)*1.12;
   if(style.w==6.){
    vec2 q=p.xz-vec2(411.01,408.3);
    float u=dot(q,vec2(.777,-.63)),v=dot(q,vec2(.63,.777));
    if(abs(u)<2.58&&p.y< -4.86&&v<27.)discard;
    if(v<2.1&&abs(u)<15.6){
     vec2 st=vec2(.501-u*.026,1.-(.827-clamp((p.y+8.42)/13.61,0.,1.)*.529));
     col=texture2D(gare22,st).rgb*1.19;
    }
   }
   if(style.w>=7.){
    vec2 q=style.w==7.?p.xz-vec2(559.38,-181.14):style.w==8.?p.xz-vec2(544.7,-167.08):p.xz-vec2(493.9,-118.52);
    float span=style.w==7.?14.:style.w==8.?15.1:17.5;
    vec2 a=vec2(dot(q,vec2(-.724,.69))/span+(style.w==8.?.563:1.),1.-h/(style.w==7.?15.9:style.w==8.?16.2:13.1));
    if(dot(q,vec2(.69,.724))<2.25)col=residence(style.w,a)*1.11;
   }
   if(style.w<3.&&fl>=1.&&d<265.&&distance(p.xz,vec2(-1840.,1952.))>250.){
    float id=t<.285?7.:t<.55?8.:9.;
    vec2 pr=vec2(fract(x/(id==9.?16.7:13.7)+t),1.-fract((fl-1.)/3.));
    pr.y=id==7.?.065+pr.y*.592:id==8.?.047+pr.y*.614:.107+pr.y*.573;
    vec3 tintWall=residence(id,pr);
    col=mix(col,tintWall*paint*1.18,.95*(1.-smoothstep(160.,265.,d)));
   }
   if(distance(p.xz,vec2(-1840.,1952.))<245.){
    float xx=dot(p.xz,vec2(.816,-.578));
    vec3 steel=vec3(.81,.82,.8)*(.93+.07*sin(xx*26.));
    col=h<5.4?mix(steel,vec3(.11,.32,.46),.17):steel;
    if(h>3.6&&h<4.82)col=fract(xx*.74)>.94?steel:skyReflect*.86;
    if(h<5.39&&mod(xx,17.)<.41||h>5.3&&h<5.74)col=vec3(.24,.36,.45);
   }
   col*=.963+.067*texture2D(tex,vec2(x,p.y)*.013).r;
   col*=vec3(.70,.738,.79)+vec3(.49,.414,.32)*diff;
   col+=.034*(texture2D(tex,vec2(x,p.y)*.12).g-.5);
  }
  col*=mix(vec3(.64,.705,.79),vec3(1.),sh);
  gl_FragColor=vec4(atmosphere(col,d),1.);
 }`,`attribute vec4 detail;varying vec4 style; varying vec3 p;
 void main(){style=detail;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`)
 let dv=new DataView(buf),i=0,read=()=>{i+=2;return dv.getInt16(i-2,true)},byte=()=>dv.getUint8(i++),bins=new Map()
 while(i<buf.byteLength){
  let x=read(),z=read(),floor=read()/50,n=read(),nr=read()*3,nw=read()*3,kind=byte()
  let key=Math.floor(x/200)*1000+Math.floor(z/200),b=bins.get(key)
  if(!b){b={pos:[],attr:[],ind:[]};bins.set(key,b)}
  let min=1e4,max=-1e4,vs=[]
  for(let j=0;j<n;j++){let a=x+read()/50,y=read()/50,c=z+read()/50;min=Math.min(min,y);max=Math.max(max,y);vs.push(a,y,c)}
  // The topographic envelope of the otter habitat includes the entire outdoor pen.
  // Its fenced footprint and pond are rendered by the zoo layer instead.
  if(x===269&&z===-378&&n===61){i+=(nr+nw)*(n<256?1:2);continue}
  if(x>50&&x<365&&z< -282&&z> -475)recordBuilding(vs)
  if(floor< -600||Math.abs(floor-height(x,z))>8)floor=height(x,z)
  let tint=rand(),sty=kind==2?2:kind==1?3:Math.floor(rand()*3.6),story=kind==2?3.05:kind==1?4.65:3.08+.32*rand()
  if(x===700&&z===3)sty=4
  if(x===658&&z===11)sty=5
  if(x===416&&z===420){sty=6;floor=-8.62}
  if(x===567&&z===-173)sty=7
  if(x===559&&z===-165)sty=8
  if(x===504&&z===-111)sty=9
  for(let mode of [0,1]){
   let map=[],k=mode?nw:nr
   for(let j=0;j<k;j++){
    let id=n<256?byte():read()
    if(map[id]===undefined){
     let off=id*3,y=vs[off+1]
     map[id]=b.pos.length/3
     b.pos.push(vs[off],mode&&y<min+.12&&y<floor+.5?y-1.2:y,vs[off+2])
     b.attr.push(floor,story,tint,mode?sty:-1)
    }b.ind.push(map[id])
   }
  }
 }
 for(let b of bins.values()){
  let g=geom({position:[b.pos,3],detail:[b.attr,4]},b.ind)
  blocks.push(add(g,mat))
 }
}
const road=ctx(2048),roadTex=u('road',texture(road))
let roadX=Infinity,roadZ=Infinity
function paintRoads(x,z){
 roadX=x;roadZ=z;U.roadC.value.set(x,z)
 let c=road,ls=roads.filter(r=>Math.abs(r.cx-x)<r.rad+275&&Math.abs(r.cz-z)<r.rad+275)
 c.setTransform(4,0,0,4,1024-4*x,1024-4*z);c.clearRect(x-256,z-256,512,512);c.lineJoin=c.lineCap='round'
 function stroke(r,w,color){
  c.beginPath();c.moveTo(r[3],r[4]);for(let i=5;i<r.length;i+=2)c.lineTo(r[i],r[i+1]);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 for(let r of ls)if(r[1]>=4.5)stroke(r,r[1]+3.1,'#aca79d')
 for(let r of ls)if(r[1]>=4.5)stroke(r,r[1]+.65,'#e0dace')
 for(let r of ls)stroke(r,r[1],r[1]<2.5?'#a69f90':r[1]<4?'#858480':'#67696a')
 c.setLineDash([3,6]);c.lineCap='butt'
 for(let r of ls)if(r[2]&&r[1]>5.5)stroke(r,.23,'#eee8d9')
 c.setLineDash([.53,.52]);for(let p of crossings)if(Math.abs(p[0]-x)<260&&Math.abs(p[1]-z)<260)stroke([0,0,0,...p],2.75,'#f3ca52')
 c.setLineDash([])
 for(let i=0;i<trees.length;i+=2){
  let a=trees[i]/2,b=trees[i+1]/2
  if(Math.abs(a-x)>260||Math.abs(b-z)>260)continue
  let g=c.createRadialGradient(a+3,b-2,0,a+3,b-2,4.5)
  g.addColorStop(0,'#10182099');g.addColorStop(.68,'#101a2555');g.addColorStop(1,'#1b202500')
  c.fillStyle=g;c.fillRect(a-2,b-7,10,10)
 }
 habitat(c,x,z);streetFurniture(ls,c,x,z);roadTex.needsUpdate=true
}
const terrain=[]
function makeLand(){
 u('boreActive',0)
 u('bore',Array.from({length:28},()=>new T.Vector4()))
 const mat=shader(`uniform sampler2D road;uniform vec2 roadC;
 uniform vec4 bore[28]; uniform float boreActive;
 void main(){
 if(boreActive>.5&&distance(p,cameraPosition)<270.){
  for(int k=1;k<28;k++){
   vec4 a=bore[k-1],b=bore[k];
   if(max(a.w,b.w)<.5)continue;
   vec2 v=b.xz-a.xz;
   float t=clamp(dot(p.xz-a.xz,v)/max(.01,dot(v,v)),0.,1.);
   vec3 q=mix(a.xyz,b.xyz,t);
   if(distance(q.xz,p.xz)<3.43&&p.y<q.y+6.7&&p.y>q.y-.2)discard;
  }
 }
 vec2 stn=mat2(.777,.63,-.63,.777)*(p.xz-vec2(411.01,408.3));
 if(stn.y>23.8&&stn.y<41.72&&abs(stn.x)<2.63||stn.y>36.9&&stn.y<41.74&&stn.x>2.42&&stn.x<14.3)discard;
 float d=distance(cameraPosition,p);vec3 col=aerial(p.xz);
 if(distance(p.xz,vec2(-1850.,1965.))<235.){
  vec2 strip=mat2(.817,.577,-.577,.817)*(p.xz-vec2(-1825.2,1922.));
  if(strip.y> -11.&&strip.y<22.&&strip.x> -178.&&strip.x<146.){
   float panel=.011*sin(floor(strip.x/5.)*18.+floor(strip.y/5.)*35.);
   vec2 f=fract(strip*.2);
   float edge=1.-smoothstep(.001,.009,min(f.x,f.y));
   vec3 apron=vec3(.532,.531,.502)+vec3(panel-edge*.072+.075*(texture2D(tex,p.xz*.09).g-.5));
   if(abs(strip.y)<.11||abs(mod(strip.x-2.,26.)-13.)<.088&&strip.y>0.&&strip.y<15.)apron=vec3(.97,.72,.15);
   col=mix(col,apron,1.-smoothstep(220.,420.,d));
  }
 }
 float sh=shading(p,.00012);
 vec2 uv=(p.xz-roadC)/512.+.5;
 float near=1.-smoothstep(78.,205.,d);
 if(near>.001){
 vec4 st=texture2D(road,vec2(uv.x,1.-uv.y));
 float grain=texture2D(tex,p.xz*.125).x-.5;
 float blend=texture2D(tex,p.xz*.014).g-.5;
 if(distance(p.xz,vec2(-1850.,1965.))<235.)near=0.;
 vec3 smoothCol=col.g>col.r*1.07?vec3(.33,.427,.205):vec3(.536,.522,.483);
 col=mix(col,mix(smoothCol,col,.42),near);
 col=mix(col,st.rgb,st.a*near);
 col+=near*(grain*.105+blend*.038);
 if(distance(p.xz,vec2(837.,-61.))<9.5||distance(p.xz,vec2(406.,401.))<14.||distance(p.xz,vec2(713.,-10.))<18.){
   vec2 block=fract(mat2(.76,.65,-.65,.76)*p.xz*vec2(1.57,2.84));
   float grout=smoothstep(.0,.035,min(block.x,block.y));
   col=mix(col,vec3(.57,.544,.49)*(.85+.15*grout)+grain*.07+blend*.063,near);
 }
 }
 col*=mix(vec3(.64,.715,.815),vec3(1.06,1.04,1.),sh);
 gl_FragColor=vec4(atmosphere(col,d),1.);
 }`)
 for(let z=-8000;z<17000;z+=200)for(let x=-9000;x<13000;x+=200)if(z>=-2000||x>=-6000&&x<6000)
 terrain.push({x,z,level:0,o:null})
 function patch(t,n){
  let pos=[],ind=[],m=n+1
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   let x=t.x+i*200/n,z=t.z+j*200/n
   pos.push(x,gradeAt(x,z,height(x,z)),z)
   if(i<n&&j<n){let a=j*m+i;ind.push(a,a+m,a+1,a+1,a+m,a+m+1)}
  }
  for(let j=0;j<4;j++){
   let start=pos.length/3
   for(let k=0;k<=n;k++){
    let id=[k,n*m+k,k*m,k*m+n][j],a=id*3
    pos.push(pos[a],pos[a+1]-9,pos[a+2]);if(k){let last=id-(j<2?1:m);ind.push(last,id,start+k,id===last?id:last,start+k,start+k-1)}
   }
  }return geom({position:[pos,3]},ind)
 }
 return function update(){
  for(let t of terrain){
   let d=dist(t.x+100-X,t.z+100-Z),n=d<415?50:d<1200?20:d<2450?8:d<5600?4:0
   if(t.level===n)continue
   if(t.o){scene.remove(t.o);t.o.geometry.dispose();t.o=null}
   t.level=n;if(n)t.o=add(patch(t,n),mat)
  }
 }
}
function makeSky(){
 let sky=add(new T.SphereGeometry(11000,48,28),shader(`void main(){
 vec3 dir=normalize(p-cameraPosition);float y=max(0.,dir.y);
 vec3 c=mix(vec3(.8,.86,.91),vec3(.205,.49,.75),pow(y,.52));
 vec2 q=dir.xz/(y+.04)*.012;
 float n=.52*texture2D(tex,q).r+.27*texture2D(tex,q*2.).g+.14*texture2D(tex,q*4.).b+.07*texture2D(tex,q*8.).r;
 c=mix(c,vec3(.996,.986,.969),smoothstep(.55,.77,n)*smoothstep(.03,.25,y)*.87);
 c+=vec3(1.,.86,.65)*pow(max(0.,dot(dir,sun)),14.)*.27;
 gl_FragColor=vec4(c,1.);}`,`varying vec3 p;void main(){p=position+cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,{depthWrite:false,side:T.BackSide}))
 sky.renderOrder=-10;sky.frustumCulled=false
}

function wood(){
 const c=ctx(1024,512)
 for(let i=0;i<2;i++){
 c.save();c.translate(256+i*512,0);c.fillStyle='#524333';c.fillRect(-6,160,12,352)
 for(let k=0;k<145;k++){
  let y=40+rand()*295,fac=i?(y+27)/400:Math.sqrt(1-((y-190)/163)**2)
  let x=(rand()-.5)*fac*(i?370:355),r=18+rand()*29
  c.globalCompositeOperation='destination-over';c.strokeStyle='#493e34';c.lineWidth=3;c.beginPath();c.moveTo(0,y+65);c.lineTo(x,y);c.stroke();c.globalCompositeOperation='source-over'
  for(let a=0;a<245;a++){
   let ang=rand()*pi*2,len=rand()*r,dx=Math.sin(ang)*len,dy=Math.cos(ang)*len
   let v=clamp((1-y/560-x/550-dy/105+rand()*.32)*(.6+rand()*.55),0,1)
   c.fillStyle=i?'rgb('+(21+51*v)+','+(40+63*v)+','+(32+26*v)+')':'rgb('+(30+106*v)+','+(48+108*v)+','+(22+50*v)+')'
   c.beginPath();c.ellipse(x+dx,y+dy,1.35+rand()*3,.8+rand()*2.2,ang,0,7);c.fill()
  }
 }c.restore()}
 u('leaf',texture(c))
 const m=shader(`uniform sampler2D leaf;varying vec3 tuv;void main(){vec4 a=texture2D(leaf,tuv.xy);if(a.a<.4)discard;vec3 col=a.rgb*tuv.z*(.72+.35*shading(p,.0001));gl_FragColor=vec4(atmosphere(col,distance(cameraPosition,p)),1.);}`,`varying vec3 p;attribute vec3 tt;varying vec3 tuv;void main(){p=position;tuv=tt;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`)
 let bins=new Map()
 for(let i=0;i<trees.length;i+=2){
  let x=trees[i]/2,z=trees[i+1]/2,y=height(x,z)-.35,key=Math.floor(x/250)*1000+Math.floor(z/250)
  if(x>75&&x<335&&z< -282&&z> -475)zooRocks.push([x,z,.18]);let b=bins.get(key);if(!b){b={pos:[],uv:[],ind:[]};bins.set(key,b)}
  let h=6+rand()*8,w=h*(.68+rand()*.3),a=rand()*pi,bri=.76+rand()*.48,row=rand()>.76?.5:0
  for(let j=0;j<2;j++){
   let dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2,n=b.pos.length/3;a+=pi*.5
   b.pos.push(x-dx,y,z-dz,x+dx,y,z+dz,x+dx,y+h,z+dz,x-dx,y+h,z-dz)
   b.uv.push(row+.005,0,bri,row+.495,0,bri,row+.495,1,bri,row+.005,1,bri)
   b.ind.push(n,n+1,n+2,n,n+2,n+3)
  }
 }
 for(let b of bins.values())treeBlocks.push(add(geom({position:[b.pos,3],tt:[b.uv,3]},b.ind),m))
}
let shadow,depthMat
function initShadow(){
 shadow=new T.WebGLRenderTarget(2048,2048);shadow.depthTexture=new T.DepthTexture(2048,2048)
 u('shad',shadow.depthTexture)
 depthMat=new T.MeshBasicMaterial({side:T.DoubleSide})
 for(let a of blocks)a.layers.enable(1)
 light.layers.set(1)
}
let shadowX=1e5,shadowZ=1e5,shadowH=-1
function shadows(){
 let size=zooActive?43:altitude>260?1000:altitude>85?520:146,dx=Math.sin(yaw)*size*.36,dz=-Math.cos(yaw)*size*.36
 if(!movingShadows()&&dist(X+dx-shadowX,Z+dz-shadowZ)<size*.28&&shadowH==size)return
 shadowX=X+dx;shadowZ=Z+dz;shadowH=size
 light.left=light.bottom=-size;light.top=light.right=size;light.updateProjectionMatrix()
 let look=new V(shadowX,height(X,Z),shadowZ)
 light.position.copy(look).addScaledVector(sun,1800);light.lookAt(look);light.updateMatrixWorld()
 U.smat.value.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
 renderer.setRenderTarget(shadow);scene.overrideMaterial=depthMat;renderer.render(scene,light);scene.overrideMaterial=null;renderer.setRenderTarget(null)
}
const ray=new T.Raycaster()
function roof(x,z){
 ray.set(new V(x,850,z),new V(0,-1,0));ray.far=1600
 let hit=ray.intersectObjects(blocks,false)[0];return Math.max(height(x,z),hit?hit.point.y:-900)
}
function blocked(x,z){
 const h=stationPath(x,z)
 if(h!==undefined)return h===null||(walking&&dist(X-x,Z-z)<1.2&&Math.abs(walkLevel(X,Z)-h)>1.05)
 return roof(x,z)>height(x,z)+1.23
}
function prepare(){
 for(let r of roads){
  let l=Infinity,b=Infinity,t=-Infinity,a=-Infinity
  for(let j=3;j<r.length;j+=2){l=Math.min(l,r[j]);b=Math.min(b,r[j+1]);t=Math.max(t,r[j]);a=Math.max(a,r[j+1])}
  r.cx=(l+t)/2;r.cz=(a+b)/2;r.rad=dist(t-l,a-b)/2
 }
 let picks=['Tour Espacité','Gare de La Chaux-de-Fonds','Musée international de l\'horlogerie','Grande Fontaine','Place du Marché','Grand Temple','Avenue Léopold-Robert','Villa Turque','La Maison Blanche','Bois du Petit-Château','Stade de la Charrière','Musée des Beaux-Arts','Théâtre populaire romand','Synagogue de La Chaux-de-Fonds','Villa Fallet','Musée paysan et artisanal','Réserve naturelle du Doubs à Biaufond']
 suggestions=picks.map(n=>places.filter(p=>p[0]==n).sort((a,b)=>Number(a[3]=='Transport')-Number(b[3]=='Transport'))[0]).filter(Boolean)
 places.push(...visitors)
 suggestions.splice(4,0,...visitors)
 for(let p of suggestions)makeTag(p)
}
function nearby(x,z,range=90,named=false){
 let results=[]
 for(let r of roads){
  if(named&&(!r[0]||r[1]<2.5)||Math.abs(r.cx-x)>range+r.rad||Math.abs(r.cz-z)>range+r.rad)continue
  for(let i=3;i<r.length-2;i+=2){
   let a=r[i],b=r[i+1],l=r[i+2]-a,m=r[i+3]-b,t=clamp(((x-a)*l+(z-b)*m)/(l*l+m*m||1),0,1),px=a+t*l,pz=b+t*m,d=dist(x-px,z-pz)
   if(d<range)results.push([px,pz,d,r,Math.atan2(l,-m)])
  }
 }return results.sort((a,b)=>a[2]-b[2])
}
function safe(x,z,street=false){
 if(!street&&!blocked(x,z))return [x,z]
 let options=nearby(x,z,75).sort((a,b)=>(a[3][1]<3?10:0)+a[2]-(b[3][1]<3?10:0)-b[2])
 for(let [a,b,d,r] of options)if((!street||d>4)&&!blocked(a,b))return [a,b]
 if(!blocked(x,z))return [x,z]
 for(let r=4;r<120;r+=4)for(let a=0;a<6.2;a+=.65){let v=x+Math.sin(a)*r,w=z+Math.cos(a)*r;if(!blocked(v,w))return [v,w]}
 return [x,z]
}
function makeTag(p,chosen=false){
 let el=document.createElement('button');el.className='tag'+(chosen?' target':'')
 el.innerHTML=icon(p[3]=='Musée'?'museum':'pin');el.append(document.createTextNode(p[0].replace('Gare de La Chaux-de-Fonds','Gare CFF').replace("Musée international de l'horlogerie",'Musée international d’horlogerie').replace('Réserve naturelle du Doubs à Biaufond','Biaufond')))
 $('labels').append(el);el.onclick=()=>jump(p,true)
 let pos=new V(p[1],roof(p[1],p[2])+4,p[2])
 labels.push({el,p,pos,chosen})
}
function drawTags(){
 let used=[]
 for(let {el,p,pos,chosen} of [...labels].sort((a,b)=>b.chosen-a.chosen)){
  let point=pos.clone()
  if(walking&&chosen)point.y=Math.min(point.y,height(point.x,point.z)+4)
  let v=point.project(camera),d=pos.distanceTo(camera.position),x=(v.x*.5+.5)*innerWidth,y=(-v.y*.5+.5)*innerHeight-23
  let w=Math.min(148,p[0].length*3.35+20)
  let visible=showTags&&v.z<1&&v.z>0&&x>w+5&&x<innerWidth-w-5&&y>130&&y<innerHeight-85&&(chosen||(!target||p!=target)&&d<(walking?180:1600)&&used.length<5&&!used.some(([a,b,q])=>Math.abs(x-a)<w+q+30&&Math.abs(y-b)<74))
  if(x<250&&y>innerHeight-260&&!chosen)visible=false
  if(walking&&p[0]==='Tour Espacité'&&d<90)visible=false
  if(walking&&(p.halt||visitors.includes(p)||p[0]==='Gare de La Chaux-de-Fonds')&&d<95)visible=false
  el.hidden=!visible
  if(visible){el.style.left=x+'px';el.style.top=y+'px';used.push([x,y,w])}
 }
}
function select(p){
 labels=labels.filter(a=>{if(a.chosen)a.el.remove();return !a.chosen});target=p
 if(p)makeTag(p,true)
}
let noteTimer
function notice(s){clearTimeout(noteTimer);$('notice').textContent=s;$('notice').hidden=false;noteTimer=setTimeout(()=>$('notice').hidden=true,3000)}
function mode(w){
 clearTrip()
 camera.fov=61;camera.updateProjectionMatrix()
 $('streetview').hidden=!w
 walking=w;$('fly').classList.toggle('sel',!w);$('walk').classList.toggle('sel',w)
 $('hint').innerHTML='<kbd>↑ ↓</kbd> Avancer <span class="gap"></span><kbd>← →</kbd> Tourner <span class="gap"></span>'+(w?'<kbd>Maj</kbd> Accélérer':'Molette · Altitude')
}
function reset(){
 exitZoo()
 mode(false);select(null);X=185;Z=486.2;altitude=255;yaw=.819;pitch=-.418;eye=height(X,Z)+altitude;dirty=true
}
function jump(p,street=walking){
 if(p===museumStop){visitMuseum();return}
 if(p===roomStop||p[0]==='Vivarium'||p.viva!=null){visitRoom(p.viva,p.viva!=null);return}
 if(p[0]==="Loutre d'Europe"||p[0]==='Loutres Cendrées'){
  zooStop(stops.findIndex(stop=>stop[2]===(p[0]==='Loutres Cendrées'?'smallotter':'otter')))
  return
 }
 if(p.stop!=null||p[0].toLowerCase()==='muzoo'||p[0].includes('Bois du Petit-Château')){zooStop(p.stop??0);return}
 exitZoo()
 $('find').close();$('atlas').close();select(p);mode(street)
 let [n,x,z]=p
 if(street){
  ;[X,Z]=safe(x,z,p[3]!='Plan'&&p[3]!='Rue')
  if(p[3]!='Plan'&&p[3]!='Rue'){
   let best=1e5
   for(let [a,b,d,r,angle] of nearby(x,z,65).filter(v=>v[3][1]>3).slice(0,20)){
    for(let offset of [0,12,-12,20,-20]){
     let ax=a+offset*Math.sin(angle),az=b-offset*Math.cos(angle),ds=dist(ax-x,az-z)
     let score=Math.abs(ds-19)+d*.45+(r[0]?0:9)+(p[0].startsWith(r[0]+' ')?-12:0)
     if(score>=best||ds<10||blocked(ax,az))continue
     let eyePos=new V(ax,height(ax,az)+1.7,az),dir=new V(x,height(x,z)+2.7,z).sub(eyePos).normalize()
     ray.set(eyePos,dir);ray.far=Math.min(11,ds*.7)
     if(ray.intersectObjects(blocks,false).length)continue
     X=ax;Z=az;best=score
    }
   }
   if(n==='Tour Espacité'){X=745;Z=8}
   if(n==='Gare de La Chaux-de-Fonds'){X=393;Z=391;x=411;z=408}
   if(n==='Grande Fontaine'){X=823;Z=-51}
  }
  let dx=x-X,dz=z-Z,ds=dist(dx,dz)
  yaw=ds>2?Math.atan2(dx,-dz):nearby(x,z,20)[0]?.[4]??yaw
  pitch=ds>2?clamp(Math.atan2(roof(x,z)-height(X,Z),ds)*.29,-.12,.32):0
  if(n==='Tour Espacité'){pitch=.457;yaw-=.115;camera.fov=82;camera.updateProjectionMatrix()}
  if(n==='Gare de La Chaux-de-Fonds')pitch=.139
  if(n==='Grande Fontaine')pitch=.114
  altitude=1.72
 }else{
  altitude=126;yaw=.42;pitch=-.66;X=x-Math.sin(yaw)*145;Z=z+Math.cos(yaw)*145
 }
 if(street||visitors.includes(p)||p.halt)visitorStart(p)
 Z=clamp(Z,-7950,16950);X=boundX(X,Z);eye=(walking?walkLevel(X,Z):height(X,Z))+altitude
 notice(n);dirty=true
}
function switchMode(w){
 if(onboard||watchPlane>=0){endTrip();if(w)return}
 if(zooActive){zooStop(zooIndex,false);exitZoo()}
 if(w===walking)return
 if(w&&target&&dist(X-target[1],Z-target[2])<220){jump(target,true);return}
 mode(w)
 if(w){let p=safe(X,Z);X=p[0];Z=p[1];if(X===185)yaw=.856;altitude=1.72;pitch=.015;notice('À pied · Le bouton photo ouvre Street View en ligne')}
 else{pitch=-.52;altitude=102}
 eye=height(X,Z)+altitude;dirty=true
}
let keys={},held=0,joyX=0,joyY=0,dirty=true,lastX=1e5,lastZ=1e5,lastTime=0,prevHUD=0,streetName='Centre-ville',updateLand
function move(dx,dz){
 if(onboard)return railMove(dx,dz)
 if(watchPlane>=0)return
 let nz=clamp(Z+dz,-7930,16930),nx=boundX(X+dx,nz)
 if(walking){
  if(blocked(nx,nz)){
   if(dx&& !blocked(nx,Z))X=nx
   else if(dz&&!blocked(X,nz))Z=nz
   return
  }
 }X=nx;Z=nz
}
function zoom(dt){
 if(indoors){gallery.camera.fov=clamp(gallery.camera.fov*Math.exp(-dt),18,75);return}
 if(pilot||driver)return
 if(watchPlane>=0){flightDistance=clamp(flightDistance*Math.exp(-dt),.67,2.8);dirty=true;return}
 if(zooActive){camera.fov=clamp(camera.fov*Math.exp(-dt*1.5),10,78);camera.updateProjectionMatrix();dirty=true;return}
 if(walking){let d=clamp(dt*13,-6,6),n=Math.ceil(Math.abs(d)/.5);for(let i=0;i<n;i++)move(Math.sin(yaw)*d/n,-Math.cos(yaw)*d/n)}
 else altitude=clamp(altitude*Math.exp(-dt*1.65),6,2250)
 dirty=true
}
function frame(now){
 requestAnimationFrame(frame)
 if(indoors)return roomFrame(now)
 advanceTraffic(now)
 animateZoo(now)
 animateWater(now)
 let dt=Math.min(.06,(now-lastTime)*.001);lastTime=now
 let a=keys.ArrowUp||keys.w||keys.z?1:0,b=keys.ArrowDown||keys.s?1:0,l=keys.a||keys.q?1:0,r=keys.d?1:0,turn=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)
 let f=a-b-joyY,side=r-l+joyX
 let vert=held+(keys.f?1:0)-(keys.r?1:0)
 if(f||side||turn)follow=false
 if(onboard?.outside){onboard.orbit+=(turn+side)*dt*1.3;turn=side=f=vert=0}
 else if(pilot||driver){turn=side=f=vert=0}
 else if(watchPlane>=0){flightOrbit+=(turn+side)*dt*1.3;flightElevation=clamp(flightElevation+f*dt,.03,1.2);turn=0;side=0;f=0}
 if(turn){yaw+=turn*dt*1.55;dirty=true}
 if(vert)zoom(vert*dt)
 if(f||side){
  let speed=dt*(keys.Shift?3:1)*(walking?4.3:clamp(altitude*.65,16,420))/Math.max(1,dist(side,f))
  move((Math.sin(yaw)*f+Math.cos(yaw)*side)*speed,(-Math.cos(yaw)*f+Math.sin(yaw)*side)*speed)
  dirty=true
 }
 if(!dirty)return
 if(onboard||watchPlane>=0)transportCamera()
 let g=walking?walkLevel(X,Z):height(X,Z),goal=g+altitude
 if(!walking&&!pilot&&altitude<100)goal=Math.max(goal,roof(X,Z)+2)
 if(!onboard&&watchPlane===-1){eye+=(goal-eye)*Math.min(1,dt*(walking?14:9));eye=Math.max(eye,g+(zooActive?.34:1.4))
 dirty=Math.abs(goal-eye)>.02}else dirty=true
 if(dist(X-lastX,Z-lastZ)>74){updateLand();lastX=X;lastZ=Z}
 if(altitude<210&&dist(X-roadX,Z-roadZ)>46)paintRoads(X,Z)
 updateBore();U.fade.value=walking?1:0;U.headlamp.value=driver?.lights?1:0
 camera.position.set(X,eye,Z);camera.rotation.set(pitch,-yaw,pilot?.roll||0,'YXZ');camera.updateMatrixWorld()
 shadows()
 for(let m of [...blocks,...treeBlocks]){
  let p=m.geometry.boundingSphere.center
  m.visible=dist(X-p.x,Z-p.z)<(walking?1650:Math.max(2800,altitude*5))
 }
 renderer.render(scene,camera);drawTags();stationUi();trafficUi();drawPanel()
 if(now-prevHUD>230||!dirty&&!f&&!side&&!vert&&!turn&&!zroot.visible&&!spray.visible){
  prevHUD=now;let near=nearby(X,Z,95,true)[0];streetName=platformAt(X,Z)?.name||near?.[3]?.[0]|| (dist(X,Z)<4000?'La Chaux-de-Fonds':'Canton de Neuchâtel')
  $('street').textContent=onboard?'À bord · '+onboard.train.state.destination:watchPlane>=0?'Les Éplatures':streetName;$('alt').textContent=Math.round(g+1000)+' m · '+(onboard?'Train':pilot?'Pilotage':watchPlane>=0?'Suivi aérien':walking?'À pied':'Survol à '+Math.round(altitude)+' m')
  paintMap($('mini'),X,Z,Math.max(475,altitude*3.7),false)
 }
}
function paintMap(el,x,z,w,big){
 let W=el.width,H=el.height,h=w*H/W,k=W/w,c=el.getContext('2d'),x0=x-w/2,z0=z-h/2
 c.fillStyle='#283b42';c.fillRect(0,0,W,H)
 c.save();c.filter=big?'saturate(.72) brightness(.78)':'saturate(.65) brightness(.85)';aerial(c,x0,z0,w,h,W,H);c.restore()
 c.save();c.translate(W/2,H/2);c.scale(k,k);c.translate(-x,-z)
 c.strokeStyle=big?'#fff7':'#fffc';c.lineJoin='round';c.lineCap='round';c.beginPath()
 for(let r of roads){
  if(r[1]<(w>5500?6:4.4)||Math.abs(r.cx-x)>w/2+r.rad||Math.abs(r.cz-z)>h/2+r.rad)continue
  c.moveTo(r[3],r[4]);for(let i=5;i<r.length;i+=2)c.lineTo(r[i],r[i+1])
 }c.lineWidth=(big?2:2.3)/k;c.stroke()
 if(big||onboard)for(const [i,run] of runs.entries()){
  c.beginPath()
  for(const leg of new Set(run.links.map(l=>l.leg)))for(const [x,,z] of leg.p)c.lineTo(x,z)
  c.lineWidth=7/k;c.strokeStyle='#152738';c.stroke()
  c.lineWidth=4/k;c.strokeStyle=i?'#ffcd63':'#73f9c6';c.stroke()
 }
 c.strokeStyle='#fff';c.lineWidth=3/k;c.beginPath();for(let p of boundary)c.lineTo(...p);c.closePath();c.stroke();c.restore()
 let used=[]
 for(let p of (target?[target,...suggestions]:suggestions)){
  let a=(p[1]-x0)*k,b=(p[2]-z0)*k
  if(a<0||b<0||a>W||b>H)continue
  if(!big&&p!==target)continue
  let name=p[0].replace('Gare de La Chaux-de-Fonds','Gare CFF')
  c.font='600 24px Segoe UI';let width=c.measureText(name).width
  if(used.some(([i,j,l])=>Math.abs(i-a)<(width+l)/2+15&&Math.abs(j-b)<60))continue
  used.push([a,b,width])
  c.beginPath();c.arc(a,b,8,0,7);c.fillStyle='#f7523d';c.strokeStyle='white';c.lineWidth=3;c.fill();c.stroke()
  if(big){c.fillStyle='white';c.lineWidth=6;c.strokeStyle='#102530';c.textAlign='center';c.strokeText(name,a,b-16);c.fillText(name,a,b-16)}
 }
 c.save();c.translate((X-x0)*k,(Z-z0)*k);c.rotate(yaw)
 c.beginPath();c.moveTo(0,-23);c.lineTo(15,15);c.lineTo(0,9);c.lineTo(-15,15);c.closePath();c.fillStyle='#0186f9';c.strokeStyle='white';c.lineWidth=4;c.stroke();c.fill();c.restore()
 c.fillStyle='#132631cd';c.beginPath();c.arc(33,33,22,0,7);c.fill();c.fillStyle='white';c.font='bold 22px Segoe UI';c.textAlign='center';c.fillText('N',33,41)
}

function controls(){
 $('streetview').onclick=()=>{
  const x=X/1000,z=Z/1000
  const lon=6.819481463+.0131728185*x+.000104188*z+1.75522e-8*(x*x-z*z)-2.21415e-6*x*z
  const lat=47.102324032+.0000711413*x-.0089946171*z-7.55784e-7*x*x-1.18609e-8*x*z-9.17149e-9*z*z
  const heading=((yaw*180/pi+.45)%360+360)%360
  window.open('https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat.toFixed(6)+'%2C'+lon.toFixed(6)+'&heading='+heading.toFixed(1)+'&pitch='+(pitch*180/pi).toFixed(1),'_blank','noopener,noreferrer')
 }
 function resize(){
  let ratio=Math.min(devicePixelRatio,1.5,1900/innerWidth)
  renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();dirty=true
  if($('atlas').open)drawPlan()
 }
 window.onresize=resize;resize()
 $('home').onclick=reset;$('fly').onclick=()=>switchMode(false);$('walk').onclick=()=>switchMode(true)
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 $('tags').onclick=()=>{showTags=!showTags;$('tags').style.opacity=showTags?1:.52;dirty=true}
 let pointer=null
 canvas.onpointerdown=e=>{pointer=e;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(indoors&&pointer&&e.pointerId===pointer.pointerId){
   const rot=gallery.camera.rotation,dir=$('invertMouse').checked?1:-1
   rot.y-=dir*(e.clientX-pointer.clientX)*.004
   rot.x=clamp(rot.x-dir*(e.clientY-pointer.clientY)*.004,-1.12,1.1)
   pointer=e;return
  }
  if(pilot||driver||!pointer||e.pointerId!==pointer.pointerId)return
  if(onboard?.outside){onboard.orbit+=($('invertMouse').checked?1:-1)*(e.clientX-pointer.clientX)*.005;pointer=e;return}
  follow=false;let dir=$('invertMouse').checked?1:-1; if(watchPlane>=0){flightOrbit+=dir*(e.clientX-pointer.clientX)*.005;flightElevation=clamp(flightElevation+dir*(e.clientY-pointer.clientY)*.004,.03,1.2);pointer=e;dirty=true;return} yaw+=dir*(e.clientX-pointer.clientX)*.004;pitch=clamp(pitch-dir*(e.clientY-pointer.clientY)*.004,-1.53,1.4);pointer=e;dirty=true
 }
 canvas.onpointerup=canvas.onpointercancel=()=>pointer=null
 canvas.onwheel=e=>{e.preventDefault();zoom(clamp(-e.deltaY*.0015,-.5,.5))}
 for(let id of ['up','down']){
  let el=$(id);el.style.touchAction='none'
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);held=id=='up'?1:-1;zoom(.10*held)}
  el.onpointerup=el.onpointercancel=()=>held=0
 }
 let stick=$('stick')
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
 stick.onpointermove=e=>{if(!stick.hasPointerCapture(e.pointerId))return;let r=stick.getBoundingClientRect(),dx=e.clientX-r.x-51,dy=e.clientY-r.y-51,d=Math.max(35,dist(dx,dy));joyX=dx/d;joyY=dy/d;stick.style.setProperty('--x',joyX*30+'px');stick.style.setProperty('--y',joyY*30+'px')}
 stick.onpointerup=stick.onpointercancel=()=>{joyX=joyY=0;stick.style.cssText=''}
 function modal(n){keys={};held=0;$(n).showModal()}
 for(let el of document.querySelectorAll('dialog'))el.addEventListener('click',e=>{if(e.target===el){let r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}})
 try{$('invertMouse').checked=localStorage.getItem('cdf6.inverse')!=='0'}catch{}
 $('invertMouse').onchange=e=>{try{localStorage.setItem('cdf6.inverse',e.target.checked?'1':'0')}catch{}}
 $('help').onclick=()=>modal('info')
 let normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 let zentries=stops.map((s,i)=>{let p=[s[1]+' · MUZOO',s[3],-s[4],'Parc'];p.stop=i;return p})
 let all=[...zentries,...places,...addresses,...exhibits.map(([name],i)=>Object.assign([name,...roomStop.slice(1)],{viva:i}))];for(let p of all){
  p.norm=normalize(p[0])
  if(p.halt)p.stationName=normalize(p.halt.name)
 }
 const q=$('query')
 function fill(){
  let s=normalize(q.value),words=s.split(' '),list=s?all.filter(p=>words.every(w=>p.norm.includes(w)||p.stationName?.includes(w))).sort((a,b)=>score(b)-score(a)).slice(0,80):suggestions
  function score(p){return (p.stationName===s?120:p.norm==s?100:0)+(p===roomStop||p===museumStop||p.stop!=null||p.viva!=null?110:0)+(p.halt?7:0)+(p.norm.startsWith(s)?15:0)+(p.norm.includes(s)?6:0)+(p[3]=='Rue'?4:0)+(suggestions.includes(p)?5:0)-p.norm.length*.08}
  $('caption').textContent=s?(list.length?'Résultats dans la région':'Aucun lieu trouvé. Essaie un nom plus court.'):'Lieux à découvrir'
  $('results').replaceChildren();$('results').scrollTop=0
  for(let p of list){
   let el=document.createElement('button');el.innerHTML=icon(p[3]=='Musée'?'museum':p[3]=='Rue'?'map':'pin');el.append(document.createTextNode(p[0]));let desc=document.createElement('small');desc.textContent=p[3];el.append(desc);el.onclick=()=>jump(p,walking||p[0]==='Gare de La Chaux-de-Fonds'||visitors.includes(p));$('results').append(el)
  }
 }
 q.oninput=fill;q.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();e.stopPropagation();$('results').firstChild?.click()}}
 $('search').onclick=$('guide').onclick=()=>{modal('find');q.value='';fill();q.focus()}
 let mx,mz,mw,pl=$('plan'),drag
 function drawPlan(){
  pl.width=pl.clientWidth*2;pl.height=pl.clientHeight*2;mw=clamp(mw,180,Math.max(23500,26500*pl.width/pl.height));paintMap(pl,mx,mz,mw,true)
 }
 $('mini').onclick=$('map').onclick=()=>{modal('atlas');mx=X;mz=Z;mw=Math.max(2400,pl.clientWidth/pl.clientHeight*1400);drawPlan()}
 $('center').onclick=()=>{mx=500;mz=80;mw=2700;drawPlan()}
 $('all').onclick=()=>{mx=2000;mz=4500;mw=Math.max(22500,25500*pl.width/pl.height);drawPlan()}
 $('zp').onclick=()=>{mw/=1.7;drawPlan()};$('zm').onclick=()=>{mw*=1.7;drawPlan()}
 pl.onwheel=e=>{e.preventDefault();mw*=e.deltaY<0?.78:1.28;drawPlan()}
 pl.onpointerdown=e=>{pl.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,mx,mz]}
 pl.onpointermove=e=>{if(!drag)return;mx=clamp(drag[2]-(e.clientX-drag[0])*mw/pl.clientWidth,-8900,12900);mz=clamp(drag[3]-(e.clientY-drag[1])*mw/pl.clientWidth,-7900,16900);drawPlan()}
 pl.onpointerup=e=>{
  if(!drag)return;let d=dist(e.clientX-drag[0],e.clientY-drag[1]);drag=null;if(d>6)return
  let a=mx+(e.offsetX-pl.clientWidth*.5)*mw/pl.clientWidth,b=mz+(e.offsetY-pl.clientHeight*.5)*mw/pl.clientWidth
  if(boundX(a,b)!==a||b< -7920||b>16920)return
  jump(suggestions.find(p=>dist(p[1]-a,p[2]-b)<mw/pl.clientWidth*14)||['Point sur le plan',a,b,'Plan'])
 };pl.onpointercancel=()=>drag=null
 window.onkeydown=e=>{
  if(document.querySelector('dialog[open]'))return
  let k=e.key.length==1?e.key.toLowerCase():e.key
  if(k==' '||k.startsWith('Arrow')||k=='Enter')e.preventDefault()
  if(indoors&&['Escape',' ','m','Enter'].includes(k)){
   if(!e.repeat){if(k==='Escape')$('vReturn').click();if(k===' ')$('vClose').click();if(k==='Enter')$('search').click()}
   return
  }
  if(driver&&cabKeys[k]){
   e.preventDefault()
   if(!e.repeat||['up','down'].includes(cabKeys[k]))cabInput(cabKeys[k])
   return
  }
  if(!e.repeat){
   if(pilot&&k==='v')toggleCabin();if(k==' '&&!pilot)switchMode(!walking);if(k=='m')$('map').click();if(k=='Enter')$('search').click();if(k=='Escape'){if(onboard||watchPlane>=0)endTrip();else select(null);dirty=true}
  }keys[k]=true
 }
 window.onkeyup=e=>keys[e.key.length==1?e.key.toLowerCase():e.key]=false
 window.onblur=()=>{keys={};held=joyX=joyY=0;pointer=null}
}
async function init(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 let files=JSON.parse($('data').textContent);$('data').remove()
 let progress=async(n,txt)=>{ $('loadmsg').textContent=txt;$('progress').value=n;await new Promise(r=>setTimeout(r,22))}
 await progress(18,'Lecture des données de la commune…')
 let assets=collection(files.splice(8))
 let [h,mp,b,im,hi,regIm,regBuf,net]=await Promise.all(files.map((f,i)=>unpack(f,i>=3&&i<=5)));files=null
 base=im;detail=hi;region=regIm;u('regional',texture(region))
 reg=new Int16Array(regBuf)
 for(let i=2752;i<reg.length;i++)if(i%2751)reg[i]+=reg[i-2751]
 for(let i=1;i<reg.length;i++)if(i%2751)reg[i]+=reg[i-1]
 dem=new Int16Array(h)
 for(let i=3002;i<dem.length;i++)if(i%3001)dem[i]+=dem[i-3001]
 for(let i=1;i<dem.length;i++)if(i%3001)dem[i]+=dem[i-1]
 ;[places,addresses,roads,trees,boundary,crossings]=JSON.parse(new TextDecoder().decode(mp))
 await progress(48,'Assemblage des bâtiments et des toitures…')
 u('baseMap',texture(base));u('hiMap',texture(detail));u('tex',noiseTexture());u('fac',facades())
 await assets;makeSky();makeBuildings(b);regionalScene(JSON.parse(new TextDecoder().decode(net)));initShadow()
 await progress(73,'Mise en place des rues et des arbres…')
 wood();updateLand=makeLand();prepare();zooScene();zooUI();downtown()
 // The regional platforms are built with the vehicles in downtown().
 suggestions.push(roomStop,museumStop,...railPlaces);places.push(roomStop,museumStop,...railPlaces)
 for(const place of railPlaces)makeTag(place)
 reset();controls()
 await progress(94,'Préparation de la vue du centre…')
 frame(performance.now());$('loading').hidden=true
}
window.addEventListener('DOMContentLoaded',()=>init().catch(e=>{console.error(e);$('loadmsg').textContent='Ouverture impossible. Active l’accélération graphique WebGL 2 dans Chrome ou Edge. '+e.message}))

let crossings,props
function streetFurniture(ls,c,x,z){
 if(props){scene.remove(props);props.geometry.dispose();props.material.dispose();props=null}
 let pos=[],ind=[],rgb=[]
 let cs=1,sn=0,px=0,pz=0,py=0,slope=0
 function frameAt(ax,az,dx,dz){
  px=ax;pz=az;cs=dx;sn=dz;py=height(ax,az)
  slope=(height(ax+dx*2,az+dz*2)-height(ax-dx*2,az-dz*2))/4
 }
 function box(a,h,b,w,y,d,color,top=1,shift=0){
  let n=pos.length/3
  for(let j of [0,1])for(let [l,r] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   let u=a+w*.5*l*(j?top:1)+shift*j,v=b+d*.5*r*(j?(1+top)*.5:1)
   pos.push(px+u*cs-v*sn,py+h+y*j+u*slope,pz+u*sn+v*cs)
   rgb.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255)
  }
  for(let i of [0,1,2,2,3,0,4,7,6,6,5,4,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0])ind.push(n+i)
 }
 function wheel(u,v,r,col){
  let n=pos.length/3
  for(let j=0;j<2;j++)for(let i=0;i<12;i++){
   let t=i*pi/6,a=u+r*Math.cos(t),b=v-Math.sign(v)*.18*j
   pos.push(px+a*cs-b*sn,py+.315+Math.sin(t)*r+u*slope,pz+a*sn+b*cs)
   rgb.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255)
   if(i>=2)ind.push(n,n+i,n+i-1)
   let k=n+i,l=n+(i+1)%12;ind.push(k,l,k+12,l,l+12,k+12)
  }
 }
 let paints=[0xe3e1db,0x98a2a8,0x26394c,0x46657e,0xd9dad6,0x994039,0x44494c,0x26282b,0x787f84]
 for(let r of ls){
  if(!r[0]||r[1]<5||r[1]>12)continue
  for(let i=3;i<r.length-2;i+=2){
   let a=r[i],b=r[i+1],l=r[i+2]-a,m=r[i+3]-b,len=dist(l,m);if(len<17)continue
   let dx=l/len,dz=m/len,hash=Math.abs(Math.round(17*a+5*b))
   for(let k=10;k<len-4;k+=34){
    let off=r[1]/2+.88,ax=a+dx*k-off*dz,az=b+dz*k+off*dx
    if(dist(x-ax,z-az)>155)continue
    frameAt(ax,az,dx,dz)
    box(0,-.55,0,.145,7.25,.145,0x53616a,.64);box(0,-.4,0,.24,.9,.24,0x44505a)
    box(0,6.53,-.85,.106,.11,1.8,0x4c5a62);box(0,6.44,-1.77,.45,.19,.96,0x434e58);box(0,6.40,-1.77,.35,.05,.85,0xfff7dd)
   }
   for(let k=8;k<len-6;k+=7.5){
    let hash2=(hash+Math.floor(k*3))%29
    if(hash2>15||r[1]<5.6)continue
    let off=r[1]*.5-.74,ax=a+dx*k-off*dz,az=b+dz*k+off*dx
    if(dist(x-ax,z-az)>125||dist(ax-738,az+9)<16||dist(ax-837,az+61)<12)continue
    if(crossings.some(p=>Math.abs(p[0]-ax)<4&&Math.abs(p[1]-az)<4))continue
    let col=paints[hash2%paints.length],high=hash2%4==0?.22:0
    frameAt(ax,az,dx,dz)
    box(0,.19,0,4.36,.28,1.79,0x303337)
    box(-2.216,.41,0,.045,.14,.49,0xe7e5dc);box(-2.22,.56,0,.06,.07,1.18,0x25292e)
    box(2.217,.41,0,.05,.26,1.24,0x191c22);box(2.25,.45,0,.025,.15,.48,0xe3e1da)
    box(0,.36,0,4.43,.59+high,1.81,col,.975)
    box(-.15,.94+high,0,3.06,.56,1.76,0x314752,.67,-.14)
    box(-.29,1.49+high,0,2.09,.07,1.49,col)
    box(-.25,.93+high,0,.105,.58,1.74,0x293038,.8)
    for(let j of [-1,1]){
     box(-2.195,.62+high,.6*j,.06,.19,.45,0xc42821)
     box(2.182,.68+high,.61*j,.06,.17,.44,0xfff7d8)
     for(let u of [-1.42,1.42]){
      wheel(u,j*.947,.328,0x202123)
      wheel(u,j*.96,.198,0xa8afb0)
     }
    }
    c.save();c.translate(ax,az);c.rotate(Math.atan2(dz,dx));c.fillStyle='#10151d77';c.fillRect(-2.28,-1.12,4.78,2.22);c.restore()
   }
  }
 }
 if(!ind.length)return
 props=add(geom({position:[pos,3],clr:[rgb,3]},ind),shader(`varying vec3 colorP;
 void main(){
 vec3 norm=normalize(cross(dFdx(p),dFdy(p)));float lam=max(0.,dot(norm,sun));
 vec3 col=colorP*(vec3(.68,.71,.78)+vec3(.46,.42,.36)*lam)*(.73+.27*shading(p,.00014));
 gl_FragColor=vec4(atmosphere(col,distance(p,cameraPosition)),1.);}`,
 `varying vec3 p,colorP;attribute vec3 clr;void main(){p=position;colorP=clr;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`))
 props.layers.enable(1)
}
