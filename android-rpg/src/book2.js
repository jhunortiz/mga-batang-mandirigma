// Book Two: the hero looks for the six fallen moons. The state is G.S.b2 = {m mission, s step, k count, f parts found, i story told}.
// Only the player of this world (or the host of a room) moves this story on; friends help with the fighting.
import * as T from 'three';
import * as W from './world.js';
import * as F from './fx.js';
import * as A from './audio.js';
import {REG,ROOMS} from './data.js';
import {BOOK2,MOONS} from './book2data.js';
export {BOOK2,MOONS};
let G,X,scene;const R=Math.random,rr=(a,b)=>a+R()*(b-a),hyp=Math.hypot;
export function init2(g,api){G=g;X=api}
export const on2=()=>!!(G.S&&G.S.b2&&!(G.co&&G.co.guest)),st2=()=>G.S.b2,left2=()=>on2()&&st2().m<BOOK2.length;
export function begin2(){if(!G.S.b2){G.S.b2={m:0,s:0,k:0,f:[],i:0};X.save()}drop2()}
const Q=()=>BOOK2[st2().m],steps=q=>[...q.st,{k:'king',t:'Defeat '+q.nm}],step=()=>steps(Q())[st2().s];
const kingRoom=q=>ROOMS.find(o=>o[6]===q.king),shrine=r=>W.shrines.find(s=>s.r===r);
// free ground close to a wanted place
const free=(x,z)=>{for(let q=0;q<9;q+=.8)for(let i=0;i<12;i++){const a=i*.524+q,u=x+Math.cos(a)*q,v=z+Math.sin(a)*q;if(W.walk(u,v)&&!W.near(u,v).some(o=>hyp(o.x-u,o.z-v)<o.r+1.2))return[u,v]}return[x,z]};
const memo=new Map(),spot=a=>{const k=a[0]+','+a[1];let v=memo.get(k);if(!v)memo.set(k,v=free(a[0]+2,a[1]+1));return v};
const many=s=>s.k==='hunt'?s.names.length:s.n||1;
const base=()=>{const q=Q(),s=step();if(s.k==='carry')return spot(s.from||q.st[0].at);const l=q.st.find(o=>o.at&&!Array.isArray(o.at[0]));return spot(s.at&&!Array.isArray(s.at[0])?s.at:l?l.at:s.at?s.at[0]:[0,0])};
// ---- what the screens ask
export const lines2=m=>steps(BOOK2[m]).map((s,i)=>{const b=st2(),d=b.m>m||b.m===m&&b.s>i,n=many(s);return[s.t,d?n:b.m===m&&b.s===i?s.k==='hunt'?b.f.filter(Boolean).length:Math.min(b.k,n):0,n]});
export function goal2(){if(!left2())return null;const q=Q(),s=step(),b=st2(),p=G.p;if(G.region!==q.r){const o=shrine(q.r);return[o.x,o.z]}
 if(s.k==='king'){const o=kingRoom(q);return[o[0],o[1]]}if(s.k==='hunt'){const e=G.foes.find(e=>e.b2!==undefined&&!e.dead);if(e)return[e.x,e.z];return s.at.filter((_,i)=>!b.f[i]).map(spot).sort((a,c)=>hyp(a[0]-p.x,a[1]-p.z)-hyp(c[0]-p.x,c[1]-p.z))[0]}
 if(s.k==='chase')return spot(s.at[Math.min(b.k,s.at.length-1)]);if(s.k==='lamps')return s.at.filter((_,i)=>!b.f[i]).map(spot).sort((a,c)=>hyp(a[0]-p.x,a[1]-p.z)-hyp(c[0]-p.x,c[1]-p.z))[0];
 if(s.k==='carry'&&held){const o=shrine(q.r);return[o.x,o.z]}return base()}
