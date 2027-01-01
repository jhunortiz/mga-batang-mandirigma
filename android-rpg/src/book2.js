// Book Two: the hero looks for the six fallen moons. The state is G.S.b2 = {m mission, s step, k count, f parts found, i story told}.
// Only the player of this world (or the host of a room) moves this story on; friends help with the fighting.
import {FOLK} from './body.js';
import * as T from 'three';
import * as W from './world.js';
import * as F from './fx.js';
import * as A from './audio.js';
import {REG,ROOMS} from './data.js';
import {BOOK2 as B2,MOONS} from './book2data.js';
import {KINGS} from './kings.js';
import {BOOKS as NEW,TALES,HELPERS} from './books.js';
export {MOONS};
// every mission after the first book in one list; a save only knows its place in it (m) and the last opened book (o)
export const BOOK2=[...B2.map(q=>({...q,b:2})),...TALES];
export const BOOKS=[{n:2,name:'The Six Fallen Moons',tease:'The Bakunawa is dead, but six small moons fell into the dark lands. A shadow is looking for them. Find them first.',end:'end2'},...NEW].map(k=>{const from=BOOK2.findIndex(q=>q.b===k.n);return{...k,from,to:from+BOOK2.filter(q=>q.b===k.n).length}});
export const bookOf=n=>BOOKS.find(k=>k.n===n);
let G,X,scene;const R=Math.random,rr=(a,b)=>a+R()*(b-a),hyp=Math.hypot;
export function init2(g,api){G=g;X=api}
const shout=(a,t)=>{G.ui.beast(a,t);if(G.co&&G.co.host)G.co.all('big',a,t)};
const guest=()=>G.co&&G.co.guest;
// the story that is played now: our own, or that of the host
export const on2=()=>!!(guest()?G.co.b2:G.S&&G.S.b2),st2=()=>guest()?G.co.b2:G.S.b2,top=()=>bookOf(st2().o||2).to,left2=()=>on2()&&st2().m<Math.min(BOOK2.length,top());
// the next book that waits to be opened, or null
export const next2=()=>{if(!G.S||guest())return null;const b=G.S.b2;if(!b)return BOOKS[0];const k=bookOf((b.o||2)+1);return k&&b.m>=k.from?k:null};
export function begin2(){const k=next2();if(!k)return;if(!G.S.b2)G.S.b2={m:0,s:0,k:0,f:[],i:0,o:2};else Object.assign(G.S.b2,{o:k.n,s:0,k:0,f:[],i:0});X.save();drop2()}
const Q=()=>BOOK2[st2().m],steps=q=>q.king?[...q.st,{k:'king',t:'Defeat '+q.nm}]:q.st,step=()=>steps(Q())[st2().s];
const kingRoom=q=>ROOMS.find(o=>o[6]===(q.at||q.king)),shrine=r=>W.shrines.find(s=>s.r===r);
// free ground close to a wanted place
const free=(x,z)=>{for(let q=0;q<9;q+=.8)for(let i=0;i<12;i++){const a=i*.524+q,u=x+Math.cos(a)*q,v=z+Math.sin(a)*q;if(W.walk(u,v)&&!W.near(u,v).some(o=>hyp(o.x-u,o.z-v)<o.r+1.2))return[u,v]}return[x,z]};
const memo=new Map(),spot=(a,d=0)=>{const k=a[0]+','+a[1]+','+d;let v=memo.get(k);if(!v)memo.set(k,v=d?free(a[0]-3,a[1]-1):free(a[0]+2,a[1]+1));return v},put=(q,a)=>spot(a,q.b>2?1:0);
const many=s=>s.k==='hunt'?s.names.length:s.n||(s.k==='lamps'?s.at.length:1);
const base=()=>{const q=Q(),s=step();if(s.k==='carry')return spot(s.from||q.st[0].at);const l=q.st.find(o=>o.at&&!Array.isArray(o.at[0]));return spot(s.at&&!Array.isArray(s.at[0])?s.at:l?l.at:s.at?s.at[0]:[0,0])};
// everybody who plays in this world; near to one of them is near enough
const team=()=>[G.p,...(G.co?G.co.pups.map(x=>x.p).filter(Boolean):[])].filter(p=>!p.dead);
// somebody of the team stands in this land
const inLand=r=>G.region===r||!!G.co&&team().some(p=>W.reg[W.ci(p.x,p.z)]===r);
const nearTo=(x,z)=>{let m=1e9;for(const p of team())m=Math.min(m,hyp(p.x-x,p.z-z));return m};
const closest=l=>{const p=G.p;return l.sort((a,c)=>hyp(a[0]-p.x,a[1]-p.z)-hyp(c[0]-p.x,c[1]-p.z))[0]};
// ---- what the screens ask
export const lines2=m=>steps(BOOK2[m]).map((s,i)=>{const b=st2(),d=b.m>m||b.m===m&&b.s>i,n=many(s),now=b.m===m&&b.s===i;return[s.t+(now&&s.k==='race'&&left>0?', '+Math.ceil(left)+' s':''),d?n:now?s.k==='hunt'||s.k==='lamps'||s.k==='race'?b.f.filter(Boolean).length:Math.min(Math.floor(b.k),n):0,n]});
export function goal2(){if(!left2())return null;const q=Q(),s=step(),b=st2(),p=G.p,o=shrine(q.r);if(G.region!==q.r&&!held&&!esc)return[o.x,o.z];if(guest())return G.co.goal2||[o.x,o.z];
 if(s.k==='king'){const o=kingRoom(q);return[o[0],o[1]]}if(s.k==='hunt'){const e=G.foes.find(e=>e.b2!==undefined&&!e.dead);if(e)return[e.x,e.z];return closest(s.at.filter((_,i)=>!b.f[i]).map(a=>spot(a)))}
 if(s.k==='chase')return spot(s.at[Math.min(b.k,s.at.length-1)]);if(s.k==='lamps'||s.k==='race')return closest(s.at.filter((_,i)=>!b.f[i]).map(a=>put(q,a)));
 if(s.k==='gather'){const l=G.foes.filter(e=>!e.dead&&!e.boss&&hyp(e.x-p.x,e.z-p.z)<34).map(e=>[e.x,e.z]);if(l.length)return closest(l);const w=W.spawns.filter(s=>s.r===q.r&&!s.done&&!s.boss).map(s=>[s.x,s.z]);return w.length?closest(w):null}
 if(wave&&s.k==='wake'){const e=G.foes.filter(e=>e.w2&&!e.dead).map(e=>[e.x,e.z]);if(e.length){const c=closest(e);if(hyp(c[0]-p.x,c[1]-p.z)>10)return c}}
 if(s.k==='song'&&song&&song.ph==='play')return stones()[song.seq[song.i]];
 if(s.k==='escort'&&esc){const d=hyp(esc.x-p.x,esc.z-p.z);return d>12?[esc.x,esc.z]:[o.x,o.z]}if(s.k==='carry'&&held)return[o.x,o.z];return base()}
