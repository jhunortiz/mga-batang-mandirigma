// Terrain, props, lights and the walk grid. The world is one connected map floating over a deep misty abyss.
import * as T from 'three';
import {ROOMS,PATHS,REG,NPC,BIG,MISSION} from './data.js';
export const CS=2,GX=-178,GZ=-222,GW=180,GH=188;            // cell size, grid origin, grid size
export const YAW=Math.PI/4,PITCH=.86,RX=Math.cos(YAW),RZ=-Math.sin(YAW),UX=-Math.sin(YAW),UZ=-Math.cos(YAW); // screen right / screen up on the ground
export const VS=1/Math.cos(PITCH)*.97;                      // upright cards are stretched so they do not look squashed from above
let seed=20261222;export const rnd=()=>{seed=seed*1664525+1013904223|0;return(seed>>>0)/4294967296};
export const grid=new Uint8Array(GW*GH),reg=new Uint8Array(GW*GH),room=new Uint8Array(GW*GH).fill(255),seen=new Uint8Array(GW*GH),road=new Uint8Array(GW*GH);
export const cx=x=>Math.floor((x-GX)/CS),cz=z=>Math.floor((z-GZ)/CS),ci=(x,z)=>{const a=cx(x),b=cz(z);return a<0||b<0||a>=GW||b>=GH?-1:b*GW+a};
export const NL=10,U={uL:{value:Array.from({length:NL},()=>new T.Vector4(0,-99,0,1))},uC:{value:Array.from({length:NL},()=>new T.Vector3())},uAmb:{value:new T.Vector3(.3,.3,.35)},uFog:{value:new T.Vector3(.03,.03,.06)},uP:{value:new T.Vector3()},uT:{value:0},uS:{value:new T.Vector3(-13.5,0,0)}};
export const TONE=`vec3 tone(vec3 c){float l=max(c.r,max(c.g,c.b)),t=l<.5?l:.5+.44*(1.-exp(-(l-.5)/.44));vec3 p=mix(c,.5+.44*(1.-exp(-(c-.5)/.44)),step(.5,c));return mix(c*(t/max(l,.001)),p,.5);}`;
export const LIT=`uniform vec4 uL[${NL}];uniform vec3 uC[${NL}];uniform vec3 uAmb,uFog,uP;uniform float uT;
vec3 lit(vec3 p,vec3 n,float w){vec3 c=uAmb;for(int i=0;i<${NL};i++){vec3 d=uL[i].xyz-p;float l=length(d);float a=max(0.,1.-l/uL[i].w);c+=uC[i]*a*a*mix(1.,max(0.,dot(n,d/max(l,.01)))*1.5,w);}return c;}
vec3 fogged(vec3 c,vec3 p){float d=distance(p.xz,uP.xz);c=mix(c,uFog,smoothstep(20.,46.,d)*.92);return mix(c,uFog*1.25,smoothstep(-.4,-13.,p.y));}`;
export const obst=[],props=[],torches=[],chests=[],shrines=[],seals=[],spawns=[],cells=new Map();
const key=(x,z)=>(Math.floor(x/6)+500)*2000+Math.floor(z/6)+500;
export function addObst(x,z,r){const o={x,z,r};obst.push(o);const k=key(x,z);cells.has(k)?cells.get(k).push(o):cells.set(k,[o]);return o}
export function near(x,z){const a=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=cells.get(key(x+i*6,z+j*6));if(c)a.push(...c)}return a}
const n2=(x,z)=>Math.sin(x*.37+z*.21)*.5+Math.sin(x*.13-z*.41+2)*.5+Math.sin(x*.71+z*.63)*.25;
function carve(){
 const set=(x,z,r,rm,p)=>{const i=ci(x,z);if(i<0)return;if(p)road[i]=1;if(!grid[i]||rm!==255){grid[i]=1;reg[i]=r;if(rm!==255)room[i]=rm}};
 PATHS.forEach(([a,b,lock],k)=>{const A=ROOMS[a],B=ROOMS[b],R=Math.max(A[4],B[4]),L=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L,bend=R>2?0:(k%2?1:-1)*L*.12,W=R>2?3.1:3.3;
  for(let t=0;t<=1;t+=.4/L){const s=Math.sin(t*Math.PI)*bend,x=A[0]+(B[0]-A[0])*t+nx*s,z=A[1]+(B[1]-A[1])*t+nz*s;for(let i=-W;i<=W;i+=1)for(let j=-W;j<=W;j+=1)if(i*i+j*j<=W*W)set(x+i,z+j,t<.5?A[4]:B[4],255,i*i+j*j<3.4)}
  if(lock){const t=.5,s=Math.sin(t*Math.PI)*bend;seals.push({id:lock,x:A[0]+(B[0]-A[0])*t+nx*s,z:A[1]+(B[1]-A[1])*t+nz*s,nx,nz,w:W+2.4,open:false})}});
 ROOMS.forEach((o,k)=>{const [x,z,rx,rz,r,s]=o;for(let i=-rx-2;i<=rx+2;i+=1)for(let j=-rz-2;j<=rz+2;j+=1){const d=s==='r'?Math.max(Math.abs(i)/rx,Math.abs(j)/rz):Math.hypot(i/rx,j/rz)+n2(x+i,z+j)*.13;if(d<=1&&!(s==='r'&&Math.abs(i)>rx-2.5&&Math.abs(j)>rz-2.5&&(i*7+j)%2>0))set(x+i,z+j,r,k)}})}
const g=(a,b)=>a<0||b<0||a>=GW||b>=GH?0:grid[b*GW+a];
export const built=r=>r===3||r===4;
const tintOf=[[1.1,1.02,.92],[1,1.06,1],[.95,.98,1.12],[.95,.98,1.12],[1.12,.92,.92],[.95,1.06,1.04],[1.1,.98,.92],[1.1,1.05,.92],[1.02,1.05,1.1],[1.02,1.02,1.14]];
const LAY=['village','forest','grave','crypt','temple','swamp','ember','path','cliff','rice','shore','grove'],LY=[0,1,2,3,4,5,6,9,10,11]; // LY = picture of each region
// corners of open land are pulled and shaken so the edges look like broken earth, not like tiles
const cor=new Map();function corner(a,b){const k=b*1000+a;let v=cor.get(k);if(v)return v;const q=[g(a-1,b-1),g(a,b-1),g(a-1,b),g(a,b)],n=q[0]+q[1]+q[2]+q[3];let x=GX+a*CS,z=GZ+b*CS;
 const wall=[[a-1,b-1],[a,b-1],[a-1,b],[a,b]].some(([i,j])=>g(i,j)&&built(reg[j*GW+i]));
 if(n&&n<4&&!wall){let mx=0,mz=0;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,j],t)=>{if(q[t]){mx+=i;mz+=j}});const e=n===1?.42:n===3?.36:0;x+=mx*e+Math.sin(a*12.9+b*7.1)*.3;z+=mz*e+Math.sin(a*5.3+b*17.7)*.3}
 v=[x,z,n];cor.set(k,v);return v}
