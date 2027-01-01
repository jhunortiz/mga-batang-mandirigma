// The darkness of the great enemies, and the ground they are fought on. Rings of black smoke that run outward, roads of night, black
// fangs that break out of the ground, and a night that covers all but one road. Every one shows itself first and has a way out.
// Each phone judges only its own hero (o.v = the hurt), so in co-op the host sends the description once and nothing more.
import * as T from 'three';
import * as W from './world.js';
import * as F from './fx.js';
import {Many,noise as NO} from './vfx.js';
const R=Math.random,rr=(a,b)=>a+R()*(b-a),hyp=Math.hypot,cos=Math.cos,sin=Math.sin,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
export const VIOLET=[.42,.24,.95],EMBER=[1,.26,.06],TIDE=[.1,.62,.72],BLOOD=[.95,.08,.16];
let L=[],rings,lanes,fangs,floor;
const DARK=`vec4 smoke(vec3 c,float d,vec2 p,float t,float sd){vec2 q=p+(vec2(texture2D(no,p*.11+vec2(sd,-t*.15)).r,texture2D(no,p*.11+vec2(-t*.13,sd+.4)).r)-.5)*2.6;
 float n=texture2D(no,q*.10+vec2(sd,-t*.10)).r,f=texture2D(no,q*vec2(.21,.34)+vec2(t*.13,-t*.18)).r,g=texture2D(no,q*vec2(.62,.95)-vec2(0.,t*.35)).r;float h=n*.45+f*.35+g*.2;
 float a=smoothstep(.36,.56,d*.92+(h-.5)*1.05*(1.25-d*.55));float li=smoothstep(.56,.86,f*.55+g*.5+n*.08);vec3 k=vec3(.008,.006,.018)+c*(.035+.42*li*li)*(.35+.65*n)+c*.30*(1.-smoothstep(.0,.42,abs(a-.5)))*g;return vec4(k,1.)*a*.97;}`;
