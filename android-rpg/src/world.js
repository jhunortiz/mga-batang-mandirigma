// Terrain, props, lights and the walk grid. The world is one connected map floating over a deep misty abyss.
import * as T from 'three';
import {ROOMS,PATHS,REG,NPC} from './data.js';
export const CS=2,GX=-66,GZ=-222,GW=122,GH=122;            // cell size, grid origin, grid size
export const YAW=Math.PI/4,PITCH=.86,RX=Math.cos(YAW),RZ=-Math.sin(YAW),UX=-Math.sin(YAW),UZ=-Math.cos(YAW); // screen right / screen up on the ground
export const VS=1/Math.cos(PITCH)*.97;                      // upright cards are stretched so they do not look squashed from above
let seed=20261222;export const rnd=()=>{seed=seed*1664525+1013904223|0;return(seed>>>0)/4294967296};
export const grid=new Uint8Array(GW*GH),reg=new Uint8Array(GW*GH),room=new Uint8Array(GW*GH).fill(255),seen=new Uint8Array(GW*GH);
export const cx=x=>Math.floor((x-GX)/CS),cz=z=>Math.floor((z-GZ)/CS),ci=(x,z)=>{const a=cx(x),b=cz(z);return a<0||b<0||a>=GW||b>=GH?-1:b*GW+a};
export const NL=10,U={uL:{value:Array.from({length:NL},()=>new T.Vector4(0,-99,0,1))},uC:{value:Array.from({length:NL},()=>new T.Vector3())},uAmb:{value:new T.Vector3(.3,.3,.35)},uFog:{value:new T.Vector3(.03,.03,.06)},uP:{value:new T.Vector3()},uT:{value:0}};
export const LIT=`uniform vec4 uL[${NL}];uniform vec3 uC[${NL}];uniform vec3 uAmb,uFog,uP;uniform float uT;
vec3 lit(vec3 p,vec3 n,float w){vec3 c=uAmb;for(int i=0;i<${NL};i++){vec3 d=uL[i].xyz-p;float l=length(d);float a=max(0.,1.-l/uL[i].w);c+=uC[i]*a*a*mix(1.,max(0.,dot(n,d/max(l,.01)))*1.5,w);}return c;}
vec3 fogged(vec3 c,vec3 p){float d=distance(p.xz,uP.xz);c=mix(c,uFog,smoothstep(20.,46.,d)*.92);return mix(c,uFog*1.25,smoothstep(-.4,-13.,p.y));}`;
export const obst=[],props=[],torches=[],chests=[],shrines=[],seals=[],spawns=[],cells=new Map();
const key=(x,z)=>(Math.floor(x/6)+500)*2000+Math.floor(z/6)+500;
export function addObst(x,z,r){const o={x,z,r};obst.push(o);const k=key(x,z);cells.has(k)?cells.get(k).push(o):cells.set(k,[o]);return o}
export function near(x,z){const a=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=cells.get(key(x+i*6,z+j*6));if(c)a.push(...c)}return a}
const n2=(x,z)=>Math.sin(x*.37+z*.21)*.5+Math.sin(x*.13-z*.41+2)*.5+Math.sin(x*.71+z*.63)*.25;
function carve(){
 const set=(x,z,r,rm)=>{const i=ci(x,z);if(i<0)return;if(!grid[i]||rm!==255){grid[i]=1;reg[i]=r;if(rm!==255)room[i]=rm}};
 PATHS.forEach(([a,b,lock],k)=>{const A=ROOMS[a],B=ROOMS[b],R=Math.max(A[4],B[4]),L=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L,bend=R>2?0:(k%2?1:-1)*L*.12,W=R>2?3.1:3.3;
  for(let t=0;t<=1;t+=.4/L){const s=Math.sin(t*Math.PI)*bend,x=A[0]+(B[0]-A[0])*t+nx*s,z=A[1]+(B[1]-A[1])*t+nz*s;for(let i=-W;i<=W;i+=1)for(let j=-W;j<=W;j+=1)if(i*i+j*j<=W*W)set(x+i,z+j,t<.5?A[4]:B[4],255)}
  if(lock){const t=.5,s=Math.sin(t*Math.PI)*bend;seals.push({id:lock,x:A[0]+(B[0]-A[0])*t+nx*s,z:A[1]+(B[1]-A[1])*t+nz*s,nx,nz,w:W+2.4,open:false})}});
 ROOMS.forEach((o,k)=>{const [x,z,rx,rz,r,s]=o;for(let i=-rx-2;i<=rx+2;i+=1)for(let j=-rz-2;j<=rz+2;j+=1){const d=s==='r'?Math.max(Math.abs(i)/rx,Math.abs(j)/rz):Math.hypot(i/rx,j/rz)+n2(x+i,z+j)*.13;if(d<=1&&!(s==='r'&&Math.abs(i)>rx-2.5&&Math.abs(j)>rz-2.5&&(i*7+j)%2>0))set(x+i,z+j,r,k)}})}