// Open land gets a smooth outline: the walkable cells are blurred into a field, and the line where it crosses LIM becomes the edge.
// Below the edge hang rings of rock. Built halls keep their straight walls.
const LIM=.42,FW=GW*CS,FH=GH*CS;let fld=null,near0=null;
function field(){const a=new Float32Array((FW+1)*(FH+1)),w=FW+1;near0=Float32Array.from(reg,(v,i)=>grid[i]?v:-1);for(let n=0;n<4;n++){const o=near0.slice();for(let i=0;i<o.length;i++)if(o[i]<0)for(const k of [1,-1,GW,-GW,GW+1,GW-1,1-GW,-1-GW])if(o[i+k]>=0){near0[i]=o[i+k];break}}
 const G1=(i,j)=>i<0||j<0||i>=FW||j>=FH?0:grid[(j>>1)*GW+(i>>1)];for(let j=0;j<=FH;j++)for(let i=0;i<=FW;i++)a[j*w+i]=(G1(i,j)+G1(i-1,j)+G1(i,j-1)+G1(i-1,j-1))/4;
 const all=a.slice();let b=a;for(let n=0;n<4;n++){const o=new Float32Array(b.length);for(let j=1;j<FH;j++)for(let i=1;i<FW;i++){const k=j*w+i;o[k]=(b[k]*2+b[k-1]+b[k+1]+b[k-w]+b[k+w])/6}b=o}
 for(let j=1;j<FH;j++)for(let i=1;i<FW;i++){const k=j*w+i;b[k]=b[k]*1.12+.05*Math.sin(i*.9+j*.35)+.05*Math.sin(j*1.15-i*.4+1.3)+.035*Math.sin(i*2.1+j*1.7);if(all[k]===1)b[k]=Math.max(b[k],LIM+.12);else if(all[k]>.6)b[k]=Math.max(b[k],LIM+.04)}
 fld=b}
export const edge=[];
function land(P,N,C,M,I){field();const w=FW+1,F=(i,j)=>fld[j*w+i],V=(x,y,z,n,c,m)=>{P.push(x,y,z);N.push(...n);C.push(...c);M.push(m);return P.length/3-1};
 const gr=(x,z)=>{const u=x-GX,v=z-GZ,i=Math.min(FW-2,Math.max(1,Math.floor(u))),j=Math.min(FH-2,Math.max(1,Math.floor(v))),a=u-i,b=v-j,g=(p,q)=>{const k=q*w+p;return[fld[k+1]-fld[k-1],fld[k+w]-fld[k-w]]},A=g(i,j),B=g(i+1,j),D=g(i,j+1),E=g(i+1,j+1),m=k=>(A[k]*(1-a)+B[k]*a)*(1-b)+(D[k]*(1-a)+E[k]*a)*b;const x0=-m(0),z0=-m(1),l=Math.hypot(x0,z0)||1;return[x0/l,z0/l]};
 const RG=[[0,0,1.15],[.16,-.22,1.05],[.3,-.9,.8],[.75,-2.2,.72],[.7,-3.8,.5],[1.5,-5.6,.4],[1.6,-9,.2],[2.6,-16,.05]],hsh=(x,z,k)=>Math.sin(x*1.7+k*2.3)*Math.sin(z*1.9-k*1.1)+.5*Math.sin(x*.6-z*.8+k);
 const ring=new Map(),rim=(x,z,t)=>{const k=Math.round(x*50)+','+Math.round(z*50);let v=ring.get(k);if(v)return v;const n=gr(x,z);v=RG.map(([o,y,c],q)=>{const d=q<2?0:hsh(x,z,q)*(.16+.1*q),ox=x+n[0]*(o+d),oz=z+n[1]*(o+d),yy=y+(q>1&&q<7?hsh(z,x,q+3)*.35:0);return V(ox,yy,oz,q<2?[n[0]*.45,.85,n[1]*.45]:[n[0],q===3||q===5?.55:.1,n[1]],t.map(e=>e*c),q<1?-1:8)});ring.set(k,v);return v};
 for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const c=(j>>1)*GW+(i>>1),r=near0[c];if(r<0||built(r))continue;const f=[F(i,j),F(i,j+1),F(i+1,j+1),F(i+1,j)],on=f.map(v=>v>LIM),n=on[0]+on[1]+on[2]+on[3];if(!n)continue;const t=tintOf[r],X=[i,i,i+1,i+1],Y=[j,j+1,j+1,j],sh=v=>.62+.38*Math.min(1,Math.max(0,(v-LIM)/.4)),pts=[],cut=[];
  if(n===4){const a=X.map((x,k)=>V(GX+x,0,GZ+Y[k],[0,1,0],t.map(e=>e*sh(f[k])),-1));I.push(a[0],a[1],a[2],a[0],a[2],a[3]);continue}
  for(let k=0;k<4;k++){const q=(k+1)%4;if(on[k])pts.push([GX+X[k],GZ+Y[k],sh(f[k])]);if(on[k]!==on[q]){const s=(LIM-f[k])/(f[q]-f[k]),p=[GX+X[k]+(X[q]-X[k])*s,GZ+Y[k]+(Y[q]-Y[k])*s,.62];pts.push(p);cut.push(p)}}
  const a=pts.map(p=>V(p[0],0,p[1],[0,1,0],t.map(e=>e*p[2]),-1));for(let k=2;k<a.length;k++)I.push(a[0],a[k-1],a[k]);
  for(let q=0;q+1<cut.length;q+=2){const p0=cut[q],p1=cut[q+1],u=rim(p0[0],p0[1],t),v=rim(p1[0],p1[1],t);for(let k=0;k+1<u.length;k++)I.push(u[k],u[k+1],v[k+1],u[k],v[k+1],v[k]);const m=gr(p0[0],p0[1]);edge.push([p0[0],p0[1],m[0],m[1],r])}}}