export function init(scene){const plane=(a,b)=>new T.PlaneGeometry(1,1,a,b);
 // rings and the night. iP middle, time; iA inner and outer radius, height, angle of the way out; iB how strong, seed, half width of the way out, kind 0 ring 1 night; iC colour, how far the flood has come
 rings=new Many(scene,8,plane(56,5),`varying vec3 vW;void main(){float a=uv.x*6.28318,r=mix(iA.x,iA.y,uv.y);vec2 d=vec2(cos(a),sin(a))*r;float h=sin(uv.y*3.1416)*iA.z*(.75+.25*sin(a*7.+iP.w*3.)*sin(a*11.-iP.w*2.));
  if(iB.w>.5){float s=abs(-d.x*sin(iA.w)+d.y*cos(iA.w));h=iA.z*iC.w*smoothstep(iB.z,iB.z+2.,s)*(.6+.4*sin(d.x*.9+iP.w*2.)*sin(d.y*.8-iP.w*1.6));}
  vec3 p=vec3(iP.x+d.x,iP.y+max(h,0.),iP.z+d.y);vW=vec3(d,iP.w);vA=iA.w;vU=uv;vB=iB;vC=iC;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  DARK+`varying vec3 vW;void main(){vec2 p=vW.xy;vec4 o;if(vB.w<.5){float e=smoothstep(0.,.34,vU.y)*smoothstep(1.,.62,vU.y),g=atan(p.y,p.x)-vA;g=abs(atan(sin(g),cos(g)));o=smoke(vC.rgb,e*vB.x*smoothstep(vB.z-.12,vB.z+.12,g),p,vW.z,vB.y);}
  else{float s=abs(-p.x*sin(vA)+p.y*cos(vA)),r=1.-smoothstep(.72,1.,vU.y),q=smoothstep(vB.z-.15,vB.z+.75,s);o=vec4(vec3(.006,.006,.02),1.)*.62*q*r*vB.x;vec4 m=q*r*vC.a>.02?smoke(vC.rgb,q*r*vC.a*vB.x,p,vW.z,vB.y):vec4(0.);o=m+o*(1.-m.a);
   float n=texture2D(no,p*.2+vW.z*.1).r,li=smoothstep(.13,.0,abs(s-vB.z)-.02)*r*vB.x*(.45+.75*n);o+=vec4((vC.rgb*.4+.55)*li,li*.5);}
  if(o.a<.012)discard;gl_FragColor=o;}`,3.4,NO());
 // roads. iP start, time; iA length, half width, height, direction; iB how strong, seed, how far it has run
 lanes=new Many(scene,16,plane(22,4),`varying vec3 vW;void main(){float x=uv.x*iA.x,z=(uv.y*2.-1.)*iA.y;float h=sin(uv.y*3.1416)*iA.z*(.7+.3*sin(x*1.7-iP.w*9.));float c=cos(iA.w),s=sin(iA.w);vec3 p=vec3(iP.x+x*c-z*s,iP.y+h,iP.z+x*s+z*c);vW=vec3(x,z,iP.w);vU=uv;vB=iB;vC=iC;vA=iA.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  DARK+`varying vec3 vW;void main(){float e=smoothstep(0.,.3,vU.y)*smoothstep(1.,.7,vU.y)*smoothstep(0.,.05,vU.x)*smoothstep(1.,.93,vU.x)*smoothstep(vB.z,vB.z-.08,vU.x);vec4 o=smoke(vC.rgb,e*vB.x,vW.xy-vec2(vW.z*5.,0.),vW.z,vB.y);if(o.a<.012)discard;gl_FragColor=o;}`,3.5,NO());
 // fangs: a bent cone, point up. iP foot, turn; iA length, height over its place, light, lean
 const N=9,S=9,P=[],U=[],I=[];for(let j=0;j<=N;j++)for(let i=0;i<=S;i++){const v=j/N,a=i/S*6.2832,r=(1-Math.pow(v,1.7))*.18*(1+.10*sin(a*3))+.002;P.push(cos(a)*r+v*v*.42,v,sin(a)*r*.8);U.push(i/S,v);if(j<N&&i<S){const k=j*(S+1)+i;I.push(k,k+S+1,k+1,k+1,k+S+1,k+S+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const nm=g.attributes.normal;
 fangs=new Many(scene,64,g,`attribute vec3 normal2;varying vec3 vN;void main(){vec3 q=position*iA.x;float c=cos(iA.w),s=sin(iA.w);q=vec3(q.x*c+q.y*s,q.y*c-q.x*s,q.z);c=cos(iP.w);s=sin(iP.w);vec3 n=vec3(normal2.x*c-normal2.z*s,normal2.y,normal2.x*s+normal2.z*c);vN=(viewMatrix*vec4(n,0.)).xyz;vU=uv;vB=iB;vC=iC;vA=iA.z;vec3 p=iP.xyz+vec3(q.x*c-q.z*s,q.y+iA.y,q.x*s+q.z*c);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `varying vec3 vN;void main(){vec3 n=normalize(vN);if(n.z<0.)n=-n;float f=1.-abs(n.z),w=texture2D(no,vec2(vU.x*1.5,vU.y*.7)+vB.y).g,m=texture2D(no,vec2(vU.x*3.,vU.y*2.2)+vB.y).r;
  vec3 c=mix(vec3(.028,.024,.040),vec3(.30,.27,.28),smoothstep(.4,1.,vU.y+(m-.5)*.3))+vec3(.34,.33,.40)*pow(max(0.,dot(n,normalize(vec3(-.6,.5,.55)))),5.)*(.35+m)+vC.rgb*(.55*pow(f,4.)+.25*smoothstep(.6,1.,w)*vA+vA*.75*smoothstep(.28,.0,vU.y));gl_FragColor=vec4(c,1.);}`,0,NO(),{blending:T.NoBlending,depthWrite:true,transparent:false});fangs.g.setAttribute('normal2',nm);fangs.m.layers.set(0);
 court(scene)}
// ---------- the stone court under a great enemy ----------
let candles;function court(scene){const g=new T.CircleGeometry(1,8);const P=[],I=[],A=44,B=9;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=i/A*6.28318;P.push(cos(a)*j/B,0,sin(a)*j/B);if(j<B&&i<A){const k=j*(A+1)+i;I.push(k,k+1,k+A+1,k+1,k+A+2,k+A+1)}}g.dispose();
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);const fw=W.GW*W.CS,fh=W.GH*W.CS;
 floor=new T.Mesh(q,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...W.U,no:{value:NO()},rr:{value:10},gl:{value:0},gc:{value:new T.Vector3(...VIOLET)}},vertexShader:`varying vec2 vR,vG;varying vec3 vL,vP;uniform float rr;${W.LIT}void main(){vR=position.xz*rr;vP=(modelMatrix*vec4(position*vec3(rr,1.,rr),1.)).xyz;vG=(vP.xz-vec2(${W.GX}.,${W.GZ}.))/vec2(${fw}.,${fh}.);vL=lit(vP,vec3(0.,1.,0.),.5);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
  fragmentShader:`precision highp float;uniform sampler2D no,tG;uniform float rr,gl;uniform vec3 gc;varying vec2 vR,vG;varying vec3 vL,vP;${W.LIT}${W.TONE}float hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  void main(){float r=length(vR),n=texture2D(no,vR*.045).r,m=texture2D(no,vR*.16+.3).r,cr=texture2D(no,vR*.075+.6).g;float al=smoothstep(rr,rr-1.6,r+(n-.5)*3.2)*step(.5,texture2D(tG,vG).b);if(al<.02)discard;
  // rows of flagstones around a round middle stone, each stone with its own shade, worn edges and cracks
  float w=1.55,q=r+(m-.5)*.10,b=q<2.1?0.:floor((q-2.1)/w)+1.,y=b<.5?1.:fract((q-2.1)/w),N=floor(b*5.+4.),a=atan(vR.y,vR.x)/6.28318+.5+hs(vec2(b,3.))+(n-.5)*.02/(b+1.),x=fract(a*N),id=floor(a*N),h=hs(vec2(b,id));
  float ax=min(x,1.-x)*6.28318*max(q,.1)/N,ay=b<.5?2.1-q:min(y,1.-y)*w,e=b<.5?ay:min(ax,ay),jo=smoothstep(.03,.10+m*.05,e),lit1=smoothstep(.22,.08,e)*jo;
  vec3 c=mix(vec3(.30,.34,.39),vec3(.45,.45,.45),h)*(.62+.62*m)*(.8+.4*n);c*=mix(.20,1.,jo);c+=lit1*.07;c*=1.-.62*smoothstep(.74,.86,cr)*step(.3,h);
  // carved rings between the rows; they glow while the enemy is awake
  float k=smoothstep(.07,.03,abs(q-2.1))+smoothstep(.07,.03,abs(q-2.1-w*3.))+smoothstep(.06,.02,abs(abs(q-1.35)-.06))*step(.25,fract(a*12.));c*=1.-.55*min(k,1.);
  vec3 o=tone(c*vL*1.5)+gc*k*gl*(.35+.65*m)*.8;gl_FragColor=vec4(fogged(o,vP),al*.96);}`}));floor.frustumCulled=false;floor.renderOrder=.5;floor.visible=false;floor.position.y=.028;scene.add(floor);
 candles=new Many(scene,40,new T.PlaneGeometry(1,1),`uniform vec4 uQ;void main(){float w=iA.x,h=iA.y;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 p=iP.xyz+r*position.x*w+vec3(0.,uv.y*h*uQ.x,0.);vU=uv;vB=iB;vC=iC;vA=iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `void main(){vec2 p=vec2((vU.x-.5)*2.,vU.y);float k=vB.y*6.28,t=vA;vec4 o=vec4(0.);
  for(int i=0;i<3;i++){float f=float(i),x=(f-1.)*.38+.06*sin(k+f*2.),h=.30+.26*fract(k*1.7+f*.41),d=abs(p.x-x),b=step(d,.13)*step(p.y,h);if(b>.5){vec3 w=vec3(.86,.72,.52)*(.35+.75*p.y/h)*(1.-.5*d/.13);o=vec4(w,1.);}
   vec2 q=vec2((p.x-x-.03*sin(t*9.+k+f*2.)*(p.y-h)*4.)/.10,(p.y-h-.10)/.13);float fl=1.-length(vec2(q.x,q.y<0.?q.y*1.6:q.y));fl=smoothstep(0.,.55,fl);o=mix(o,vec4(1.35,.95,.42,1.),fl);float g=exp(-length(vec2((p.x-x)*1.5,(p.y-h-.1)*2.3))*4.6);o.rgb+=vec3(.5,.24,.07)*g*(.9+.1*sin(t*13.+k));}
  o*=smoothstep(1.,.8,abs(p.x))*smoothstep(1.,.86,p.y);if(dot(o.rgb,vec3(1.))<.02)discard;gl_FragColor=vec4(o.rgb,o.a*.98);}`,3.2,NO(),{uniforms:{uQ:W.U.uQ}})}
let at=null,glow=0,wants=0;
// c: {x,z,r} of the nearest court or null; awake: is a great enemy near
export function place(c,awake,dt,col){wants=awake?1:0;glow+=(wants-glow)*Math.min(1,dt*1.6);floor.material.uniforms.gl.value=glow*(.8+.2*sin(W.U.uT.value*2.4));if(col)floor.material.uniforms.gc.value.set(...col);if(!c){floor.visible=false;candles.a.length=0;at=null;return}
 if(at&&at.x===c.x&&at.z===c.z)return;at=c;floor.visible=true;floor.position.set(c.x,.028,c.z);floor.material.uniforms.rr.value=c.r;candles.a.length=0;for(let i=0;i<36;i++){const a=(i+rr(-.3,.3))/36*6.2832,r=c.r*rr(.9,1.02),x=c.x+cos(a)*r,z=c.z+sin(a)*r;if(W.walk(x,z)&&!W.near(x,z).some(o=>hyp(o.x-x,o.z-z)<o.r))candles.add({x,z,w:rr(1.1,1.5),h:rr(.95,1.35),s:R(),l:1e9})}}
export const dim=()=>glow;
// ---------- what happens ----------
// w ring {x,z,g way out,v,R}, l road {x,z,a,L,b,t}, f fang {x,z,r,t}, n night {x,z,a,b,t,R}. All: d hurt, c colour
export function cast(o){o={...o,age:0,s:R(),c:o.c||VIOLET};if(L.length>40)L.shift();L.push(o);if(o.k==='f'){o.yw=R()*6.28;F.mark.add({x:o.x,y:.05,z:o.z,w:o.r*.9,gw:1.5,ease:1,t:F.FX.SHADOW,c:[0,0,.012],a:.95,l:o.t+.2,hold:.95});F.floor.add({x:o.x,y:.08,z:o.z,w:o.r*2,t:F.FX.DISC,c:o.c.map(v=>v*.7+.12),a:.6,l:o.t,hold:.9})}
 if(o.k==='l')F.floor.add({x:o.x+cos(o.a)*o.L/2,y:.08,z:o.z+sin(o.a)*o.L/2,w:o.L,h:.5,r:-o.a,c:o.c,l:o.t,hold:.9,a:.8,t:0})}
export const clear=()=>{L.length=0};
export const list=()=>L;
const LIFE=o=>o.k==='w'?o.R/o.v:o.k==='l'?o.t+.75:o.k==='f'?o.t+2.6:o.t+1.25;
// p: this phone's own hero; hurt(v); fx: sound and shake
export function tick(dt,p,hurt,boom){if(!rings)return;const T0=W.U.uT.value;rings.a.length=lanes.a.length=fangs.a.length=0;let j=0;
 for(const o of L){const a0=o.age;o.age+=dt;const t=o.age,E=LIFE(o);if(t>=E)continue;L[j++]=o;
  if(o.k==='w'){const r=1+o.v*t,w=1.5,k=sm(0,.25,t)*sm(E,E-.35,t);rings.a.push({x:o.x,z:o.z,y:.1,r0:Math.max(0,r-w*1.25),r1:r+w*.95,h:1.9,g:o.g,k,s:o.s,b:o.w||.5,m:0,c:o.c,f:0});
   if(p&&!p.dead&&!o.hit){const d=hyp(p.x-o.x,p.z-o.z);if(Math.abs(d-r)<.75&&d<o.R){let q=Math.atan2(p.z-o.z,p.x-o.x)-o.g;q=Math.abs(Math.atan2(sin(q),cos(q)));if(q>(o.w||.5)){o.hit=1;hurt(o.d)}}}}
  else if(o.k==='l'){const b=t>=o.t,q=(t-o.t)/.75;lanes.a.push({x:o.x,z:o.z,y:.1,L:o.L,b:b?o.b*(1.35+.2*q):.34,h:b?1.9*sm(0,.15,q)*(1-q*.6):.1,a:o.a,k:b?1-sm(.45,1,q):.95*sm(0,.2,t),s:o.s,f:b?Math.min(1.1,q*5+.1):1.1,c:o.c});
   if(b&&a0<o.t){boom(o,.7);if(p&&!p.dead){const X=p.x-o.x,Z=p.z-o.z,u=X*cos(o.a)+Z*sin(o.a),v=Math.abs(Z*cos(o.a)-X*sin(o.a));if(u>-.5&&u<o.L&&v<o.b+.25)hurt(o.d)}for(let i=0;i<7*F.show;i++){const u=rr(1,o.L);F.dust.add({x:o.x+cos(o.a)*u,y:1,z:o.z+sin(o.a)*u,vx:rr(-2,2),vz:rr(-2,2),vy:rr(2,5),dr:1.5,w:1.3,gw:1.2,c:[.03,.02,.06],a:.75,t:F.FX.SMOKE,l:rr(.5,.9),vr:rr(-1,1)})}}}
  else if(o.k==='f'){const H=o.r*3,b=t>=o.t,up=sm(o.t-.05,o.t+.09,t)*(1-sm(E-.5,E,t));if(up>0)for(let i=0;i<4;i++){const a=o.yw+i*2.09,H1=i?H*(.42+.1*((o.s*7+i*.37)%1)):H;fangs.a.push({x:o.x+(i?cos(a)*o.r*.55:0),z:o.z+(i?sin(a)*o.r*.55:0),y:-H1*(1.04-up),L:H1,yw:i?-a:o.yw,li:cl(1.15-(t-o.t)*.9,.12,1),le:i?.35:.06,s:o.s+i*.3,c:o.c})}
   if(b&&a0<o.t){boom(o,1);F.ring(o.x,o.z,o.c,o.r*2.1,.45);F.mark.add({x:o.x,y:.052,z:o.z,w:o.r*2.1,r:R()*6,t:F.FX.CRACK,c:[.01,.01,.02],a:.6,l:3.4,hold:.7});F.flash(o.x,1.5,o.z,o.c,8,.35,1.3);for(let i=0;i<8*F.show;i++){const a=R()*6.28;F.dust.add({x:o.x+cos(a)*.6,y:.5,z:o.z+sin(a)*.6,vx:cos(a)*rr(2,6),vz:sin(a)*rr(2,6),vy:rr(1,4),dr:3,w:1.1,gw:1.4,c:i%2?[.03,.02,.06]:[.32,.3,.34],a:.6,t:F.FX.SMOKE,l:rr(.4,.8),vr:rr(-1,1)})}if(p&&!p.dead&&hyp(p.x-o.x,p.z-o.z)<o.r*.95)hurt(o.d)}}
  else{const b=t>=o.t,q=(t-o.t)/1.25;rings.a.push({x:o.x,z:o.z,y:.09,r0:0,r1:o.R,h:2.2,g:o.a,k:b?1-sm(.55,1,q):sm(0,.5,t),s:o.s,b:o.b,m:1,c:o.c,f:b?sm(0,.22,q):.16*sm(o.t-.6,o.t,t)});
   if(b&&a0<o.t){boom(o,1);if(p&&!p.dead&&hyp(p.x-o.x,p.z-o.z)<o.R-1.5&&Math.abs((p.z-o.z)*cos(o.a)-(p.x-o.x)*sin(o.a))>o.b+.3)hurt(o.d)}}}
 L.length=j;const S=(b,i,x,y,z,w)=>{const a=b.array;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=w};
 rings.draw(([p,a,b,c],i,o)=>{S(p,i,o.x,o.y,o.z,T0%600);S(a,i,o.r0,o.r1,o.h,o.g);S(b,i,o.k,o.s,o.b,o.m);S(c,i,...o.c,o.f)});
 lanes.draw(([p,a,b,c],i,o)=>{S(p,i,o.x,o.y,o.z,T0%600);S(a,i,o.L,o.b,o.h,o.a);S(b,i,o.k,o.s,o.f,0);S(c,i,...o.c,1)});
 fangs.draw(([p,a,b,c],i,o)=>{S(p,i,o.x,o.y,o.z,o.yw);S(a,i,o.L,0,o.li,o.le);S(b,i,0,o.s,0,0);S(c,i,...o.c,1)});
 candles.draw(([p,a,b,c],i,o)=>{S(p,i,o.x,.05,o.z,T0%600);S(a,i,o.w,o.h,0,0);S(b,i,0,o.s,0,0);S(c,i,1,1,1,1)})}
// ---------- which darkness an enemy calls ----------
const HUE={kapre:EMBER,higante:EMBER,sarangay:EMBER,suneater:EMBER,laugher:EMBER,siyokoy:TIDE,bellman:TIDE,manananggal:BLOOD,needle:BLOOD,pugot:BLOOD,tikbalang:VIOLET};
export const hue=k=>HUE[k]||VIOLET;
// returns 0 when it is not the time. api: send (to every phone), after, A, d distance
export function move(e,p,rage,{send,after,A}){const h=e.hp/e.max,c=hue(e.k),n=e.sn=(e.sn||0)+1,ok=()=>!e.dead&&!e.gone,set=(w,h,f)=>{e.wt=w;e.ht=h;e.fire=f;return 1};
 const night=()=>{const N=h<.25?3:2;for(let i=0;i<N;i++)after(i*2.75,()=>{if(!ok())return;let a=0,x=p.x,z=p.z;for(let q=0;q<14;q++){a=rr(0,3.14);const s=(R()<.5?-1:1)*rr(2.6,4.4);x=p.x-sin(a)*s;z=p.z+cos(a)*s;if(W.walk(x,z)&&W.clear(p.x,p.z,x,z))break}send({k:'n',x,z,a,b:1.9,t:1.75,R:19,d:e.dmg*.85,c});A.play('whisper',1,.6)})};
 if(h<.55&&!e.nt1||h<.25&&!e.nt2){if(h<.25)e.nt2=1;e.nt1=1;return set(.9,h<.25?7.6:5,()=>{A.syn('roar');night()})}
 if(n%3!==2)return 0;const w=((n+1)/3|0)%3;
 if(w===1)return set(.7,rage?1.5:.8,()=>{A.play('gatk',.9,.55);for(let i=0;i<(rage?3:2);i++)after(i*.95,()=>{if(ok())send({k:'w',x:e.x,z:e.z,g:Math.atan2(p.z-e.z,p.x-e.x)+(i?rr(-1.5,1.5):rr(.5,1)*(R()<.5?-1:1)),w:.42,v:7.2,R:17,d:e.dmg*.6,c})})});
 if(w===2)return set(.6,1.1,()=>{A.play('swingbig',1,.55);for(let i=0;i<(rage?4:3);i++)after(i*.42,()=>{if(!ok())return;const a=Math.atan2(p.z-e.z,p.x-e.x),l=rage?[-.38,0,.38]:[0];for(const q of l)send({k:'l',x:e.x+cos(a+q),z:e.z+sin(a+q),a:a+q,L:20,b:1.15,t:.72,d:e.dmg*.75,c})})});
 return set(.8,.9,()=>{A.syn('meteor');for(let i=0;i<(rage?12:8);i++)after(i*.17,()=>{if(!ok())return;const big=i%4===3,q=R()*6.28,s=i%4?rr(2,8):0;send({k:'f',x:p.x+cos(q)*s,z:p.z+sin(q)*s,r:big?2.7:1.75,t:big?1.15:.95,d:e.dmg*(big?.95:.7),c})})})}