const g=(a,b)=>a<0||b<0||a>=GW||b>=GH?0:grid[b*GW+a];
const tintOf=[[1.08,.98,.86],[.92,1.02,.95],[.86,.9,1.08],[.82,.88,1.05],[1.1,.78,.8]];
function terrain(tex){
 const P=[],N=[],C=[],M=[],I=[];const quad=(p,n,c,m)=>{const b=P.length/3;for(let i=0;i<4;i++){P.push(...p[i]);N.push(...n);C.push(...c[i]);M.push(m)}I.push(b,b+1,b+2,b,b+2,b+3)};
 const ao=(a,b)=>{const s=g(a-1,b-1)+g(a,b-1)+g(a-1,b)+g(a,b);return .5+.125*s};
 for(let b=0;b<GH;b++)for(let a=0;a<GW;a++){if(!g(a,b))continue;const r=reg[b*GW+a],t=tintOf[r],m=r>2?1:(r===2?.38:r===0?.22:0),x=GX+a*CS,z=GZ+b*CS,k=.93+rnd()*.12,cc=(i,j)=>{const q=ao(i,j)*k;return[t[0]*q,t[1]*q,t[2]*q]};
  quad([[x,0,z],[x,0,z+CS],[x+CS,0,z+CS],[x+CS,0,z]],[0,1,0],[cc(a,b),cc(a,b+1),cc(a+1,b+1),cc(a+1,b)],m);
  const D=-15,hi=[t[0]*.95,t[1]*.95,t[2]*.95],lo=[t[0]*.4,t[1]*.4,t[2]*.4];
  if(!g(a,b+1))quad([[x,0,z+CS],[x,D,z+CS],[x+CS,D,z+CS],[x+CS,0,z+CS]],[0,0,1],[hi,lo,lo,hi],1);
  if(!g(a+1,b))quad([[x+CS,0,z+CS],[x+CS,D,z+CS],[x+CS,D,z],[x+CS,0,z]],[1,0,0],[hi,lo,lo,hi],1);
  if(r>2){const H=r===3?4.6:3.4,top=[t[0]*1.25,t[1]*1.25,t[2]*1.25],bt=[t[0]*.62,t[1]*.62,t[2]*.62],w=1.1; // tall walls only behind the player, never in front
   if(!g(a,b-1)){quad([[x,H,z],[x,0,z],[x+CS,0,z],[x+CS,H,z]],[0,0,1],[hi,bt,bt,hi],1);quad([[x,H,z-w],[x,H,z],[x+CS,H,z],[x+CS,H,z-w]],[0,1,0],[top,top,top,top],1)}
   if(!g(a-1,b)){quad([[x,H,z+CS],[x,0,z+CS],[x,0,z],[x,H,z]],[1,0,0],[hi,bt,bt,hi],1);quad([[x-w,H,z],[x-w,H,z+CS],[x,H,z+CS],[x,H,z]],[0,1,0],[top,top,top,top],1)}}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('col',new T.Float32BufferAttribute(C,3));G.setAttribute('mx',new T.Float32BufferAttribute(M,1));G.setIndex(I);
 const m=new T.ShaderMaterial({uniforms:{...U,tA:{value:tex.forest},tB:{value:tex.stone}},side:T.DoubleSide,vertexShader:`attribute vec3 col;attribute float mx;varying vec3 vP,vN,vC;varying float vM;void main(){vP=position;vN=normal;vC=col;vM=mx;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`precision highp float;uniform sampler2D tA,tB;varying vec3 vP,vN,vC;varying float vM;${LIT}
 vec3 tx(vec2 u,float k){return mix(texture2D(tA,u).rgb*1.25,texture2D(tB,u*1.15).rgb,k);}
 void main(){vec2 u=vN.y>.5?vP.xz:(vN.x>.5?vP.zy:vP.xy);u*=vec2(.055,.11);float n=texture2D(tA,vP.xz*.013).r*2.2-.35;float k=clamp(vM+(vM>.05&&vM<.95?(n-.35)*1.6:0.),0.,1.);
 vec3 c=tx(u,k);float h=dot(c,vec3(.33)),e=.004;float hx=dot(tx(u+vec2(e,0.),k),vec3(.33))-h,hy=dot(tx(u+vec2(0.,e*2.),k),vec3(.33))-h;
 vec3 nn=normalize(vN+(vN.y>.5?vec3(-hx,0.,-hy):vec3(-hx*vN.z,-hy,-hx*vN.x))*3.2);
 c=c*vC*lit(vP,nn,.75)*1.35;gl_FragColor=vec4(fogged(c,vP),1.);}`});
 return new T.Mesh(G,m)}
function mist(){ // slow clouds far below the floor give the drop its depth
 const G=new T.PlaneGeometry(420,420);G.rotateX(-Math.PI/2);const m=new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 vP;uniform vec3 uP;void main(){vP=position+vec3(uP.x,-13.5,uP.z);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
 fragmentShader:`precision highp float;varying vec3 vP;uniform vec3 uFog;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 p=vP.xz*.07;float a=n(p+uT*.05)*.6+n(p*2.3-uT*.08)*.3+n(p*5.+uT*.1)*.12;gl_FragColor=vec4(uFog*(.65+a*a*3.1),1.);}`});return new T.Mesh(G,m)}
// Scenery is packed into one texture and one mesh so a whole forest costs a single draw call.
const PH={balete:9.5,dead:7,palm:8.5,rock:2.6,bush:2.7,hut:6.4,well:3.6,graves:2.5,torch:3.1,cart:2.9,pillar:5.6,broken:3.9,idol:5,coffin:2.5,brazier:2.9,skulls:1.7,crystal:3.2,portal:5.6};
const PR={balete:1.5,dead:.8,palm:.6,rock:1.6,bush:0,hut:2.8,well:1.4,graves:1.3,torch:.35,cart:1.5,pillar:1.1,broken:1.3,idol:1.5,coffin:1.6,brazier:.8,skulls:.9,crystal:1.1,portal:0};
export const put=(k,x,z,s=1,f=0)=>{props.push({k,x,z,h:PH[k]*s,f});if(PR[k])addObst(x,z,PR[k]*s);if(k==='torch'||k==='brazier')torches.push({x,z,y:PH[k]*.95*s*VS,c:[1.05,.5,.17],r:12});if(k==='crystal')torches.push({x,z,y:1.6,c:[.75,.35,1.35],r:10,q:1});if(k==='portal')torches.push({x,z,y:2.4,c:[.25,.75,1.4],r:12,q:1})};
const free=(x,z,r)=>{const i=ci(x,z);if(i<0||!grid[i])return false;for(const o of near(x,z))if(Math.hypot(o.x-x,o.z-z)<o.r+r)return false;return true};
function onPath(x,z){for(const [a,b] of PATHS){const A=ROOMS[a],B=ROOMS[b],dx=B[0]-A[0],dz=B[1]-A[1],t=Math.max(0,Math.min(1,((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(A[0]+dx*t-x,A[1]+dz*t-z)<3.4)return true}return false}
function scatter(){
 for(const [k,x,z,s] of [['hut',-10,-11,1],['hut',10,-13,1.05],['hut',-15,2,.9],['well',2,2,1],['cart',-6,10,1],['torch',-5,-7],['torch',5,-7],['torch',-6,4],['torch',8,5],['palm',15,-5],['palm',-14,9],['bush',14,8],['bush',-3,14],['rock',7,13]])put(k,x,z,s);
 ROOMS.forEach((o,ri)=>{const [x,z,rx,rz,r,s,role]=o;if(!r)return;const R=REG[r];
  if(role==='shrine'){put('portal',x-5,z-4,.9);shrines.push({x:x-5,z:z-4,r,n:R.n,i:shrines.length+1})}
  if(role==='cache')chests.push({x,z,big:1});else if(role!=='shrine'&&!['kapre','whitelady','batibat','manananggal','bakunawa'].includes(role)&&rnd()<.75)chests.push({x:x+(rnd()-.5)*rx,z:z-rz*.6});
  const big=['kapre','whitelady','batibat','manananggal','bakunawa'].includes(role);
  const F=r===1?'torch':'brazier';for(let i=0;i<(big?4:2);i++){const a=i*Math.PI/(big?2:1)+.75,px=x+Math.cos(a)*rx*.68,pz=z+Math.sin(a)*rz*.68;if(free(px,pz,1.5)&&!onPath(px,pz))put(F,px,pz)}
  if(role==='kapre')put('balete',x-6,z-7,1.35);if(role==='bakunawa'){put('idol',x-9,z-10,1.3);put('idol',x+4,z-13,1.3)}
  const n=big?9:12;for(let i=0;i<n*6;i++){const a=rnd()*6.283,d=.62+rnd()*.42,px=x+Math.cos(a)*rx*d,pz=z+Math.sin(a)*rz*d,k=R.pr[rnd()*R.pr.length|0];if(i>n*4&&d>.7)continue;if(onPath(px,pz)||!free(px,pz,PR[k]+1.7))continue;
   const front=(px-x)*UX+(pz-z)*UZ<-3&&PH[k]>6;if(front)continue;put(k,px,pz,.82+rnd()*.36,rnd()<.5&&k!=='hut'?1:0)}
  if(role!=='shrine'&&!big)spawns.push({x,z,rx,rz,r,ri,n:role==='cache'?4:5+(rnd()*3|0)});if(big)spawns.push({x,z,rx,rz,r,ri,boss:role})});
 for(let b=1;b<GH-1;b++)for(let a=1;a<GW-1;a++){const i=b*GW+a;if(!grid[i]||reg[i]>2)continue;const x=GX+(a+.5)*CS,z=GZ+(b+.5)*CS,back=!g(a-1,b)||!g(a,b-1),fr=!g(a+1,b)||!g(a,b+1);if(!back&&!fr)continue;const q=rnd();if(back&&q<.34&&!onPath(x,z)){const k=REG[reg[i]].pr?REG[reg[i]].pr[rnd()*4|0]:'palm';if(free(x,z,1.2))put(k,x,z,.9+rnd()*.3)}else if(q<.5&&free(x,z,1))put('bush',x+(rnd()-.5),z+(rnd()-.5),.55+rnd()*.3)}}
export async function loadImg(s){return new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error('missing '+s));i.src=s})}
export async function buildWorld(scene){
 carve();scatter();
 const tl=async s=>{const t=new T.Texture(await loadImg(s));t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;return t};
 const [forest,stone]=await Promise.all([tl('art/g_forest.webp'),tl('art/g_stone.webp')]);const ground=terrain({forest,stone});scene.add(ground,mist());ground.frustumCulled=false;
 const names=Object.keys(PH),im=await Promise.all(names.map(n=>loadImg('art/p/'+n+'.webp'))),c=document.createElement('canvas');c.width=2048;c.height=1024;const X=c.getContext('2d'),at={};let x=2,y=2;
 names.forEach((n,i)=>{const w=im[i].width*1.05|0,h=im[i].height*1.05|0;if(x+w+2>2048){x=2;y+=320}X.drawImage(im[i],x,y,w,h);at[n]=[x/2048,1-(y+h)/1024,w/2048,h/1024,w/h];x+=w+4});
 const tex=new T.CanvasTexture(c);tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
 const P=[],V=[],B=[],I=[];props.sort((a,b)=>(b.x*UX+b.z*UZ)-(a.x*UX+a.z*UZ));
 for(const p of props){const a=at[p.k],h=p.h*VS,w=p.h*a[4]/2,b=P.length/3;for(const [i,j] of [[-1,0],[1,0],[1,1],[-1,1]]){P.push(p.x+RX*w*i,h*j-.12*h*(1-j)*.4,p.z+RZ*w*i);const u=p.f?(1-i)/2:(i+1)/2;V.push(a[0]+a[2]*u,a[1]+a[3]*j);B.push(p.x,p.z,h)}I.push(b,b+1,b+2,b,b+2,b+3)}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(V,2));G.setAttribute('base',new T.Float32BufferAttribute(B,3));G.setIndex(I);
 const m=new T.ShaderMaterial({uniforms:{...U,map:{value:tex}},transparent:true,side:T.DoubleSide,vertexShader:`attribute vec3 base;varying vec2 vU;varying vec3 vP,vL,vB;varying vec4 vS,vQ;${LIT}
 void main(){vU=uv;vP=position;vB=base;float t=position.y/max(base.z,.1);if(base.z>7.)vP.xz+=vec2(sin(uT*1.1+base.x),cos(uT*.9+base.y))*.13*t*t;vL=lit(vec3(base.x,1.2+position.y*.35,base.y),vec3(0.,1.,0.),0.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);vS=gl_Position;vQ=projectionMatrix*viewMatrix*vec4(uP+vec3(0.,2.,0.),1.);}`,
 fragmentShader:`precision highp float;uniform sampler2D map;varying vec2 vU;varying vec3 vP,vL,vB;varying vec4 vS,vQ;uniform vec3 uFog,uP;
 void main(){vec4 c=texture2D(map,vU);if(c.a<.4)discard;vec2 d=vS.xy/vS.w-vQ.xy/vQ.w;d.x*=1.9;float f=dot(vB.xy-uP.xz,vec2(${(-UX).toFixed(3)},${(-UZ).toFixed(3)}));
 if(f>.6&&vB.z>3.8){float k=smoothstep(.62,.28,length(d));if(k>fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25))+.125)*1.15)discard;}
 float q=smoothstep(20.,46.,distance(vB.xy,uP.xz))*.92;gl_FragColor=vec4(mix(c.rgb*vL*1.45,uFog,q),smoothstep(.4,.75,c.a));}`});
 const M=new T.Mesh(G,m);M.frustumCulled=false;M.renderOrder=3;scene.add(M)}
export const walk=(x,z)=>{const i=ci(x,z);return i>=0&&grid[i]===1};
// slide along edges, props and sealed gates
export function move(o,dx,dz,r,fly){const ok=(x,z)=>walk(x+r*.6,z)&&walk(x-r*.6,z)&&walk(x,z+r*.6)&&walk(x,z-r*.6);
 if(ok(o.x+dx,o.z+dz)||!ok(o.x,o.z)&&walk(o.x+dx,o.z+dz)){o.x+=dx;o.z+=dz}else if(ok(o.x+dx,o.z))o.x+=dx;else if(ok(o.x,o.z+dz))o.z+=dz;
 if(!fly)for(const b of near(o.x,o.z)){const ex=o.x-b.x,ez=o.z-b.z,d=Math.hypot(ex,ez)||.01,m=b.r*.8+r*.6;if(d<m){const tx=-ez/d,tz=ex/d,g=(dx*tx+dz*tz>=0?1:-1)*Math.hypot(dx,dz)*.6/m,ux=ex/d+tx*g,uz=ez/d+tz*g,l=Math.hypot(ux,uz),nx=b.x+ux/l*m,nz=b.z+uz/l*m;// glide around round props instead of sticking to them
   if(walk(nx,nz)){o.x=nx;o.z=nz}}}
 for(const s of seals)if(!s.open){const px=-s.nz,pz=s.nx,a=(o.x-s.x)*px+(o.z-s.z)*pz,b=(o.x-s.x)*s.nx+(o.z-s.z)*s.nz;if(Math.abs(b)<s.w&&Math.abs(a)<1.5){const k=(a<0?-1.5:1.5)-a;o.x+=px*k;o.z+=pz*k}}}
// flow field: every monster can find its way around chasms to the hero
export const flow=new Int16Array(GW*GH);const Q=new Int32Array(GW*GH);
export function flowTo(x,z){flow.fill(-1);const s=ci(x,z);if(s<0)return;let h=0,t=0;Q[t++]=s;flow[s]=0;while(h<t){const i=Q[h++],d=flow[i];if(d>22)continue;for(const k of [1,-1,GW,-GW]){const j=i+k;if(j>=0&&j<flow.length&&flow[j]<0&&grid[j]){flow[j]=d+1;Q[t++]=j}}}}
export function flowDir(x,z){const i=ci(x,z);if(i<0||flow[i]<0)return null;let b=i,m=flow[i];for(const k of [1,-1,GW,-GW,GW+1,GW-1,-GW+1,-GW-1]){const j=i+k;if(flow[j]>=0&&flow[j]<m){if(Math.abs(k)>1&&Math.abs(k)!==GW){const a=k>0?GW:-GW;if(!grid[i+a]||!grid[i+k-a])continue}m=flow[j];b=j}}if(b===i)return null;const dx=GX+(b%GW+.5)*CS-x,dz=GZ+((b/GW|0)+.5)*CS-z,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]}