// soft shade on the ground around everything that stands on it, one texel per metre
function shade(){const w=FW,h=FH,a=new Float32Array(w*h).fill(1);for(const p of props){if(p.y||p.k==='portal'||p.k==='torch'||p.k==='brazier')continue;const R=Math.max(1.1,(PR[p.k]||.7)*1.7+p.h*.09),n=Math.ceil(R*1.5),x=p.x-GX,z=p.z-GZ,ox=UX*R*.12,oz=UZ*R*.12;for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const X=Math.floor(x)+i,Z=Math.floor(z)+j;if(X<0||Z<0||X>=w||Z>=h)continue;const d=Math.hypot(X+.5-x-ox,Z+.5-z-oz)/R;if(d<1.5)a[Z*w+X]*=1-.52*Math.exp(-d*d*2.1)}}
 const D=new Uint8Array(w*h*4);for(let i=0;i<w*h;i++){D[i*4]=a[i]*255;D[i*4+1]=Math.min(255,Math.max(0,(near(GX+i%w+.5,GZ+(i/w|0)+.5).length?1:0)*255));D[i*4+3]=255}const t=new T.DataTexture(D,w,h);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
function terrain(arr){
 const P=[],N=[],C=[],M=[],I=[];const quad=(p,n,c,m)=>{const b=P.length/3;for(let i=0;i<4;i++){P.push(...p[i]);N.push(...n);C.push(...(c[0].length?c[i]:c));M.push(m)}I.push(b,b+1,b+2,b,b+2,b+3)};
 for(let b=0;b<GH;b++)for(let a=0;a<GW;a++){if(!g(a,b)||!built(reg[b*GW+a]))continue;const r=reg[b*GW+a],t=tintOf[r],k=.95+rnd()*.1,K=[corner(a,b),corner(a,b+1),corner(a+1,b+1),corner(a+1,b)],cc=c=>{const q=(.55+.1125*c[2])*k;return[t[0]*q,t[1]*q,t[2]*q]};
  quad(K.map(c=>[c[0],0,c[1]]),[0,1,0],K.map(cc),-1);
  const D=-16,B=built(r),lip=B?.28:.55,dr=B?-.35:-.7,hi=[t[0]*.9,t[1]*.9,t[2]*.9],lo=[t[0]*.3,t[1]*.3,t[2]*.3],tp=[t[0]*1.12,t[1]*1.12,t[2]*1.12];
  const side=(p,q,nx,nz)=>{const px=p[0]+nx*lip,pz=p[1]+nz*lip,qx=q[0]+nx*lip,qz=q[1]+nz*lip;quad([[p[0],0,p[1]],[px,dr,pz],[qx,dr,qz],[q[0],0,q[1]]],[nx*.5,.8,nz*.5],[tp,hi,hi,tp],B?r:-1);quad([[px-nx*.15,dr,pz-nz*.15],[px-nx*.8,D,pz-nz*.8],[qx-nx*.8,D,qz-nz*.8],[qx-nx*.15,dr,qz-nz*.15]],[nx,0,nz],[hi,lo,lo,hi],B?r:8)};
  if(!g(a,b+1))side(K[1],K[2],0,1);if(!g(a+1,b))side(K[2],K[3],1,0);
  if(B){const x=GX+a*CS,z=GZ+b*CS,H=r===3?5:3.8,top=[t[0]*1.35,t[1]*1.35,t[2]*1.35],bt=[t[0]*.5,t[1]*.5,t[2]*.5],w=1.3,W=r; // tall walls only behind the player, never in front
   if(!g(a,b-1)){quad([[x,H,z],[x,0,z],[x+CS,0,z],[x+CS,H,z]],[0,0,1],[hi,bt,bt,hi],W);quad([[x,H,z-w],[x,H,z+.18],[x+CS,H,z+.18],[x+CS,H,z-w]],[0,1,0],top,W);quad([[x,H,z+.18],[x,H-.6,z+.18],[x+CS,H-.6,z+.18],[x+CS,H,z+.18]],[0,0,1],[top,hi,hi,top],8);if(a%3===0)quad([[x-.35,H-.6,z+.35],[x-.35,0,z+.35],[x+.35,0,z+.35],[x+.35,H-.6,z+.35]],[0,.2,1],[top,bt,bt,top],8)}
   if(!g(a-1,b)){quad([[x,H,z+CS],[x,0,z+CS],[x,0,z],[x,H,z]],[1,0,0],[hi,bt,bt,hi],W);quad([[x-w,H,z],[x-w,H,z+CS],[x+.18,H,z+CS],[x+.18,H,z]],[0,1,0],top,W);quad([[x+.18,H,z+CS],[x+.18,H-.6,z+CS],[x+.18,H-.6,z],[x+.18,H,z]],[1,0,0],[top,hi,hi,top],8);if(b%3===0)quad([[x+.35,H-.6,z+.35],[x+.35,0,z+.35],[x+.35,0,z-.35],[x+.35,H-.6,z-.35]],[1,.2,0],[top,bt,bt,top],8)}}}
 land(P,N,C,M,I);
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('col',new T.Float32BufferAttribute(C,3));G.setAttribute('mx',new T.Float32BufferAttribute(M,1));G.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):I);
 // region number per cell, spread outwards so ragged borders never sample empty land; road mask is blurred
 const R1=new Uint8Array(GW*GH*4),rg=Float32Array.from(reg,(v,i)=>grid[i]?v:-1);for(let n=0;n<3;n++){const o=rg.slice();for(let i=0;i<o.length;i++)if(o[i]<0)for(const k of [1,-1,GW,-GW,GW+1,GW-1,1-GW,-1-GW])if(o[i+k]>=0){rg[i]=o[i+k];break}}
 for(let i=0;i<rg.length;i++){let s=0,n=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const v=road[i+y*GW+x];if(v!==undefined){const w=(x?1:2)*(y?1:2);s+=v*w;n+=w}}R1[i*4]=LY[Math.max(0,rg[i])]*20;R1[i*4+1]=s/n*255;R1[i*4+3]=255}
 const rt=(f)=>{const t=new T.DataTexture(R1,GW,GH);t.minFilter=t.magFilter=f;t.needsUpdate=true;return t};
 const m=new T.ShaderMaterial({uniforms:{...U,tA:{value:arr},tS:{value:shade()},tR:{value:rt(T.NearestFilter)},tM:{value:rt(T.LinearFilter)}},side:T.DoubleSide,vertexShader:`attribute vec3 col;attribute float mx;varying vec3 vP,vN,vC;varying float vM;void main(){vP=position;vN=normal;vC=col;vM=mx;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`precision highp float;precision highp sampler2DArray;uniform sampler2DArray tA;uniform sampler2D tR,tM,tS;varying vec3 vP,vN,vC;varying float vM;${LIT}${TONE}
 float hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
 void main(){float n=ns(vP.xz*.34)*.65+ns(vP.xz*1.3)*.35;float L;vec3 c;vec2 u=vN.y>.45?vP.xz:(abs(vN.x)>.5?vP.zy:vP.xy);vec2 s=vec2(${(1/(GW*CS)).toFixed(7)},${(1/(GH*CS)).toFixed(7)});
 if(vM<-.5){vec2 j=vec2(n-.5,ns(vP.xz*.5+40.)-.5)*4.2;L=floor(texture2D(tR,(vP.xz+j-vec2(${GX}.,${GZ}.))*s).r*12.75+.5);
  vec3 a=texture(tA,vec3(u*.105,L)).rgb,b=texture(tA,vec3(vec2(u.y,-u.x)*.061+.37,L)).rgb;c=mix(a,b,smoothstep(.35,.7,ns(vP.xz*.13+7.)));
  if(L<.5){float gg=smoothstep(.50,.66,ns(vP.xz*.09+21.)*.8+n*.3);c=mix(c,texture(tA,vec3(u*.1,1.)).rgb*vec3(1.05,1.12,.8),gg*.85);}else if(L<1.5){float gg=smoothstep(.55,.7,ns(vP.xz*.075+3.)*.85+n*.25);c=mix(c,texture(tA,vec3(u*.1,5.)).rgb*vec3(1.,1.15,.85),gg*.6);}
  float r=texture2D(tM,(vP.xz-vec2(${GX}.,${GZ}.))*s).g;if(L<2.5||L>4.5){r=smoothstep(.42,.62,r+(n-.5)*.55);vec3 q=texture(tA,vec3(u*.12,7.)).rgb;if(L>4.5&&L<5.5)q*=vec3(.62,.72,.66);if(L>5.5&&L<6.5)q*=vec3(.62,.5,.5);if(L>9.5&&L<10.5)q*=vec3(.9,.98,1.02);if(L>10.5)q*=vec3(.62,.66,.9);c=mix(c,q,r*.92);}}
 else if(abs(vM-3.)>.004&&abs(vM-4.)>.004){L=8.;vec3 w=pow(abs(normalize(vN)),vec3(3.));w/=w.x+w.y+w.z;c=texture(tA,vec3(vP.zy*.13,8.)).rgb*w.x+texture(tA,vec3(vP.xy*.13,8.)).rgb*w.z+texture(tA,vec3(vP.xz*.13,8.)).rgb*w.y;c*=1.5;c=mix(c,c*vec3(.75,.95,.55)*1.25,smoothstep(-1.6,-.1,vP.y+n*1.2-.6)*.7);}
 else{L=floor(vM+.5);c=texture(tA,vec3(u*vec2(.11,.125),L)).rgb;}
 c=pow(c,vec3(.92));c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.78);c=mix(vec3(.24),c,.86);float h=dot(c,vec3(.33));vec3 nn=normalize(vN+(vec3(${RX.toFixed(4)},0.,${RZ.toFixed(4)})*-dFdx(h)+vec3(${UX.toFixed(4)},0.,${UZ.toFixed(4)})*-dFdy(h))*vec3(1.,1.,1.)*5.5*(vN.y>.45?1.:.4));
 vec3 lg=lit(vP,nn,.75);if(vM<-.5||vN.y>.8)lg*=texture2D(tS,(vP.xz-vec2(${GX}.,${GZ}.))*s*vec2(1.)).r;vec3 o=c*vC*lg*1.2;o*=.82+.36*ns(vP.xz*.045+11.);
 if(L>4.5&&L<5.5&&vM<0.){float w=smoothstep(.60,.68,ns(vP.xz*.21+3.)*.8+n*.25);float rp=ns(vP.xz*2.2+vec2(uT*.5,uT*.33))-ns(vP.xz*2.6-vec2(uT*.4,-uT*.2));vec3 wc=vec3(.03,.13,.14)*(.6+lg)+lg*pow(max(0.,.56+rp),7.)*.45;o=mix(o,wc,w*.86);}
 if(L>5.5&&L<6.5){float e=smoothstep(.12,.42,c.r-c.b*1.25-.06);o+=c*vec3(1.7,.62,.12)*e*(1.15+.45*sin(uT*1.6+n*9.));}
 gl_FragColor=vec4(fogged(tone(o*1.14),vP),1.);}`});
 return new T.Mesh(G,m)}
function mist(arr){ // what lies below the land: drifting fog, black water in the swamp, lava under the mountain. uS = height, water, lava
 const G=new T.PlaneGeometry(420,420);G.rotateX(-Math.PI/2);const m=new T.ShaderMaterial({uniforms:{...U,tA:{value:arr}},vertexShader:`varying vec3 vP;uniform vec3 uP,uS;void main(){vP=position+vec3(uP.x,uS.x,uP.z);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
 fragmentShader:`precision highp float;precision highp sampler2DArray;uniform sampler2DArray tA;varying vec3 vP;uniform vec3 uFog,uS,uP,uAmb;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 p=vP.xz*.07;float a=n(p+uT*.05)*.6+n(p*2.3-uT*.08)*.3+n(p*5.+uT*.1)*.12;vec3 k=mix(texture(tA,vec3(vP.xz*.055,8.)).rgb,texture(tA,vec3(vP.zx*.05+.3,1.)).rgb*vec3(.8,1.,.75),smoothstep(.42,.58,n(vP.xz*.06+5.)))*uAmb*(.55+.9*n(vP.xz*.09+31.));float fo=smoothstep(.36,.74,a+.12*n(p*1.3+uT*.03));vec3 c=mix(k*.95+uFog*.35,uFog*(1.05+a*a*3.4)+vec3(.012,.014,.016)*a*4.,.14+.7*fo);
 if(uS.y>.01){vec2 q=vP.xz*.8;float r=n(q+uT*.4)-n(q*1.3-uT*.3);vec3 w=vec3(.012,.07,.075)+vec3(.05,.2,.19)*a*a+vec3(.16,.32,.3)*pow(max(0.,.5+r*.85),7.);c=mix(c,w,uS.y);}
 if(uS.z>.01){float k=abs(n(vP.xz*.16+uT*.03)-.5)*2.,v=abs(n(vP.xz*.42-uT*.05)-.5)*2.;float l=pow(1.-k,5.)+pow(1.-v,8.)*.5;c=mix(c,vec3(.09,.015,.01)+vec3(1.5,.42,.06)*l+vec3(.3,.05,0.)*a,uS.z);}
 c=mix(c,uFog,smoothstep(26.,60.,distance(vP.xz,uP.xz)));gl_FragColor=vec4(c,1.);}`});return new T.Mesh(G,m)}