// ---- a moon: a small round world that shines
const ball=()=>{const g=new T.SphereGeometry(1,28,18),m=new T.ShaderMaterial({uniforms:{c:{value:new T.Vector3(1,1,1)},k:{value:1},t:W.U.uT},vertexShader:'varying vec3 n,q;void main(){q=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`precision highp float;varying vec3 n,q;uniform vec3 c;uniform float k,t;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5);}
 float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){vec3 N=normalize(n);float cr=0.;for(int i=0;i<5;i++){vec3 d=normalize(vec3(h(vec3(i)),h(vec3(i)+3.),h(vec3(i)+7.))*2.-1.);float a=distance(q,d),r=.22+.2*h(vec3(i)+9.);cr+=smoothstep(r,r*.75,a)*.22-smoothstep(r*1.25,r,a)*smoothstep(r*.8,r,a)*.3;}
 float s=.82+.3*ns(q*3.2)-cr,l=.45+.65*max(0.,dot(N,normalize(vec3(-.45,.6,.65)))),f=1.-N.z;vec3 o=mix(vec3(.16,.17,.24),c,k)*s*l*(.7+.6*k)+c*k*pow(f,2.2)*.8;gl_FragColor=vec4(min(o,vec3(1.15)),1.);}`}),o=new T.Mesh(g,m);o.frustumCulled=true;o.renderOrder=5;o.layers.enable(1);return o};
const balls=[];function moon(j,i,x,y,z,s,k){out.push([j,-1,-10-i,0,x,y,z,s,k,0,1]);let o=balls[j];if(!o)o=balls[j]={m:ball(),l:{x:0,z:0,y:2.4,c:[0,0,0],r:15,q:2}};if(!o.on){o.on=1;X.scene().add(o.m);W.torches.push(o.l)}const c=MOONS[i][2];o.m.position.set(x,y,z);o.m.scale.setScalar(s);o.m.rotation.y=G.time*.35;o.m.material.uniforms.c.value.set(...c);o.m.material.uniforms.k.value=k;o.l.x=x;o.l.z=z;o.l.y=y;o.l.c=c.map(v=>v*k);o.seen=1;
 if(k>.4&&R()<.25)F.glow.add({x:x+rr(-.9,.9),y:y+rr(-.7,.7),z:z+rr(-.9,.9),vx:rr(-.3,.3),vy:rr(.3,1.3),vz:rr(-.3,.3),w:rr(.12,.26),c,l:1.1,thru:1});if((o.h=(o.h||0)-1)<0){o.h=5;F.glow.add({x,y,z,w:s*4.6,c,a:.17*k,l:.2,thru:1})}}
// ---- people and things of the later books: drawn pictures that stand on the land. sp = {p: person} or {o: object}, k = how bright
const figs=new Map();let out=[];
function fig(id,sp,x,y,z,s=1,k=.7,c=SOFT,dir=1){out.push([id,sp.p===undefined?-1:sp.p,sp.o===undefined?-1:sp.o,sp.h,x,y,z,s,k,c,dir]);draw(id,sp,x,y,z,s,k,c,dir)}
const SOFT=[1,.8,.45];
// People who go with the hero have drawings from the front and from behind and two steps; all others only stand.
const WALK=new Set([2,5,15,16,17,18,21,25]);
function stride(f,x,z,s,dir,h){const dt=G.dt||.016,dx=x-f.px,dz=z-f.pz,d=hyp(dx,dz),go=d>.012&&d<3;if(go){const k=Math.min(1,dt*9);f.vx=(f.vx||0)+(dx/d-(f.vx||0))*k;f.vz=(f.vz||0)+(dz/d-(f.vz||0))*k;f.rest=0;f.way=(f.way||0)+d/(h*.44)}else f.rest=(f.rest||0)+dt;
 const on=f.rest<.12&&f.way;if(on||f.rest<1.6&&f.fc)f.fc=F.facing(f.vx,f.vz,3,f.fc);else f.fc=[0,dir];const row=f.fc[0]===2?1:0,q=f.way||0,fr=on?[1,0,2,0][Math.floor(q)%4]:0,m=f.c.meta;X.melt(f,f.c.u,m,fr,row,dt,on?.09:.14);f.c.frame(row*3+fr,f.fc[1]);
 const b=on?Math.abs(Math.sin(q*Math.PI/2+.8)):0;return[b*.035*h,on?.02*b:0]}
function draw(id,sp,x,y,z,s,k,c,dir){let f=figs.get(id);const wk=WALK.has(sp.p)&&!FOLK.has('r'+sp.p)&&X.walker(sp.p),key=sp.p+'.'+sp.o+(wk?'w':'');if(f&&f.key!==key){drop(id);f=null}if(!f){f={key,c:wk?X.figureW(sp):X.figure(sp),l:{x,z,y:2.4,c:[0,0,0],r:11,q:1},ph:R()*6,px:x,pz:z};figs.set(id,f);W.torches.push(f.l)}
 f.seen=1;let st=wk?stride(f,x,z,s,dir,sp.h||3.5):null;const mv=hyp(x-f.px,z-f.pz)>.012,t=G.time*(mv?9:1.8)+f.ph;f.px=x;f.pz=z;if(!wk)f.c.frame(sp.p!==undefined?sp.p:sp.o,dir);const bob=st?st[0]:sp.p!==undefined?(mv?Math.abs(Math.sin(t))*.16:0):0;f.c.place(x,y+bob,z,s*(1-(mv?0:Math.sin(t)*.006)),s*(1+(st&&mv?st[1]:mv?Math.sin(t*2)*.012:Math.sin(t)*.009)),mv&&!st&&sp.p!==undefined?Math.sin(t)*.035:0);X.light({x,z,c:f.c});f.c.u.rim.value.set(...c.map(v=>v*k*.45));f.l.x=x;f.l.z=z;f.l.y=y+1.8;f.l.c=c.map(v=>v*k*.9);
 if(k>.4&&R()<.12*k)F.glow.add({x:x+rr(-1,1),y:y+rr(.1,1.6),z:z+rr(-1,1),vx:0,vy:rr(.6,2),vz:0,w:rr(.16,.34),c,l:1,thru:1})}
function drop(id){const f=figs.get(id);if(!f)return;f.c.kill();const i=W.torches.indexOf(f.l);if(i>=0)W.torches.splice(i,1);figs.delete(id)}
function hide(all){for(const o of balls)if(o&&o.on&&(all||!o.seen)){o.on=0;o.m.removeFromParent();const i=W.torches.indexOf(o.l);if(i>=0)W.torches.splice(i,1)}else if(o)o.seen=0}
function sweep(all){for(const [id,f] of [...figs])if(all||!f.seen)drop(id);else f.seen=0}
// ---- the steps
let held=0,wave=0,amb=0,far0=1,fly=null,calm=0,px=0,pz=0,beam=0;
let esc=null,song=null,left=0,turnT=0;
export function drop2(){held=0;wave=0;amb=0;fly=null;calm=0;beam=0;esc=null;song=null;left=0;turnT=0}
export function clear2(){drop2();hide(1);sweep(1);G.co&&(G.co.fig2=[])}
export const holding=()=>held;
const lv=()=>Math.max(20+Math.min(12,st2().m),G.S.lv);
function ring(n,x,z,o={}){const q=Q(),l=[...new Set(REG[q.r].m)];if(!X.ready(l))return 0;let c=0;const a0=R()*6.3;for(let i=0;i<n;i++){const a=a0+i/n*6.283;let d=10.5;while(d>4&&(!W.walk(x+Math.cos(a)*d,z+Math.sin(a)*d)||!W.clear(x,z,x+Math.cos(a)*d,z+Math.sin(a)*d)))d-=.8;const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d;if(!W.walk(u,v))continue;F.boom(u,v,[.35,.15,.6],1.5);const e=X.callIn({k:l[R()*l.length|0],x:u,z:v,lv:lv()-3,agro:1,min:1,o:o.elite&&!i?{elite:1,big:1}:{}});if(e){e.w2=1;shade(e,.45);c++}}if(c)A.play('laugh',.45,.6);return c}
export function shade(e,k,c=[.42,.2,.8]){e.shd=k;e.c.u.rim.value.set(...c)}
const waved=()=>G.foes.filter(e=>e.w2&&!e.dead).length;
function next(){const b=st2(),q=Q();b.s++;b.k=0;b.f=[];const at=esc?{x:esc.x,z:esc.z}:G.p;drop2();A.play('power',.7);const s=step();if(!s)return won(at);X.save();G.ui.quest();if(s)X.after(1.1,()=>G.p&&!G.p.dead&&X.say(s.t,'leg'))}
function count(n){const b=st2(),s=step();b.k=n;if(n>=many(s))next();else{X.save();G.ui.quest()}}
function won(at){const b=st2(),m=b.m,q=BOOK2[m];b.m++;b.s=0;b.k=0;b.f=[];b.i=0;X.save();const c=q.who?q.who.c:MOONS[Math.min(m,5)][2];for(let i=0;i<3;i++)X.after(.5+i*.5,()=>F.ring(at.x,at.z,c,14,.9));X.after(2.6,()=>X.won(m));G.ui.quest()}
export function kill2(e){if(!left2()||guest())return;if(step().k==='gather'&&!e.boss&&G.region===Q().r){const s=step(),b=st2(),c=Q().who.c;X.text(e.x,e.h+.9,e.z,'+1 '+s.it,'#ffe2a0',1);for(let i=0;i<8;i++)F.glow.add({x:e.x,y:1.4,z:e.z,vx:rr(-3,3),vy:rr(2,6),vz:rr(-3,3),w:.4,c,l:.8,thru:1});A.play('coins',.35,1.5);count(b.k+1);return}const q=Q(),b=st2(),s=step();if(e.b2!==undefined&&s.k==='hunt'&&!b.f[e.b2]){b.f[e.b2]=1;const c=q.who?q.who.c:MOONS[b.m][2];F.ring(e.x,e.z,c,8,.8);F.burst(e.x,2,e.z,c,26,8);A.syn('heal');X.text(e.x,e.h+1,e.z,q.b>2?e.nm+' is beaten':q.r===6?'The crown breaks':'A piece of the moon','#ffe2a0',1);if(b.f.filter(Boolean).length>=s.names.length)next();else{X.save();G.ui.quest()}}
 if(e.king2&&s.k==='king')won(e)}
export function tick2(dt){out=[];if(guest())mirror2();else tick(dt);sweep();if(G.co&&G.co.host)G.co.fig2=out}
// a friend sees what the host sees: the same people, stones and lights
function mirror2(){for(const [id,p,o,h,x,y,z,s,k,c,d] of G.co.fig2||[]){if(o<=-10){moon(id%10,-10-o,x,y,z,s,k);continue}draw(id,p<0?{o,h}:{p,h},x,y,z,s,k,c,d)}hide()}
export function snap2(){const b=G.S.b2;return b&&left2()?[{m:b.m,s:b.s,k:b.k,f:[...b.f].map(v=>v?1:0),o:b.o||2},goal2(),out,Math.ceil(left)]:null}
export const setLeft=v=>{left=v};
function tick(dt){const p=G.p;if(!p||!left2()){hide();return}const b=st2(),q=Q(),s=step(),T0=G.time,jump=hyp(p.x-px,p.z-pz)>14;px=p.x;pz=p.z;
 if(q.b>2){hide();return tale(dt,b,q,s,T0,jump)}if(!inLand(q.r)&&!held){hide();return}
 const c=MOONS[Math.min(b.m,6)][2],bob=1.9+Math.sin(T0*1.8)*.22,i=Math.min(b.m,6),pulse=(x,z,r,on)=>{if((far0-=dt)<0){far0=.8;F.floor.add({x,y:.075,z,w:r*2,t:F.FX.RING,c,l:1.25,a:on?.7:.4})}};
 if(s.k==='find'){const [x,z]=base();moon(0,i,x,bob-.7,z,.72,.35);pulse(x,z,2.6);if(nearTo(x,z)<4&&!p.dead){F.ring(x,z,c,9,.8);A.syn('heal');next()}}
 else if(s.k==='wake'){const [x,z]=base(),d=nearTo(x,z);moon(0,i,x,bob,z,.78,.4+.6*b.k/s.n);if(wave&&(d>30||p.dead)){wave=0;b.k=0;X.say('The moon hides again. Come back and stay close.','bad');G.ui.quest()}
  for(const e of G.foes)if(wave&&e.w2&&!e.dead&&!e.agro){e.agro=1;e.calm=0}pulse(x,z,9,wave);if(!wave){if(d<7&&!p.dead&&!X.danger()){if((calm+=dt)>1.2&&ring(4+(s.n>4?1:0),x,z)){wave=1;calm=0;shout(MOONS[i][0]+' is waking','Stay close. Wave 1 of '+s.n)}}else calm=0}
  else if(!waved()){if((calm+=dt)>1.5){const w=b.k+1;if(w>=s.n){calm=0;count(w)}else if(ring(4+w+(s.n>4?1:0),x,z,{elite:w>=2})){calm=0;wave=w+1;count(w);shout('Wave '+(w+1)+' of '+s.n,w+1===s.n?'The last one':'Stay close to the moon');if(p.hp<p.st.max*.5)X.drop({t:'hp'},p)}}}else calm=0}
 else if(s.k==='hunt'){s.at.forEach((a,j)=>{if(b.f[j])return;const [x,z]=spot(a),d=nearTo(x,z);if(d<30){if((far0-=dt)<0){far0=1;F.floor.add({x,y:.07,z,w:3,gw:1.4,t:F.FX.RING,c,l:1.3,a:.5})}if(d<24&&!p.dead&&X.ready([s.m])&&!G.foes.some(e=>e.b2===j&&!e.dead)){const e=X.callIn({k:s.m,x,z,lv:lv(),o:{elite:1,big:1},nm:s.names[j],mul:2.4});if(e){e.b2=j;e.c.u.rim.value.set(...c)}}}
   const e=G.foes.find(e=>e.b2===j&&!e.dead);if(e){if(!e.cry&&e.agro){e.cry=1;A.syn('roar');G.shake=.5;shout(s.names[j],'It wears a light that is not its own')}if(R()<dt*20)F.glow.add({x:e.x+rr(-.6,.6),y:e.h*.75+rr(-.4,.4),z:e.z+rr(-.6,.6),vx:0,vy:1,vz:0,w:.4,c,l:.7,thru:1})}})}
 else if(s.k==='chase'){const j=Math.min(b.k,s.at.length-1);let [x,z]=spot(s.at[j]);if(fly){fly.t+=dt/1.6;const k=Math.min(1,fly.t),e=k*k*(3-2*k);x=fly.x+(x-fly.x)*e;z=fly.z+(z-fly.z)*e;moon(0,i,x,bob+Math.sin(e*3.14)*5,z,.7,.8);if(k>=1)fly=null}else{const d=nearTo(x,z);moon(0,i,x+Math.sin(T0*23)*.05*(d<9),bob,z,.7,.55);pulse(x,z,3);if(d<4.6&&!p.dead){F.burst(x,2,z,c,30,9);if(b.k+1<s.n){A.play('whisper',.8,1.5);fly={x,z,t:0};ring(3+b.k,x,z);X.say(['It runs. Follow the light.','It looks back at you this time.','It is not running so fast now.'][b.k]||'Follow the light','leg')}else A.syn('heal');count(b.k+1)}}}
 else if(s.k==='carry'){const [x0,z0]=base(),o=shrine(q.r);if(held&&(p.dead||jump)){held=0;amb=0;b.k=0;X.say(MOONS[i][0]+' fell and floated back','bad');G.ui.quest()}
  if(!held){moon(0,i,x0,bob-.6,z0,.7,.6);pulse(x0,z0,2.6);if(nearTo(x0,z0)<3&&!p.dead){held=1;amb=0;far0=hyp(x0-o.x,z0-o.z);F.ring(x0,z0,c,9,.8);A.syn('heal');X.say('You carry '+MOONS[i][0]+'. Walk to the shrine.','leg');held={d:hyp(x0-o.x,z0-o.z)}}}
  else{moon(0,i,p.x,4.6+Math.sin(T0*2)*.15,p.z,.62,1);const d=nearTo(o.x,o.z),g=1-d/held.d;if(amb<s.n&&g>(amb+.5)/(s.n+.6)&&waved()<4&&ring(4+amb,p.x,p.z,{elite:amb>1})){amb++;b.k=Math.min(s.n-1,amb-1);shout('They want the moon back','Keep walking');G.ui.quest()}if(d<6.5&&!p.dead){for(let j=0;j<3;j++)X.after(j*.3,()=>F.ring(o.x,o.z,c,10,.9));A.play('victory',.6);next()}}}
 else if(s.k==='lamps'){s.at.forEach((a,j)=>{const [x,z]=spot(a),d=nearTo(x,z);if(d>46)return;moon(j,j,x,bob+(b.f[j]?1.5:-.6),z,.75,b.f[j]?1:.12);if(b.f[j])return;if((balls[j].r=(balls[j].r||0)-dt)<0){balls[j].r=1;F.floor.add({x,y:.07,z,w:3,gw:1.4,t:F.FX.RING,c:MOONS[j][2],l:1.2,a:.6})}
   if(d<3&&!p.dead){b.f[j]=1;const cc=MOONS[j][2];F.boom(x,z,cc,3);F.ring(x,z,cc,10,.8);A.syn('heal');A.play('power',.6);X.text(x,4.6,z,MOONS[j][0]+' shines','#ffe2a0',1);ring(3+(j>>1),x,z,{elite:j>3});count(b.f.filter(Boolean).length)}})}
 else if(s.k==='king'){const o=kingRoom(q),d=nearTo(o[0],o[1]);if(d<o[2]+26&&!p.dead&&!G.foes.some(e=>e.king2)&&X.kingReady(q.king)){const e=X.spawn(q.king,o[0],o[1],Math.max(24+b.m,G.S.lv+1),{boss:1});e.sleep=1;e.king2=1;e.nm=q.nm;e.v2=b.m===6?'b_laho':'b_shade';shade(e,b.m===6?.8:.6,b.m===6?[.5,.12,.9]:c.map(v=>v*.7))}
  const e=G.foes.find(e=>e.king2&&!e.dead);if(b.m===6){for(let j=0;j<6;j++){const a=T0*.22+j*1.047,r=Math.min(o[2],o[3])*.86;if(d<48)moon(j,j,o[0]+Math.cos(a)*r,6.2+Math.sin(T0+j)*.4,o[1]+Math.sin(a)*r,.7,1)}
   if(e&&e.agro){if((beam-=dt)<-7){beam=0;const j=R()*6|0,B=balls[j].m.position,cc=MOONS[j][2];for(let k=0;k<3;k++)F.bolt(B.x,B.y,B.z,e.x,e.h*.5,e.z,cc);F.boom(e.x,e.z,cc,3);A.syn('bolt');X.text(e.x,e.h+1.4,e.z,MOONS[j][0]+' helps you','#ffe2a0',1);const v=Math.round(e.max*.025);if(e.hp>v*2)e.hp-=v;e.fl=1;e.root=1.2}}}
  else moon(0,i,o[0]+Math.cos(T0*.3)*o[2]*.7,6,o[1]+Math.sin(T0*.3)*o[3]*.7,.6,1)}
 hide()}
// ---- the steps of Books Three to Nine
const TONE=[262,330,392,523],HUE=[[1,.35,.3],[.35,.7,1],[1,.85,.3],[.45,1,.5]];let stP=null,stK='';
const stones=()=>{const [x,z]=base(),k=x+','+z;if(stK!==k){stK=k;stP=[0,1,2,3].map(i=>{const a=i*1.571+.785;return free(x+Math.cos(a)*5.2,z+Math.sin(a)*5.2)})}return stP};
const fall=(t)=>{X.say(t,'bad');G.ui.quest()};
function tale(dt,b,q,s,T0,jump){const p=G.p,w=q.who,c=w.c;if(!inLand(q.r)&&!held&&!esc)return;const beat=(far0-=dt)<0;if(beat)far0=.85;const pulse=(x,z,r,on)=>{if(beat)F.floor.add({x,y:.075,z,w:r*2,t:F.FX.RING,c,l:1.2,a:on?.75:.42})},look=x=>p.x<x?-1:1;
 // somebody or something that waits at its place
 const wait=(x,z,k=.6)=>fig(0,w,x,0,z,1,k,c,w.p===undefined?1:look(x));
 if(s.k==='find'){const [x,z]=base();wait(x,z);pulse(x,z,2.6);if(nearTo(x,z)<4){F.ring(x,z,c,9,.8);A.syn('heal');next();if(s.tell){G.ui.tell(w,s.tell);if(G.co)G.co.say2(b.m,b.s-1)}}}
 else if(s.k==='wake'){const [x,z]=base(),d=nearTo(x,z);wait(x,z,.4+.6*b.k/s.n);if(wave&&(d>32||!team().length)){wave=0;b.k=0;fall('You went too far away. Come back and stay close.')}
  if(beat)for(const e of G.foes)if(e.w2&&!e.dead&&!e.agro){e.agro=1;e.calm=0}pulse(x,z,9,wave);if(!wave){if(d<7){if((calm+=X.danger()?dt*.3:dt)>1.2&&ring(5,x,z)){wave=1;calm=0;shout(w.n,'Stay close. Wave 1 of '+s.n)}}else calm=0}
  else if(!waved()){if((calm+=dt)>1.3){const n=b.k+1;if(n>=s.n){calm=0;count(n)}else if(ring(5+n,x,z,{elite:n>=2})){calm=0;wave=n+1;count(n);shout('Wave '+(n+1)+' of '+s.n,n+1===s.n?'The last one':'Stay close');if(p.hp<p.st.max*.5)X.drop({t:'hp'},p)}}}else calm=0}
 else if(s.k==='hunt'){s.at.forEach((a,j)=>{if(b.f[j])return;const [x,z]=spot(a),d=nearTo(x,z);if(d<30&&beat)F.floor.add({x,y:.07,z,w:3,gw:1.4,t:F.FX.RING,c,l:1.3,a:.5});if(d<24&&X.ready([s.m])&&!G.foes.some(e=>e.b2===j&&!e.dead)){const e=X.callIn({k:s.m,x,z,lv:lv(),o:{elite:1,big:1},nm:s.names[j],mul:2.6});if(e){e.b2=j;e.c.u.rim.value.set(...c)}}const e=G.foes.find(e=>e.b2===j&&!e.dead);if(e&&!e.cry&&e.agro){e.cry=1;A.syn('roar');G.shake=.5;shout(s.names[j],q.t)}})}
 else if(s.k==='chase'){const j=Math.min(b.k,s.at.length-1);let [x,z]=spot(s.at[j]);if(fly){fly.t+=dt/1.5;const k=Math.min(1,fly.t),e=k*k*(3-2*k);x=fly.x+(x-fly.x)*e;z=fly.z+(z-fly.z)*e;fig(0,w,x,Math.sin(e*3.14)*1.2,z,1,.8,c,x>fly.x?1:-1);if(R()<dt*40)F.glow.add({x,y:1,z,vx:0,vy:1,vz:0,w:.6,c,l:.9,thru:1});if(k>=1)fly=null}
  else{wait(x,z);pulse(x,z,3);if(nearTo(x,z)<4.4){F.burst(x,1.4,z,c,30,9);if(b.k+1<s.n){A.play('whisper',.8,1.5);fly={x,z,t:0};ring(3+b.k,x,z);X.say(['Gone again. Follow the footprints.','It looked back at you this time.','It is not running so fast now.'][b.k]||'Follow','leg')}else A.syn('heal');count(b.k+1)}}}
 else if(s.k==='carry'){const [x0,z0]=base(),o=shrine(q.r);if(held&&(p.dead||jump)){held=0;amb=0;b.k=0;fall(w.n+' is back at its place')}
  if(!held){wait(x0,z0);pulse(x0,z0,2.6);if(hyp(p.x-x0,p.z-z0)<3.2&&!p.dead){amb=0;held={d:hyp(x0-o.x,z0-o.z)};F.ring(x0,z0,c,9,.8);A.syn('heal');X.say('You carry '+w.n+'. Walk to the shrine.','leg')}}
  else{fig(0,w,p.x,3.5+Math.sin(T0*2)*.12,p.z,.5,1,c,1);const d=hyp(p.x-o.x,p.z-o.z);chaseMe(b,s,1-d/held.d,p);if(d<6.5&&!p.dead)home(o,c)}}
 else if(s.k==='escort'){const [x0,z0]=base(),o=shrine(q.r);if(!esc){wait(x0,z0);pulse(x0,z0,2.6);if(nearTo(x0,z0)<3.6){esc={x:x0,z:z0,d:hyp(x0-o.x,z0-o.z),dir:1};amb=0;F.ring(x0,z0,c,9,.8);A.syn('heal');X.say(w.n+' walks with you. Go to the shrine.','leg')}}
  else{const T1=team();if(!T1.length||jump||hyp(esc.x-p.x,esc.z-p.z)>52){esc=null;amb=0;b.k=0;fall(w.n+' went back to wait for you');return}
   let P=p;const d=hyp(esc.x-P.x,esc.z-P.z),fear=G.foes.some(e=>!e.dead&&e.agro&&hyp(e.x-esc.x,e.z-esc.z)<8);if(d>2.7&&!(fear&&d<10)){const f=W.flowDir(esc.x,esc.z,P.x,P.z)||[(P.x-esc.x)/d,(P.z-esc.z)/d],v=Math.min(1,(d-2.2)/3)*(d>14?11:8.2)*dt,x=esc.x;W.move(esc,f[0]*v,f[1]*v,.6);if(Math.abs(f[0]-f[1])>.2)esc.dir=f[0]-f[1]>0?1:-1;if(hyp(esc.x-x,0)<.001&&d>9)esc.st=(esc.st||0)+dt;else esc.st=0;if(esc.st>2){esc.x=P.x;esc.z=P.z;esc.st=0}}
   fig(0,w,esc.x,0,esc.z,1,.75,c,esc.dir);if(beat)F.floor.add({x:esc.x,y:.07,z:esc.z,w:2,gw:1,t:F.FX.RING,c,l:1,a:.5});if(fear&&(turnT-=dt)<0){turnT=4.5;X.text(esc.x,w.h+1,esc.z,'!','#ff9a5a',1)}
   const g=hyp(esc.x-o.x,esc.z-o.z);chaseMe(b,s,1-g/esc.d,P);if(g<7&&!waved())home(o,c)}}
 else if(s.k==='lamps'||s.k==='race'){const race=s.k==='race';s.at.forEach((a,j)=>{const [x,z]=put(q,a),d=nearTo(x,z);if(d>46)return;const on=b.f[j],sp={o:on&&s.boom?11:s.o,h:on&&s.boom?1.8:H[s.o]||3};fig(10+j,sp,x,0,z,1,on?s.boom?0:1:.35+.2*Math.sin(T0*3+j),on||!s.boom?c:[1,.25,.2]);if(on)return;if(beat)F.floor.add({x,y:.07,z,w:3,gw:1.4,t:F.FX.RING,c,l:1.2,a:.6});
   if(d<3.1){if(race&&!left){left=s.s;shout(q.t,'Reach all of them before the time is over')}b.f[j]=1;F.boom(x,z,s.boom?[1,.4,.2]:c,3);F.ring(x,z,c,10,.8);A.syn(s.boom?'blast':'heal');A.play(s.boom?'smash':'power',.7);if(s.boom)G.shake=.6;if(!race||j%2)ring(3+(b.f.filter(Boolean).length>>1),x,z,{elite:!race&&b.f.filter(Boolean).length>3});count(b.f.filter(Boolean).length)}});
  if(race&&left>0){const a=Math.ceil(left);left-=dt;if(Math.ceil(left)!==a){G.ui.quest();if(left<8)A.play('click',.5,1.4)}if(left<=0||!team().length){left=0;b.f=[];b.k=0;X.save();fall('Too late. Touch one to try again.')}}
  if(!race&&s.k==='lamps'){const l=q.st.find(o=>o.at&&!Array.isArray(o.at[0]));if(l&&w.p!==undefined&&q.st.indexOf(l)<q.st.indexOf(s)){const [x,z]=spot(l.at);if(nearTo(x,z)<44)wait(x,z,.4)}}}
 else if(s.k==='hold'){const [x,z]=base(),r=7,d=nearTo(x,z);if(d<46)wait(x,z,.5+.4*b.k/s.n);pulse(x,z,r,d<r);if(d<r){if(R()<dt*18){const a=R()*6.283;F.glow.add({x:x+Math.cos(a)*r,y:.1,z:z+Math.sin(a)*r,vx:0,vy:rr(2,5),vz:0,w:.34,c,l:1,thru:1})}if(!wave){wave=1;calm=.8;shout(s.t,'Stay inside the ring')}
   if((calm-=dt)<0){calm=5.4;if(waved()<8)ring(4+(b.k>s.n*.6?1:0),x,z,{elite:b.k>s.n*.7})}const a=Math.floor(b.k);b.k+=dt;if(b.k>=s.n)next();else if(Math.floor(b.k)!==a)G.ui.quest()}}
 else if(s.k==='gather'){if(w.p===undefined&&w.o===undefined)return;if(!G.foes.some(e=>!e.dead&&hyp(e.x-p.x,e.z-p.z)<36)){if((calm+=dt)>5){calm=0;ring(5,p.x,p.z)}}else calm=0}
 else if(s.k==='song'){const [x,z]=base(),P=stones(),d=nearTo(x,z);if(d<44){wait(x,z,.6);P.forEach(([u,v],i)=>{const f=song&&song.lit===i&&song.lt>0;fig(20+i,{o:16,h:2.9},u,0,v,1,f?1.5:.25,HUE[i]);if(beat&&!f)F.floor.add({x:u,y:.07,z:v,w:3,t:F.FX.RING,c:HUE[i],l:1.1,a:.45})})}
  const hit=i=>{song.lit=i;song.lt=.42;const [u,v]=P[i];F.ring(u,v,HUE[i],6,.6);F.burst(u,1.6,v,HUE[i],14,6);A.note(TONE[i])};
  if(d>16||X.danger()||!team().length){if(song&&d>16)song=null;return}
  if(!song){song={seq:Array.from({length:2+b.k},()=>0).map((_,i,l)=>l[i]=(i?l[i-1]+1+(R()*3|0):R()*4|0)%4),ph:'show',i:0,t:1.1,lit:-1,lt:0,in:-1};shout('Watch and listen',`Then touch the stones in the same order. Song ${b.k+1} of ${s.n}`)}
  song.lt-=dt;if(song.ph==='show'){if((song.t-=dt)<0){if(song.i<song.seq.length){hit(song.seq[song.i++]);song.t=.72}else{song.ph='play';song.i=0;X.say('Now you','leg')}}}
  else{let on=-1;P.forEach(([u,v],i)=>{if(nearTo(u,v)<2.1)on=i});if(on!==song.in){song.in=on;if(on>=0){if(on===song.seq[song.i]){hit(on);if(++song.i>=song.seq.length){const n=b.k+1;song=null;for(const [u,v] of P)F.ring(u,v,c,8,.8);A.syn('heal');count(n)}}else{A.play('glass2',.7,.6);G.shake=.4;song=null;ring(3,x,z);X.say('A wrong note. Listen again.','bad')}}}}}
 else if(s.k==='king'){const o=kingRoom(q),d=nearTo(o[0],o[1]),nu=!!KINGS[q.king];if(d<o[2]+26&&!G.foes.some(e=>e.king2)&&X.kingReady(q.king)&&(!G.re||q.at)){const e=X.spawn(q.king,o[0],o[1],Math.max(24+Math.min(12,b.m),G.S.lv+1),{boss:1});e.sleep=1;e.king2=1;e.nm=q.nm;e.v2=nu?'b_'+q.king:'b_shade';if(nu)e.c.u.rim.value.set(...c.map(v=>v*.55));else shade(e,.6,c.map(v=>v*.7))}
  const e=G.foes.find(e=>e.king2&&!e.dead);(q.help||[]).forEach((n,j)=>{const a=T0*.05+j*6.283/q.help.length+.6,r=Math.min(o[2],o[3])*.8,x=o[0]+Math.cos(a)*r,z=o[1]+Math.sin(a)*r,sp=HELPERS[n]===undefined?null:{p:HELPERS[n],h:PH[HELPERS[n]]||3.7};if(d<44&&sp&&W.walk(x,z))fig(30+j,sp,x,0,z,1,.7,c,x<o[0]?1:-1)});
  if(e&&e.agro&&q.help&&(beam-=dt)<-6.5){beam=0;const j=R()*q.help.length|0,n=q.help[j],f=figs.get(30+j),x=f?f.px:e.x+6,z=f?f.pz:e.z;for(let k=0;k<3;k++)F.bolt(x,2,z,e.x,e.h*.5,e.z,c);F.boom(e.x,e.z,c,3);A.syn('bolt');X.text(e.x,e.h+1.4,e.z,n+(n[0]>='A'&&n.startsWith('Two')?' help you':' helps you'),'#ffe2a0',1);const v=Math.round(e.max*.03);if(e.hp>v*2)e.hp-=v;e.fl=1;e.root=1.2}}
}
const PH={16:4.9,17:2.7,15:2.6,18:3.5};
const H={0:3.4,2:3.6,4:2.3,7:3.9,8:4.2,13:2.2,14:2.6,15:3.1,16:3.3,17:2.8,18:3,19:2.6,21:4,22:2.4};
// they come for what is carried or led, more of them the closer the shrine is
function chaseMe(b,s,g,p){if(amb<s.n&&g>(amb+.5)/(s.n+.6)&&waved()<4&&ring(4+amb,p.x,p.z,{elite:amb>1})){amb++;b.k=Math.min(s.n-1,amb-1);shout('They are coming','Keep walking to the shrine');G.ui.quest()}}
function home(o,c){for(let j=0;j<3;j++)X.after(j*.3,()=>F.ring(o.x,o.z,c,10,.9));A.play('victory',.6);next()}