// ---- a moon: a small round world that shines
const ball=()=>{const g=new T.SphereGeometry(1,28,18),m=new T.ShaderMaterial({uniforms:{c:{value:new T.Vector3(1,1,1)},k:{value:1},t:W.U.uT},vertexShader:'varying vec3 n,q;void main(){q=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`precision highp float;varying vec3 n,q;uniform vec3 c;uniform float k,t;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5);}
 float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){vec3 N=normalize(n);float cr=0.;for(int i=0;i<5;i++){vec3 d=normalize(vec3(h(vec3(i)),h(vec3(i)+3.),h(vec3(i)+7.))*2.-1.);float a=distance(q,d),r=.22+.2*h(vec3(i)+9.);cr+=smoothstep(r,r*.75,a)*.22-smoothstep(r*1.25,r,a)*smoothstep(r*.8,r,a)*.3;}
 float s=.82+.3*ns(q*3.2)-cr,l=.45+.65*max(0.,dot(N,normalize(vec3(-.45,.6,.65)))),f=1.-N.z;vec3 o=mix(vec3(.16,.17,.24),c,k)*s*l*(.7+.6*k)+c*k*pow(f,2.2)*.8;gl_FragColor=vec4(min(o,vec3(1.15)),1.);}`}),o=new T.Mesh(g,m);o.frustumCulled=true;o.renderOrder=5;o.layers.enable(1);return o};
const balls=[];function moon(j,i,x,y,z,s,k){let o=balls[j];if(!o)o=balls[j]={m:ball(),l:{x:0,z:0,y:2.4,c:[0,0,0],r:15,q:2}};if(!o.on){o.on=1;X.scene().add(o.m);W.torches.push(o.l)}const c=MOONS[i][2];o.m.position.set(x,y,z);o.m.scale.setScalar(s);o.m.rotation.y=G.time*.35;o.m.material.uniforms.c.value.set(...c);o.m.material.uniforms.k.value=k;o.l.x=x;o.l.z=z;o.l.y=y;o.l.c=c.map(v=>v*k);o.seen=1;
 if(k>.4&&R()<.25)F.glow.add({x:x+rr(-.9,.9),y:y+rr(-.7,.7),z:z+rr(-.9,.9),vx:rr(-.3,.3),vy:rr(.3,1.3),vz:rr(-.3,.3),w:rr(.12,.26),c,l:1.1,thru:1});if((o.h=(o.h||0)-1)<0){o.h=5;F.glow.add({x,y,z,w:s*4.6,c,a:.17*k,l:.2,thru:1})}}
function hide(all){for(const o of balls)if(o&&o.on&&(all||!o.seen)){o.on=0;o.m.removeFromParent();const i=W.torches.indexOf(o.l);if(i>=0)W.torches.splice(i,1)}else if(o)o.seen=0}
// ---- the steps
let held=0,wave=0,amb=0,far0=1,fly=null,calm=0,px=0,pz=0,beam=0;
export function drop2(){held=0;wave=0;amb=0;fly=null;calm=0;beam=0}
export function clear2(){drop2();hide(1)}
export const holding=()=>held;
const lv=()=>Math.max(20+st2().m,G.S.lv);
function ring(n,x,z,o={}){const q=Q(),l=[...new Set(REG[q.r].m)];if(!X.ready(l))return 0;let c=0;const a0=R()*6.3;for(let i=0;i<n;i++){const a=a0+i/n*6.283;let d=10.5;while(d>4&&(!W.walk(x+Math.cos(a)*d,z+Math.sin(a)*d)||!W.clear(x,z,x+Math.cos(a)*d,z+Math.sin(a)*d)))d-=.8;const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d;if(!W.walk(u,v))continue;F.boom(u,v,[.35,.15,.6],1.5);const e=X.callIn({k:l[R()*l.length|0],x:u,z:v,lv:lv()-3,agro:1,min:1,o:o.elite&&!i?{elite:1,big:1}:{}});if(e){e.w2=1;shade(e,.45);c++}}if(c)A.play('laugh',.45,.6);return c}
export function shade(e,k,c=[.42,.2,.8]){e.shd=k;e.c.u.rim.value.set(...c)}
const waved=()=>G.foes.filter(e=>e.w2&&!e.dead).length;
function next(){const b=st2(),q=Q();b.s++;b.k=0;b.f=[];drop2();A.play('power',.7);const s=step();X.save();G.ui.quest();if(s)X.after(1.1,()=>G.p&&!G.p.dead&&X.say(s.t,'leg'))}
function count(n){const b=st2(),s=step();b.k=n;if(n>=many(s))next();else{X.save();G.ui.quest()}}
export function kill2(e){if(!left2())return;const q=Q(),b=st2(),s=step();if(e.b2!==undefined&&s.k==='hunt'&&!b.f[e.b2]){b.f[e.b2]=1;const c=MOONS[b.m][2];F.ring(e.x,e.z,c,8,.8);F.burst(e.x,2,e.z,c,26,8);A.syn('heal');X.text(e.x,e.h+1,e.z,s.k==='hunt'&&q.r===6?'The crown breaks':'A piece of the moon','#ffe2a0',1);if(b.f.filter(Boolean).length>=s.names.length)next();else{X.save();G.ui.quest()}}
 if(e.king2&&s.k==='king'){const m=b.m;b.m++;b.s=0;b.k=0;b.f=[];b.i=0;X.save();const c=MOONS[Math.min(m,5)][2];for(let i=0;i<3;i++)X.after(.5+i*.5,()=>F.ring(e.x,e.z,c,14,.9));X.after(2.6,()=>X.won(m));G.ui.quest()}}
export function tick2(dt){const p=G.p;if(!p||!left2()){hide();return}const b=st2(),q=Q(),s=step(),T0=G.time,jump=hyp(p.x-px,p.z-pz)>14;px=p.x;pz=p.z;
 if(G.region!==q.r&&!held){hide();return}
 const c=MOONS[Math.min(b.m,6)][2],bob=1.9+Math.sin(T0*1.8)*.22,nearTo=(x,z)=>hyp(p.x-x,p.z-z),i=Math.min(b.m,6),pulse=(x,z,r,on)=>{if((far0-=dt)<0){far0=.8;F.floor.add({x,y:.075,z,w:r*2,t:F.FX.RING,c,l:1.25,a:on?.7:.4})}};
 if(s.k==='find'){const [x,z]=base();moon(0,i,x,bob-.7,z,.72,.35);pulse(x,z,2.6);if(nearTo(x,z)<4&&!p.dead){F.ring(x,z,c,9,.8);A.syn('heal');next()}}
 else if(s.k==='wake'){const [x,z]=base(),d=nearTo(x,z);moon(0,i,x,bob,z,.78,.4+.6*b.k/s.n);if(wave&&(d>30||p.dead)){wave=0;b.k=0;X.say('The moon hides again. Come back and stay close.','bad');G.ui.quest()}
  pulse(x,z,9,wave);if(!wave){if(d<7&&!p.dead&&!X.danger()){if((calm+=dt)>1.2&&ring(4+(s.n>4?1:0),x,z)){wave=1;calm=0;G.ui.beast(MOONS[i][0]+' is waking','Stay close. Wave 1 of '+s.n)}}else calm=0}
  else if(!waved()){if((calm+=dt)>1.5){const w=b.k+1;if(w>=s.n){calm=0;count(w)}else if(ring(4+w+(s.n>4?1:0),x,z,{elite:w>=2})){calm=0;wave=w+1;count(w);G.ui.beast('Wave '+(w+1)+' of '+s.n,w+1===s.n?'The last one':'Stay close to the moon');if(p.hp<p.st.max*.5)X.drop({t:'hp'},p)}}}else calm=0}
 else if(s.k==='hunt'){s.at.forEach((a,j)=>{if(b.f[j])return;const [x,z]=spot(a),d=nearTo(x,z);if(d<30){if((far0-=dt)<0){far0=1;F.floor.add({x,y:.07,z,w:3,gw:1.4,t:F.FX.RING,c,l:1.3,a:.5})}if(d<24&&!p.dead&&X.ready([s.m])&&!G.foes.some(e=>e.b2===j&&!e.dead)){const e=X.callIn({k:s.m,x,z,lv:lv(),o:{elite:1,big:1},nm:s.names[j],mul:2.4});if(e){e.b2=j;e.c.u.rim.value.set(...c)}}}
   const e=G.foes.find(e=>e.b2===j&&!e.dead);if(e){if(!e.cry&&e.agro){e.cry=1;A.syn('roar');G.shake=.5;G.ui.beast(s.names[j],'It wears a light that is not its own')}if(R()<dt*20)F.glow.add({x:e.x+rr(-.6,.6),y:e.h*.75+rr(-.4,.4),z:e.z+rr(-.6,.6),vx:0,vy:1,vz:0,w:.4,c,l:.7,thru:1})}})}
 else if(s.k==='chase'){const j=Math.min(b.k,s.at.length-1);let [x,z]=spot(s.at[j]);if(fly){fly.t+=dt/1.6;const k=Math.min(1,fly.t),e=k*k*(3-2*k);x=fly.x+(x-fly.x)*e;z=fly.z+(z-fly.z)*e;moon(0,i,x,bob+Math.sin(e*3.14)*5,z,.7,.8);if(k>=1)fly=null}else{const d=nearTo(x,z);moon(0,i,x+Math.sin(T0*23)*.05*(d<9),bob,z,.7,.55);pulse(x,z,3);if(d<4.6&&!p.dead){F.burst(x,2,z,c,30,9);if(b.k+1<s.n){A.play('whisper',.8,1.5);fly={x,z,t:0};ring(3+b.k,x,z);X.say(['It runs. Follow the light.','It looks back at you this time.','It is not running so fast now.'][b.k]||'Follow the light','leg')}else A.syn('heal');count(b.k+1)}}}
 else if(s.k==='carry'){const [x0,z0]=base(),o=shrine(q.r);if(held&&(p.dead||jump)){held=0;amb=0;b.k=0;X.say(MOONS[i][0]+' fell and floated back','bad');G.ui.quest()}
  if(!held){moon(0,i,x0,bob-.6,z0,.7,.6);pulse(x0,z0,2.6);if(nearTo(x0,z0)<3&&!p.dead){held=1;amb=0;far0=hyp(x0-o.x,z0-o.z);F.ring(x0,z0,c,9,.8);A.syn('heal');X.say('You carry '+MOONS[i][0]+'. Walk to the shrine.','leg');held={d:hyp(x0-o.x,z0-o.z)}}}
  else{moon(0,i,p.x,4.6+Math.sin(T0*2)*.15,p.z,.62,1);const d=nearTo(o.x,o.z),g=1-d/held.d;if(amb<s.n&&g>(amb+.5)/(s.n+.6)&&waved()<4&&ring(4+amb,p.x,p.z,{elite:amb>1})){amb++;b.k=Math.min(s.n-1,amb-1);G.ui.beast('They want the moon back','Keep walking');G.ui.quest()}if(d<6.5&&!p.dead){for(let j=0;j<3;j++)X.after(j*.3,()=>F.ring(o.x,o.z,c,10,.9));A.play('victory',.6);next()}}}
 else if(s.k==='lamps'){s.at.forEach((a,j)=>{const [x,z]=spot(a),d=nearTo(x,z);if(d>46)return;moon(j,j,x,bob+(b.f[j]?1.5:-.6),z,.75,b.f[j]?1:.12);if(b.f[j])return;if((balls[j].r=(balls[j].r||0)-dt)<0){balls[j].r=1;F.floor.add({x,y:.07,z,w:3,gw:1.4,t:F.FX.RING,c:MOONS[j][2],l:1.2,a:.6})}
   if(d<3&&!p.dead){b.f[j]=1;const cc=MOONS[j][2];F.boom(x,z,cc,3);F.ring(x,z,cc,10,.8);A.syn('heal');A.play('power',.6);X.text(x,4.6,z,MOONS[j][0]+' shines','#ffe2a0',1);ring(3+(j>>1),x,z,{elite:j>3});count(b.f.filter(Boolean).length)}})}
 else if(s.k==='king'){const o=kingRoom(q),d=nearTo(o[0],o[1]);if(d<o[2]+26&&!p.dead&&!G.foes.some(e=>e.king2)&&X.kingReady(q.king)){const e=X.spawn(q.king,o[0],o[1],Math.max(24+b.m,G.S.lv+1),{boss:1});e.sleep=1;e.king2=1;e.nm=q.nm;e.v2=b.m===6?'b_laho':'b_shade';shade(e,b.m===6?.8:.6,b.m===6?[.5,.12,.9]:c.map(v=>v*.7))}
  const e=G.foes.find(e=>e.king2&&!e.dead);if(b.m===6){for(let j=0;j<6;j++){const a=T0*.22+j*1.047,r=Math.min(o[2],o[3])*.86;if(d<48)moon(j,j,o[0]+Math.cos(a)*r,6.2+Math.sin(T0+j)*.4,o[1]+Math.sin(a)*r,.7,1)}
   if(e&&e.agro){if((beam-=dt)<-7){beam=0;const j=R()*6|0,B=balls[j].m.position,cc=MOONS[j][2];for(let k=0;k<3;k++)F.bolt(B.x,B.y,B.z,e.x,e.h*.5,e.z,cc);F.boom(e.x,e.z,cc,3);A.syn('bolt');X.text(e.x,e.h+1.4,e.z,MOONS[j][0]+' helps you','#ffe2a0',1);const v=Math.round(e.max*.025);if(e.hp>v*2)e.hp-=v;e.fl=1;e.root=1.2}}}
  else moon(0,i,o[0]+Math.cos(T0*.3)*o[2]*.7,6,o[1]+Math.sin(T0*.3)*o[3]*.7,.6,1)}
 hide()}