// Scenery is packed into one texture and one mesh so a whole forest costs a single draw call.
const PH={balete:11,dead:7.4,palm:9.4,bush:2.5,rock:2.5,hut:7.2,well:4.2,cart:3.3,torch:4,stall:4.8,crates:2.5,log:2.1,graves:2.6,angel:4.6,tomb:5.2,fence:2.3,pillar:6.4,broken:3.8,idol:5.6,coffin:2.5,brazier:3.1,skulls:2,crystal:3.3,portal:6,mangrove:9.6,reeds:3.2,lotus:2,boat:4.4,ribs:4.6,shack:6.6,coral:2.9,spire:7.6,vent:2,obsidian:2.9,burnt:7.4,eidol:6,rice:2.9,bale:7,scare:4.6,wall:2.7,wreck:8.4,anchor:3.6,cpalm:9,beacon:12,shroom:4.4,etree:10.4,bloom:3.8,arch:5.4};
const PR={balete:1.7,dead:.8,palm:.6,bush:0,rock:1.4,hut:2.9,well:1.4,cart:1.5,torch:.35,stall:1.9,crates:1.2,log:1.2,graves:1.3,angel:1,tomb:2,fence:1.1,pillar:1,broken:1.2,idol:1.4,coffin:1.6,brazier:.8,skulls:.9,crystal:1.1,portal:0,mangrove:1.7,reeds:0,lotus:0,boat:1.9,ribs:1.6,shack:2.5,coral:1.3,spire:1.5,vent:.9,obsidian:1.1,burnt:.8,eidol:1.8,rice:0,bale:2.5,scare:.5,wall:1.7,wreck:3,anchor:1.1,cpalm:.7,beacon:2.2,shroom:1.4,etree:1.8,bloom:.9,arch:1.9};
export const put=(k,x,z,s=1,f=0)=>{props.push({k,x,z,y:0,h:PH[k]*s,f});if(PR[k])addObst(x,z,PR[k]*s);if(k==='torch'||k==='brazier')torches.push({x,z,y:PH[k]*.95*s*VS,c:[1.05,.5,.17],r:12});if(k==='crystal')torches.push({x,z,y:1.6,c:[.75,.35,1.35],r:10,q:1});if(k==='portal')torches.push({x,z,y:2.4,c:[.25,.75,1.4],r:12,q:1});if(k==='vent')torches.push({x,z,y:1.6,c:[1.2,.42,.1],r:11});if(k==='obsidian')torches.push({x,z,y:1.4,c:[1.1,.4,.08],r:9,q:1});if(k==='lotus')torches.push({x,z,y:1.2,c:[.15,.55,.95],r:9,q:1});if(k==='hut'||k==='shack')torches.push({x:x+.8,z:z+.8,y:3,c:[.8,.42,.14],r:9,q:2});if(k==='beacon')torches.push({x,z,y:9,c:[.35,1.2,.7],r:16,q:1});if(k==='shroom')torches.push({x,z,y:2,c:[.12,.75,.85],r:10,q:1});if(k==='etree')torches.push({x,z,y:3.4,c:[.8,.35,1],r:11,q:1});if(k==='bloom')torches.push({x,z,y:1.8,c:[.65,.25,1],r:7,q:1});if(k==='arch')torches.push({x,z,y:2,c:[.2,.55,1.1],r:9,q:1});if(k==='eidol')torches.push({x,z,y:3,c:[1.2,.4,.1],r:13})};
const free=(x,z,r)=>{const i=ci(x,z);if(i<0||!grid[i])return false;for(const o of near(x,z))if(Math.hypot(o.x-x,o.z-z)<o.r+r)return false;return true};
function onPath(x,z){for(const [a,b] of PATHS){const A=ROOMS[a],B=ROOMS[b],dx=B[0]-A[0],dz=B[1]-A[1],t=Math.max(0,Math.min(1,((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(A[0]+dx*t-x,A[1]+dz*t-z)<3.4)return true}return false}
function scatter(){
 for(const [k,x,z,s] of [['hut',-10,-11,1],['hut',10,-13,1.05],['hut',-15,2,.9],['well',2,2,1],['cart',-6,11,1],['stall',-12,8,1],['crates',-13,-3,1],['crates',6,-11,.9],['stall',14,1,1],['log',5,12,1],['torch',-5,-7],['torch',5,-7],['torch',-6,4],['torch',8,5],['bush',15,-5],['palm',-14,9],['bush',14,8],['bush',-3,14],['rock',7,13]])put(k,x,z,s);
 ROOMS.forEach((o,ri)=>{const [x,z,rx,rz,r,s,role]=o;if(!r)return;const R=REG[r];
  if(role==='shrine'){put('portal',x-5,z-4,.9);shrines.push({x:x-5,z:z-4,r,n:R.n,i:shrines.length+1})}
  if(role==='cache')chests.push({x,z,big:1});else if(role!=='shrine'&&!BIG.includes(role)&&rnd()<.75)chests.push({x:x+(rnd()-.5)*rx,z:z-rz*.6});
  const big=BIG.includes(role);
  const F=r===1||r===5||r>6?'torch':r===6?'vent':'brazier';for(let i=0;i<(big?4:2);i++){const a=i*Math.PI/(big?2:1)+.75,px=x+Math.cos(a)*rx*.68,pz=z+Math.sin(a)*rz*.68;if(free(px,pz,1.5)&&!onPath(px,pz))put(F,px,pz)}
  if(role==='kapre')put('balete',x-6,z-7,1.35);if(role==='bakunawa'){put('idol',x-9,z-10,1.3);put('idol',x+4,z-13,1.3)}if(role==='siyokoy'){put('shack',x-8,z-7,1.1);put('boat',x+7,z-8,1.2)}if(role==='higante'){put('eidol',x-7,z-9,1.3);put('spire',x+6,z-10,1.2)}if(role==='tikbalang'){put('bale',x-8,z-7,1.15);put('scare',x+4,z-9,1.2)}if(role==='kapitan'){put('wreck',x-8,z-7,1.25);put('beacon',x+8,z-9,1.1)}if(role==='mangkukulam'){put('etree',x-7,z-8,1.35);put('arch',x+6,z-9,1.2)}if(role==='whitelady'){put('tomb',x-7,z-8,1.2);put('angel',x+5,z-9,1.2)}
  const n=big?9:12;for(let i=0;i<n*6;i++){const a=rnd()*6.283,d=.62+rnd()*.42,px=x+Math.cos(a)*rx*d,pz=z+Math.sin(a)*rz*d,k=R.pr[rnd()*R.pr.length|0];if(i>n*4&&d>.7)continue;if(onPath(px,pz)||!free(px,pz,PR[k]+1.7))continue;
   const front=(px-x)*UX+(pz-z)*UZ<-3&&PH[k]>6;if(front)continue;put(k,px,pz,.82+rnd()*.36,rnd()<.5&&k!=='hut'?1:0)}
  if(role!=='shrine'&&!big)spawns.push({x,z,rx,rz,r,ri,n:role==='cache'?4:5+(rnd()*3|0)});if(big)spawns.push({x,z,rx,rz,r,ri,boss:role})});
 for(let b=1;b<GH-1;b++)for(let a=1;a<GW-1;a++){const i=b*GW+a;if(!grid[i]||built(reg[i]))continue;const x=GX+(a+.5)*CS,z=GZ+(b+.5)*CS,back=!g(a-1,b)||!g(a,b-1),fr=!g(a+1,b)||!g(a,b+1);if(!back&&!fr)continue;const q=rnd();if(back&&q<.34&&!onPath(x,z)){const k=REG[reg[i]].pr?REG[reg[i]].pr[rnd()*REG[reg[i]].pr.length|0]:'palm';if(free(x,z,1.2))put(k,x,z,.9+rnd()*.3)}else if(q<.5&&free(x,z,1))put(['bush','bush','bush','skulls','skulls','reeds','rock','rice','rock','bloom'][reg[i]],x+(rnd()-.5),z+(rnd()-.5),.55+rnd()*.3)}
 below();litter()}
// a second forest far below the edge, so the land floats above something
const DEEP=[['palm','balete'],['balete','palm','dead'],['dead','tomb','dead'],['pillar','broken','idol'],['idol','pillar','broken'],['mangrove','reeds','mangrove','shack','ribs'],['spire','burnt','spire'],['palm','bale','dead'],['cpalm','wreck','ribs'],['etree','shroom','etree']];
function below(){for(let b=2;b<GH-2;b+=2)for(let a=2;a<GW-2;a+=2){if(g(a,b))continue;let r=-1,m=9,L=[0,0];for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)if(g(a+i,b+j)&&Math.abs(i)+Math.abs(j)<m){m=Math.abs(i)+Math.abs(j);r=reg[(b+j)*GW+a+i];L=[i,j]}if(r<0||m<2||rnd()>.5)continue;const k=DEEP[r][rnd()*DEEP[r].length|0],sw=r===5||r===8;if(sw&&m<3)continue;const x=GX+(a+rnd())*CS,z=GZ+(b+rnd())*CS,h=PH[k]*(sw?.8:1.15)*(.8+rnd()*.4);let y=sw?-2.4:-9-rnd()*4;/* trees on the near side of the land stay under its edge, or the ground would cut their crowns */if(L[0]*UX+L[1]*UZ>-.3*Math.hypot(...L)&&!sw)y=Math.min(y,-h*VS-.3);props.push({k,x,z,y,h,f:rnd()<.5?1:0})}}
// small things on the ground: grass, flowers, bones, embers
export const bits=[];const BITS=[[0,0,1,2,3,4,5,8],[0,1,2,3,0,1,7,8,4],[6,6,7,8,9,10,11,6,13],[12,14,15,13,10,9,8],[12,16,14,13,10,15],[1,2,19,3,20,18,7,17],[21,22,23,8,21,10,22],[0,1,1,3,8,1,4,9],[8,10,9,8,17,10],[2,3,2,7,4,0,8]];
function litter(){for(let b=0;b<GH;b++)for(let a=0;a<GW;a++){const i=b*GW+a;if(!grid[i])continue;const r=reg[i],n=built(r)?.16:road[i]?.22:1.5;for(let q=n;q>0;q--){if(rnd()>q)break;const x=GX+(a+.15+rnd()*.7)*CS,z=GZ+(b+.15+rnd()*.7)*CS,L=BITS[r];let k=L[Math.min(L.length-1,rnd()*rnd()*L.length*1.25|0)];bits.push({k,x,z,h:(k===11?1.5:k<4?1.05:k===6?1:.8)*(.75+rnd()*.5),f:rnd()<.5?1:0})}}}
// where the objects of each mission and its cage stand: always on free ground, always in the same place
export const relics=[],cages=[];
function spot(x,z,r){for(let q=0;q<9;q+=.7)for(let i=0;i<14;i++){const a=i*.449*2-1.2+q,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;if(free(X,Z,r)&&free(X+1.5,Z,.2)&&free(X-1.5,Z,.2)&&free(X,Z+1.5,.2)&&!onPath(X,Z))return[X,Z]}return[x,z]}
function quests(){MISSION.forEach((m,mi)=>{if(m.obj){const l=ROOMS.filter(o=>o[4]===m.r&&!BIG.includes(o[6])).sort((a,b)=>(a[6]==='cache'?1:0)-(b[6]==='cache'?1:0)),st=l.length/m.obj[1];for(let i=0;i<m.obj[1];i++){const o=l[Math.min(l.length-1,Math.floor(i*st+st*.5))],[x,z]=spot(o[0]+3.5,o[1]+2.5,1.4);relics.push({x,z,m:mi,i,k:m.obj[0],rx:o[2],rz:o[3]});addObst(x,z,1.1)}}
 const b=ROOMS.find(o=>o[6]===m.boss),[x,z]=spot(b[0]-1,b[1]-b[3]*.62,1.7);cages.push({x,z,m:mi});addObst(x,z,1.3)})}
export async function loadImg(s){return new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error('missing '+s));i.src=s})}
// Standing scenery in map tiles, so the phone only draws the tiles on screen. Each picture has a normal map and drops a shadow.
function cards(scene,list,at,uni,wind){const S=36,m=new Map();for(const p of list){const k=Math.floor(p.x/S)+','+Math.floor(p.z/S);m.has(k)?m.get(k).push(p):m.set(k,[p])}
 const mat=new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,vertexShader:`attribute vec4 base;varying vec2 vU,vH;varying vec3 vP,vA,vL,vD,vB;varying vec4 vS,vQ;varying float vF;${LIT}
 void main(){vU=uv;vP=position;vB=base.xyz;vF=base.w;float t=clamp((position.y-base.z)/10.,0.,1.2);vH=vec2(position.y-base.z,abs(base.w));if(abs(base.w)>${wind?'0.':'6.'})vP.xz+=vec2(sin(uT*1.1+base.x),cos(uT*.9+base.y))*${wind?'.16*max(0.,position.y-base.z)':'.16*t*t'};
 vec3 q=vec3(base.x,1.+(position.y-base.z)*.3,base.y);vA=uAmb;vL=vec3(0.);vec3 D=vec3(0.);for(int i=0;i<${NL};i++){vec3 d=uL[i].xyz-q;float l=length(d),a=max(0.,1.-l/uL[i].w);a*=a;vL+=uC[i]*a;D+=d/max(l,.1)*a*dot(uC[i],vec3(.4));}
 D+=vec3(-.2,.35,.25);vD=normalize(vec3(D.x*${RX.toFixed(4)}+D.z*${RZ.toFixed(4)},D.y*.6-(D.x*${UX.toFixed(4)}+D.z*${UZ.toFixed(4)})*-.3,.35-(D.x*${UX.toFixed(4)}+D.z*${UZ.toFixed(4)})*.7));
 gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);vS=gl_Position;vQ=projectionMatrix*viewMatrix*vec4(uP+vec3(0.,2.,0.),1.);}`,
 fragmentShader:`precision highp float;uniform sampler2D map,nm;varying vec2 vU,vH;varying vec3 vP,vA,vL,vD,vB;varying vec4 vS,vQ;varying float vF;uniform vec3 uFog,uP;${TONE}
 void main(){vec4 c=texture2D(map,vU);if(c.a<.4)discard;vec2 d=vS.xy/vS.w-vQ.xy/vQ.w;d.x*=1.9;float f=dot(vB.xy-uP.xz,vec2(${(-UX).toFixed(3)},${(-UZ).toFixed(3)}));
 if(f>.6&&vH.y>3.4){float k=smoothstep(.62,.28,length(d));if(k>fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*1.1+.03)discard;}
 vec3 n=texture2D(nm,vU).xyz*2.-1.;n.x*=sign(vF);n=normalize(n);float k=max(0.,dot(n,vD));vec3 o=c.rgb*(vA*(.85+.35*n.y+.15*n.z)+vL*(.35+.85*k))*1.25+c.rgb*pow(1.-max(0.,n.z),2.)*vec3(.13,.14,.2);o*=.6+.4*smoothstep(0.,2.2,vH.x);
 float w=smoothstep(.55,.95,c.r)*smoothstep(.12,.5,c.r-c.b);o+=c.rgb*w*.3;o=tone(o*1.16);
 o=mix(o,uFog*1.25,smoothstep(-1.,-13.,vP.y)*.9);float q=smoothstep(20.,46.,distance(vB.xy,uP.xz))*.92;gl_FragColor=vec4(mix(o,uFog,q),smoothstep(.4,.75,c.a));}`});
 const sh=wind?null:new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec4 base;varying vec2 vU;varying float vK;uniform vec3 uP;void main(){vU=uv;float h=position.y-base.z;vec2 p=position.xz+vec2(${(RX*.52-UX*.34).toFixed(4)},${(RZ*.52-UZ*.34).toFixed(4)})*h*.62;vK=(1.-clamp(h/14.,0.,.7))*(1.-smoothstep(18.,34.,distance(base.xy,uP.xz)));gl_Position=projectionMatrix*viewMatrix*vec4(p.x,.045,p.y,1.);}`,fragmentShader:`precision mediump float;uniform sampler2D map;varying vec2 vU;varying float vK;void main(){float a=texture2D(map,vU).a;if(a<.4)discard;gl_FragColor=vec4(0.,0.,.02,.42*vK);}`});
 for(const l of m.values()){l.sort((a,b)=>(b.x*UX+b.z*UZ)-(a.x*UX+a.z*UZ));const mk=(l,mt,ord)=>{if(!l.length)return;const P=[],V=[],B=[],I=[];for(const p of l){const a=at[p.k],h=p.h*VS*(wind?.8:1),w=p.h*a[4]/2,b=P.length/3,y=p.y||0;for(const [i,j] of [[-1,0],[1,0],[1,1],[-1,1]]){P.push(p.x+RX*w*i,y+h*j-.05*h*(1-j),p.z+RZ*w*i);const u=p.f?(1-i)/2:(i+1)/2;V.push(a[0]+a[2]*u,a[1]+a[3]*j);B.push(p.x,p.z,y,(p.f?-1:1)*h)}I.push(b,b+1,b+2,b,b+2,b+3)}
   const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(V,2));G.setAttribute('base',new T.Float32BufferAttribute(B,4));G.setIndex(I);G.computeBoundingSphere();G.boundingSphere.radius+=6;const M=new T.Mesh(G,mt);M.renderOrder=ord;scene.add(M)};mk(l,mat,3);if(sh)mk(l.filter(p=>!p.y),sh,1)}}
function shafts(scene){const P=[],V=[],I=[],C=[];ROOMS.forEach((o,k)=>{const c=[[.5,.36,.2],[.2,.42,.3],[.22,.28,.55],null,[.5,.1,.12],[.12,.42,.42],[.55,.2,.06],[.5,.38,.16],[.16,.36,.42],[.36,.22,.55]][o[4]];if(!c)return;for(let i=0;i<3;i++){const x=o[0]+(rnd()-.5)*o[2]*1.4,z=o[1]+(rnd()-.5)*o[3]*1.4,w=1.6+rnd()*2.2,b=P.length/3,H=17;for(const [a,j] of [[-1,0],[1,0],[.55,1],[-.55,1]]){P.push(x+RX*(w*a-j*6),j*H,z+RZ*(w*a-j*6));V.push((a+1)/2,j);C.push(...c,k*3+i)}I.push(b,b+1,b+2,b,b+2,b+3)}});
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(V,2));G.setAttribute('col',new T.Float32BufferAttribute(C,4));G.setIndex(I);const M=new T.Mesh(G,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'attribute vec4 col;varying vec2 v;varying vec3 c;uniform float uT;void main(){v=uv;c=col.rgb*(.75+.25*sin(uT*.5+col.a));gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'precision mediump float;varying vec2 v;varying vec3 c;void main(){float a=smoothstep(0.,.5,v.x)*smoothstep(1.,.5,v.x)*smoothstep(0.,.3,v.y)*smoothstep(1.,.55,v.y);gl_FragColor=vec4(c*a*.34,1.);}'}));M.renderOrder=6;scene.add(M)}
export async function buildWorld(scene,maxTex=4096){
 carve();scatter();quests();const S=768,ims=await Promise.all(LAY.map(n=>loadImg('art/g/'+n+'.webp'))),c=document.createElement('canvas');c.width=c.height=S;const X=c.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(S*S*4*LAY.length);ims.forEach((im,i)=>{X.drawImage(im,0,0,S,S);D.set(X.getImageData(0,0,S,S).data,i*S*S*4)});
 const A=new T.DataArrayTexture(D,S,S,LAY.length);A.format=T.RGBAFormat;A.wrapS=A.wrapT=T.RepeatWrapping;A.magFilter=T.LinearFilter;A.minFilter=T.LinearMipmapLinearFilter;A.generateMipmaps=true;A.anisotropy=4;A.needsUpdate=true;
 const ground=terrain(A);ground.frustumCulled=false;scene.add(ground,mist(A));
 const small=(navigator.deviceMemory||4)<3||maxTex<4096;const tx=async s=>{let i=await loadImg(s);if(small){const c=document.createElement('canvas');c.width=i.width>>1;c.height=i.height>>1;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);i=c}const t=new T.Texture(i);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t},[a,b,j]=await Promise.all([tx('art/props.webp'),tx('art/props_n.webp'),fetch('art/props.json').then(r=>r.json())]);
 cards(scene,props,j,{...U,map:{value:a},nm:{value:b}},0);cards(scene,bits.map(b=>({...b,k:'b'+b.k})),j,{...U,map:{value:a},nm:{value:b}},1);shafts(scene)}
export const walk=(x,z)=>{const i=ci(x,z);return i>=0&&grid[i]===1};
// slide along edges, props and sealed gates
export function move(o,dx,dz,r,fly){const ok=(x,z)=>walk(x+r*.6,z)&&walk(x-r*.6,z)&&walk(x,z+r*.6)&&walk(x,z-r*.6);
 if(ok(o.x+dx,o.z+dz)||!ok(o.x,o.z)&&walk(o.x+dx,o.z+dz)){o.x+=dx;o.z+=dz}else if(ok(o.x+dx,o.z))o.x+=dx;else if(ok(o.x,o.z+dz))o.z+=dz;
 if(!fly)for(const b of near(o.x,o.z)){const ex=o.x-b.x,ez=o.z-b.z,d=Math.hypot(ex,ez)||.01,m=b.r*.8+r*.6;if(d<m){const tx=-ez/d,tz=ex/d,g=(dx*tx+dz*tz>=0?1:-1)*Math.hypot(dx,dz)*.6/m,ux=ex/d+tx*g,uz=ez/d+tz*g,l=Math.hypot(ux,uz),nx=b.x+ux/l*m,nz=b.z+uz/l*m;// glide around round props instead of sticking to them
   if(walk(nx,nz)){o.x=nx;o.z=nz}}}
 for(const s of seals)if(!s.open){const px=-s.nz,pz=s.nx,a=(o.x-s.x)*px+(o.z-s.z)*pz,b=(o.x-s.x)*s.nx+(o.z-s.z)*s.nz;if(Math.abs(b)<s.w&&Math.abs(a)<1.5){const k=(a<0?-1.5:1.5)-a;o.x+=px*k;o.z+=pz*k}}}
// Flow field on 1 m cells: one search outwards from the hero, shared by every monster, that knows chasms, trees, rocks and sealed gates.
const NX=GW*CS,NZ=GH*CS,FAR=1e9,REACH=54,blk=new Uint8Array(NX*NZ),dist=new Float32Array(NX*NZ),NB=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
let gates=-1;const cell=(x,z)=>{const i=Math.floor(x-GX),j=Math.floor(z-GZ);return i<1||j<1||i>=NX-1||j>=NZ-1?-1:j*NX+i};
const barred=(x,z)=>seals.some(s=>!s.open&&Math.abs((x-s.x)*-s.nz+(z-s.z)*s.nx)<1.5&&Math.abs((x-s.x)*s.nx+(z-s.z)*s.nz)<s.w);
function mapCells(){gates=seals.filter(s=>s.open).length;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=GX+i+.5,z=GZ+j+.5;blk[j*NX+i]=!walk(x+.5,z)||!walk(x-.5,z)||!walk(x,z+.5)||!walk(x,z-.5)||near(x,z).some(o=>Math.hypot(o.x-x,o.z-z)<o.r*.8+.5)||barred(x,z)?1:0}}
export function flowTo(x,z){if(gates!==seals.filter(s=>s.open).length)mapCells();dist.fill(FAR);const c=cell(x,z);if(c<0)return;const B=[[c]];dist[c]=0;
 for(let k=0;k<REACH*2;k++)for(let n=0;B[k]&&n<B[k].length;n++){const i=B[k][n],d=dist[i];if((d*2|0)<k)continue;for(const [a,b,w] of NB){const j=i+a+b*NX,q=d+w;if(blk[j]||dist[j]<=q||a&&b&&(blk[i+a]||blk[i+b*NX]))continue;dist[j]=q;const t=q*2|0;(B[t]=B[t]||[]).push(j)}}}
export const clear=(x,z,x1,z1)=>{const n=Math.ceil(Math.hypot(x1-x,z1-z)/.6);for(let i=1;i<n;i++){const c=cell(x+(x1-x)*i/n,z+(z1-z)*i/n);if(c<0||blk[c])return false}return true};
// which way to walk: straight when nothing is in between, else towards the furthest visible step of the path
export function flowDir(x,z,tx,tz){let bx=tx,bz=tz;if(!clear(x,z,tx,tz)){let c=cell(x,z);if(c<0)return null;bx=x;bz=z;for(let s=0;s<6;s++){let m=dist[c],q=c;for(const [a,b] of NB){const j=c+a+b*NX;if(!blk[j]&&dist[j]<m&&!(a&&b&&(blk[c+a]||blk[c+b*NX]))){m=dist[j];q=j}}if(q===c)break;c=q;const X=GX+c%NX+.5,Z=GZ+(c/NX|0)+.5;if(s&&!clear(x,z,X,Z))break;bx=X;bz=Z}}
 const l=Math.hypot(bx-x,bz-z);return l<.01?null:[(bx-x)/l,(bz-z)/l]}
