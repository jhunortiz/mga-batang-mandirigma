// Pooled particles, ground marks and the card material used by every living thing.
import * as T from 'three';
import {U,LIT,RX,RZ,UX,UZ,VS,YAW,PITCH} from './world.js';
function atlas(){const S=128,c=document.createElement('canvas');c.width=c.height=S*4;const X=c.getContext('2d');const cell=(i,f)=>{X.save();X.beginPath();X.rect(i%4*S,(i>>2)*S,S,S);X.clip();X.translate(i%4*S+S/2,(i>>2)*S+S/2);X.fillStyle=X.strokeStyle='#fff';f();X.restore()};
 const rad=(r,st)=>{const g=X.createRadialGradient(0,0,0,0,0,r);st.forEach(([p,a])=>g.addColorStop(p,`rgba(255,255,255,${a})`));X.fillStyle=g;X.fillRect(-S/2,-S/2,S,S)};
 cell(0,()=>rad(62,[[0,1],[.18,.75],[.45,.22],[1,0]]));
 cell(1,()=>{X.scale(1,.13);rad(62,[[0,1],[.35,.8],[1,0]])});
 cell(2,()=>{for(let i=0;i<16;i++){X.save();const a=i*2.4,r=i*1.6;X.translate(Math.cos(a)*r,Math.sin(a)*r);const g=X.createRadialGradient(0,0,0,0,0,32);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,0)');X.fillStyle=g;X.fillRect(-40,-40,80,80);X.restore()}});
 cell(3,()=>rad(62,[[0,0],[.68,0],[.86,.95],[.92,1],[1,0]]));
 cell(4,()=>{for(let i=0;i<22;i++){X.globalAlpha=.05+i/22*.32;X.beginPath();X.arc(0,0,58-i*.4,-1.35,1.35);X.arc(-14-i*.75,0,52-i*.5,1.2,-1.2,true);X.fill()}});
 cell(5,()=>{X.lineWidth=2.5;for(const r of [60,52,26]){X.beginPath();X.arc(0,0,r,0,7);X.stroke()}X.lineWidth=2;for(let k=0;k<2;k++){X.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI*2/3+k*Math.PI;X.lineTo(Math.cos(a)*51,Math.sin(a)*51)}X.stroke()}for(let i=0;i<16;i++){X.save();X.rotate(i*Math.PI/8);X.fillRect(54,-2,5,i%2?4:7);X.restore()}});
 for(const q of [6])cell(q,()=>{let s=q*77;const r=()=>(s=s*16807%2147483647)/2147483647;X.beginPath();for(let i=0;i<=22;i++){const a=i/22*6.283,d=22+r()*13;X.lineTo(Math.cos(a)*d,Math.sin(a)*d)}X.fill();for(let i=0;i<24;i++){const a=r()*6.3,d=26+r()*32;X.beginPath();X.ellipse(Math.cos(a)*d,Math.sin(a)*d,1.5+r()*6,1+r()*3,a,0,7);X.fill()}});
 cell(8,()=>{for(let i=0;i<4;i++){X.save();X.rotate(i*Math.PI/4);X.scale(1,i%2?.05:.09);rad(i%2?36:62,[[0,1],[.3,.8],[1,0]]);X.restore()}rad(24,[[0,1],[1,0]])});
 cell(9,()=>rad(62,[[0,.75],[.5,.55],[1,0]]));
 cell(10,()=>{rad(62,[[0,.12],[.8,.3],[.93,.42],[.94,1],[.985,1],[1,0]])});
 cell(11,()=>{X.beginPath();X.moveTo(-30,0);X.lineTo(0,-13);X.lineTo(36,0);X.lineTo(0,13);X.fill();X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.moveTo(-30,0);X.lineTo(36,0);X.lineTo(0,13);X.fill()});
 cell(12,()=>{for(let i=0;i<9;i++){X.globalAlpha=.22;X.beginPath();const k=1-i*.09;X.moveTo(0,-58*k);X.bezierCurveTo(30*k,-14,34*k,40*k,0,46*k);X.bezierCurveTo(-34*k,40*k,-30*k,-10,0,-58*k);X.fill()}});
 cell(13,()=>{X.lineCap='round';for(const [w,a] of [[14,.12],[7,.3],[2.6,1]]){X.lineWidth=w;X.globalAlpha=a;X.beginPath();X.moveTo(-62,0);[[-40,-12],[-24,9],[-4,-14],[14,10],[34,-8],[62,0]].forEach(p=>X.lineTo(...p));X.stroke()}});
 cell(14,()=>{X.beginPath();X.ellipse(0,0,28,7,0,0,7);X.fill();for(const s of [-1,1])for(const t of [-1,1]){X.beginPath();X.arc(s*28,t*6,8,0,7);X.fill()}});
 cell(15,()=>{X.beginPath();for(let i=0;i<8;i++){X.save();X.rotate(i*Math.PI/4);X.beginPath();X.moveTo(8,-9);X.quadraticCurveTo(40,-15,60,0);X.quadraticCurveTo(40,15,8,9);X.fill();X.restore()}});
 cell(7,()=>{let s=901;const r=()=>(s=s*16807%2147483647)/2147483647,arm=(x,y,a,l,w)=>{for(let i=0;i<5&&l>3;i++){const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;X.lineWidth=w;X.beginPath();X.moveTo(x,y);X.lineTo(x1,y1);X.stroke();if(w>1.4&&r()<.6)arm(x1,y1,a+(r()<.5?-1:1)*(.5+r()*.5),l*.6,w*.55);x=x1;y=y1;a+=(r()-.5)*.9;l*=.82;w*=.74}};X.lineCap='round';for(let i=0;i<9;i++)arm(0,0,i/9*6.283+r()*.4,15+r()*4,5)});
 const t=new T.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t}
export const FX={GLOW:0,SPARK:1,SMOKE:2,RING:3,SLASH:4,RUNE:5,SPLAT:6,CRACK:7,FLARE:8,SHADOW:9,DISC:10,SHARD:11,FLAME:12,BOLT:13,BONE:14,PETAL:15};
let tex;
class Pool{constructor(scene,n,add,flat,order){tex=tex||atlas();this.n=n;this.k=0;this.a=[];const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  this.P=new T.InstancedBufferAttribute(new Float32Array(n*3),3);this.S=new T.InstancedBufferAttribute(new Float32Array(n*4),4);this.C=new T.InstancedBufferAttribute(new Float32Array(n*4),4);for(const b of [this.P,this.S,this.C])b.setUsage(T.DynamicDrawUsage);g.setAttribute('iP',this.P);g.setAttribute('iS',this.S);g.setAttribute('iC',this.C);this.g=g;
  const m=new T.ShaderMaterial({uniforms:{...U,map:{value:tex}},transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,vertexShader:`attribute vec3 iP;attribute vec4 iS,iC;varying vec2 vU;varying vec4 vC;${LIT}void main(){float c=cos(iS.z),s=sin(iS.z);vec2 q=position.xy*iS.xy;q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);vec3 p=iP;${flat?'p+=vec3(q.x,0.,-q.y);':'p+=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*q.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*q.y;'}vU=(vec2(mod(iS.w,4.),3.-floor(iS.w/4.))+uv)/4.;vC=iC;${add?'':'vC.rgb*=min(vec3(1.4),lit(p,vec3(0.,1.,0.),0.)*1.3);'}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision mediump float;uniform sampler2D map;varying vec2 vU;varying vec4 vC;void main(){vec4 t=texture2D(map,vU);gl_FragColor=vec4(vC.rgb*t.rgb,vC.a*t.a);}`});
  this.m=new T.Mesh(g,m);this.m.frustumCulled=false;this.m.renderOrder=order;scene.add(this.m)}
 // o: x y z, vx vy vz, w h, r(otation) vr, c [r g b], a(lpha), l(ife), gr(avity), gw (growth), t (sprite), dr(ag), st(retch), fi (fade in)
 add(o){o.age=0;o.w=o.w||1;o.h=o.h||o.w;o.r=o.r||0;o.a=o.a===undefined?1:o.a;if(this.a.length<this.n)this.a.push(o);else{this.a[this.k]=o;this.k=(this.k+1)%this.n}return o}
 tick(dt){let j=0;const A=this.a,P=this.P.array,S=this.S.array,C=this.C.array;for(let i=0;i<A.length;i++){const o=A[i];o.age+=dt;if(o.age>=o.l||o.dead)continue;A[j]=o;if(o.vx!==undefined){const d=o.dr?Math.exp(-o.dr*dt):1;o.vx*=d;o.vz*=d;o.vy=(o.vy||0)*d-(o.gr||0)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(o.y<.06&&o.vy<0&&!o.thru){o.y=.06;o.vy*=-.3;o.vx*=.5;o.vz*=.5;if(o.onland){o.onland(o);o.onland=null}}}
   if(o.vr)o.r+=o.vr*dt;const k=o.age/o.l,g=1+(o.gw||0)*(o.ease?1-(1-k)**3:k),f=(o.fi&&k<o.fi?k/o.fi:1)*(o.hold?Math.min(1,(1-k)/(1-o.hold)):1-k*k);let w=o.w*g,h=o.h*g;
   if(o.st){const sx=o.vx*RX+o.vz*RZ,sy=o.vy*Math.cos(PITCH)+(o.vx*RZ-o.vz*RX)*Math.sin(PITCH)*1;o.r=Math.atan2(sy,sx);w=o.w*(1+Math.hypot(sx,sy)*o.st)}
   P[j*3]=o.x;P[j*3+1]=o.y;P[j*3+2]=o.z;S[j*4]=w;S[j*4+1]=h;S[j*4+2]=o.r;S[j*4+3]=o.t||0;C[j*4]=o.c[0];C[j*4+1]=o.c[1];C[j*4+2]=o.c[2];C[j*4+3]=o.a*f;j++}
  A.length=j;if(this.k>=j)this.k=0;this.g.instanceCount=j;for(const [b,s] of [[this.P,3],[this.S,4],[this.C,4]]){b.clearUpdateRanges();b.addUpdateRange(0,Math.max(1,j)*s);b.needsUpdate=true}}}
export let glow,dust,mark,floor;
export function initFx(scene){mark=new Pool(scene,260,false,true,1);floor=new Pool(scene,160,true,true,2);dust=new Pool(scene,420,false,false,6);glow=new Pool(scene,1100,true,false,7)}
export const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const R=Math.random,rr=(a,b)=>a+R()*(b-a);
export const lights=[];export const flash=(x,y,z,c,r,l=.35,p=2)=>lights.push({x,y,z,c:c.map(v=>v*p),r,l,age:0});
export function burst(x,y,z,c,n=16,v=9,s=.5,t=1){for(let i=0;i<n;i++){const a=R()*6.283,u=rr(.25,1)*v;glow.add({x,y,z,vx:Math.cos(a)*u,vz:Math.sin(a)*u,vy:rr(0,1)*v*.8,gr:16,dr:1.6,w:s*rr(.6,1.4),h:s*rr(.5,1),st:t===1?.12:0,t,c,l:rr(.25,.65),thru:1})}}
export function blood(x,y,z,c,n=8,dx=0,dz=0){for(let i=0;i<n;i++){const a=R()*6.283,u=rr(1,5.5);dust.add({x,y,z,vx:Math.cos(a)*u+dx*rr(2,7),vz:Math.sin(a)*u+dz*rr(2,7),vy:rr(1,6.5),gr:20,w:rr(.12,.36),h:rr(.12,.24),st:.05,c,a:.95,t:FX.GLOW,l:rr(.4,.8),hold:.8,onland:i%3?null:o=>splat(o.x,o.z,c,rr(.5,1.3))})}}
export const splat=(x,z,c,s)=>mark.add({x,y:.03+R()*.02,z,w:s,r:R()*6.3,t:FX.SPLAT,c:c.map(v=>v*.8),a:.85,l:26,hold:.85});
export function ring(x,z,c,s,l=.5,t=FX.RING){floor.add({x,y:.09,z,w:s*.25,gw:3,ease:1,t,c,l})}
export function boom(x,z,c,s){flash(x,2,z,c,s*2.6,.45,2.4);ring(x,z,c,s*2);floor.add({x,y:.08,z,w:s*2.1,c,l:.4,t:0,a:.9});glow.add({x,y:1.3,z,w:s*1.4,gw:.8,c,l:.26,a:.75});glow.add({x,y:1.5,z,w:s*1.7,c:[1,1,1],a:.8,l:.12,t:FX.FLARE,r:R()*3});burst(x,.8,z,c,20,s*3.4,.55);for(let i=0;i<7;i++){const a=R()*6.3;dust.add({x:x+Math.cos(a)*s*.4,y:.5,z:z+Math.sin(a)*s*.4,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rr(.5,2.4),dr:2,w:s*.7,gw:1,c:[.45,.4,.42],a:.55,t:FX.SMOKE,l:rr(.5,1),vr:rr(-1,1)})}embers(x,z,c,s,Math.min(16,4+s*3|0));if(s>1.8){glow.add({x,y:.2,z,w:s*1.1,h:s*2.6,gw:.35,c,l:.32,a:.6,t:FX.FLAME});ring(x,z,[1,1,1],s*1.25,.24)}floor.add({x,y:.06,z,w:s*1.5,r:R()*6,c,l:1.5,a:.55,hold:.25,t:FX.CRACK});mark.add({x,y:.045,z,w:s*1.5,r:R()*6,c:[.03,.02,.03],a:.75,t:FX.CRACK,l:9,hold:.7});mark.add({x,y:.04,z,w:s*1.7,c:[.04,.03,.04],a:.6,t:FX.SHADOW,l:9,hold:.6})}
export function impact(x,y,z,dx,dz,c,big){const n=big?9:5;for(let i=0;i<n;i++){const a=Math.atan2(dz,dx)+rr(-.75,.75),v=rr(9,big?24:17);glow.add({x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:rr(-1,7),gr:20,dr:3,w:rr(.7,1.3),h:rr(.25,.5),st:.09,t:FX.SPARK,c:i%2?c:[1,.95,.8],l:rr(.14,.3),thru:1})}
 floor.add({x,y:y*.8,z,w:big?1.6:1,gw:2.6,ease:1,t:FX.RING,c,l:.2,a:.8})}
export function embers(x,z,c,s,n=10){for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*s*.8;glow.add({x:x+Math.cos(a)*d,y:rr(.1,.6),z:z+Math.sin(a)*d,vx:rr(-.5,.5),vz:rr(-.5,.5),vy:rr(1.6,4.2),dr:.7,w:rr(.12,.3),c:i%3?c:[1,.9,.7],l:rr(.7,1.6),thru:1})}}
export function bolt(x0,y0,z0,x1,y1,z1,c){const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0,z1-z0)/2.4)),cp=Math.cos(PITCH),sp=Math.sin(PITCH);let px=x0,py=y0,pz=z0;for(let i=1;i<=n;i++){const k=i/n,j=i<n?1:0,qx=x0+(x1-x0)*k+rr(-.6,.6)*j,qy=y0+(y1-y0)*k+rr(-.5,.5)*j,qz=z0+(z1-z0)*k+rr(-.6,.6)*j,sx=(qx-px)*RX+(qz-pz)*RZ,sy=(qy-py)*cp+((qx-px)*RZ-(qz-pz)*RX)*sp,L=Math.hypot(sx,sy)*1.25;for(const [w,cc] of [[1.5,c],[.75,[1,1,1]]])glow.add({x:(px+qx)/2,y:(py+qy)/2,z:(pz+qz)/2,w:Math.max(L,.6),h:w,r:Math.atan2(sy,sx),t:FX.BOLT,c:cc,l:.2});px=qx;py=qy;pz=qz}flash(x1,1.5,z1,c,9,.22,2.2)}
export function tickFx(dt){for(const p of [mark,floor,dust,glow])p.tick(dt);for(let i=lights.length;i--;){lights[i].age+=dt;if(lights[i].age>lights[i].l)lights.splice(i,1)}}
const CG=new T.PlaneGeometry(1,1,1,6);CG.translate(0,.5,0);
const NO=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1);NO.needsUpdate=true;
const FR=`float h(vec2 p){return fract(sin(dot(floor(p*46.),vec2(12.9,78.2)))*437.5);}`;
// A drawn figure standing on the map. The normal map gives it volume, so light slides over the body as it moves,
// and the same drawing is laid on the ground as a cast shadow.
export class Card{constructor(scene,tx,meta,h,nm){this.meta=meta;this.h=h;this.u={map:{value:tx},nm:{value:nm||NO},vol:{value:nm?1:0},f:{value:new T.Vector4(0,0,1,1)},lt:{value:new T.Vector3(1,1,1)},am:{value:new T.Vector3(1,1,1)},ld:{value:new T.Vector3(-.4,.6,.7)},tint:{value:new T.Vector4(1,1,1,0)},fl:{value:0},al:{value:1},ds:{value:0},rim:{value:new T.Vector3()},sw:{value:0},sd:{value:new T.Vector4(.5,-.5,.6,1)}};
  this.m=new T.Mesh(CG,new T.ShaderMaterial({uniforms:this.u,transparent:true,side:T.DoubleSide,vertexShader:`varying vec2 vU,vQ;uniform vec4 f;uniform float sw;void main(){vQ=uv;vU=f.xy+uv*f.zw;vec3 p=position;p.x+=sw*uv.y*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`precision highp float;uniform sampler2D map,nm;uniform vec3 lt,am,ld,rim;uniform vec4 tint,f;uniform float fl,al,ds,vol;varying vec2 vU,vQ;${FR}
  void main(){vec4 c=texture2D(map,vU);if(c.a<.35)discard;float d=ds>0.?h(vQ)-ds*1.1:1.;if(d<0.)discard;float g=dot(c.rgb,vec3(.33));vec3 b=mix(c.rgb,g*tint.rgb*1.7,tint.a),o;
  if(vol>.5){vec3 n=texture2D(nm,vU).xyz*2.-1.;n.x*=sign(f.z);n=normalize(n);float k=max(0.,dot(n,ld)),s=pow(max(0.,dot(n,normalize(ld+vec3(0.,0.,1.)))),18.),r=pow(1.-max(0.,n.z),2.2);
   o=b*(am*(.72+.28*n.y+.18*n.z)+lt*(.3+1.05*k))+lt*s*.28*smoothstep(.25,.8,g)+b*r*vec3(.30,.26,.62)*max(0.,.35-n.x*ld.x)*1.5;o*=.78+.3*smoothstep(0.,.45,vQ.y);}
  else o=b*(am+lt);
  o+=rim*smoothstep(.95,.4,c.a)*1.4+rim*.16*g;o=mix(o,vec3(1.,.93,.85),fl);if(d<.09&&ds>0.)o=vec3(1.6,.55,.12);gl_FragColor=vec4(o,smoothstep(.35,.7,c.a)*al);}`}));
  this.m.rotation.order='YXZ';this.m.rotation.y=YAW;this.m.renderOrder=5;this.m.frustumCulled=true;scene.add(this.m);
  this.s=new T.Mesh(CG,new T.ShaderMaterial({uniforms:{...this.u,b:{value:new T.Vector4()},z:{value:new T.Vector2(1,1)}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec2 vU,vQ;uniform vec4 f,b,sd;uniform vec2 z;void main(){vQ=uv;vU=f.xy+uv*f.zw;vec2 r=vec2(${RX.toFixed(4)},${RZ.toFixed(4)});vec2 p=b.xy+r*position.x*z.x+sd.xy*(position.y-b.w)*z.y;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,.07,p.y,1.);}`,
  fragmentShader:`precision highp float;uniform sampler2D map;uniform vec4 sd;uniform float ds;varying vec2 vU,vQ;${FR}void main(){float a=texture2D(map,vU).a;if(a<.3||h(vQ)<ds*1.1)discard;gl_FragColor=vec4(0.,0.,.015,sd.w*(1.-vQ.y*.75));}`}));
  this.s.frustumCulled=false;this.s.renderOrder=2;scene.add(this.s);this.frame(0,1)}
 // seen through whatever stands in front, so a crowd never hides the hero
 through(){const m=this.m.material,g=new T.Mesh(CG,new T.ShaderMaterial({uniforms:this.u,transparent:true,side:T.DoubleSide,depthWrite:false,depthFunc:T.GreaterDepth,vertexShader:m.vertexShader,fragmentShader:`precision highp float;uniform sampler2D map;varying vec2 vU,vQ;void main(){vec4 c=texture2D(map,vU);if(c.a<.35)discard;gl_FragColor=vec4(c.rgb*1.25+vec3(.06,.07,.1),.72);}`}));g.renderOrder=6;g.frustumCulled=false;this.m.add(g);return this}
 frame(i,dir){const {r,c}=this.meta,cx=i%c,cy=i/c|0,e=.0015;this.u.f.value.set(dir>0?cx/c+e:(cx+1)/c-e,1-(cy+1)/r+e,(dir>0?1:-1)*(1/c-2*e),1/r-2*e)}
 place(x,y,z,sx=1,sy=1,rot=0){const m=this.meta,k=this.h*m.h/(m.idle||m.h),ft=(m.foot||0)/m.h,H=k*sy*VS,w=k*m.w/m.h*sx;this.m.position.set(x,y-ft*H,z);this.m.scale.set(w,H,1);this.m.rotation.z=rot;const q=this.s.material.uniforms;q.b.value.set(x,z,y,ft);q.z.value.set(w,k*sy*.8);this.s.visible=this.shadow!==false&&y<3}
 set(tx,meta,nm){this.u.map.value=tx;this.meta=meta;if(nm!==undefined){this.u.nm.value=nm||NO;this.u.vol.value=nm?1:0}}
 kill(){this.m.removeFromParent();this.m.material.dispose();this.s.removeFromParent();this.s.material.dispose()}}
// Which drawn side do we see for a ground direction? Returns [row, mirror]. rows=5: front, 3/4 front, side, 3/4 back, back. rows=3: 3/4 front, side, 3/4 back
export function facing(fx,fz,rows,prev){const sx=fx*RX+fz*RZ,sy=fx*UX+fz*UZ;let d=Math.abs(sx)<.08?(prev?prev[1]:1):sx>0?1:-1;const a=Math.atan2(sy,Math.abs(sx))*57.3,L=rows===5?[-67,-24,22,66]:rows===3?[-16,24]:[];let r=0;while(r<L.length&&a>L[r])r++;
 if(prev&&r!==prev[0]&&Math.abs(r-prev[0])===1){const e=L[Math.min(r,prev[0])];if(Math.abs(a-e)<5)r=prev[0]}return[r,d]}
