// Legendary powers. Every legendary item has one power that changes how the hero fights; the words of the power stand in the bag and
// in the shop. Some legendary pieces belong to the set of their hero: two worn pieces give strength, four wake the oath of the hero.
// Old legendary items get their power from their own number, so nothing in an old save has to change.
import * as F from './fx.js';
import * as A from './audio.js';
const R=Math.random,rr=(a,b)=>a+R()*(b-a),hyp=Math.hypot;
let G,X;export const init=(g,x)=>{G=g;X=x};
export * from './powers.js';
import {SETS,pieces,power} from './powers.js';
export const worn=()=>pieces(G.S.eq);
// ---------- what works right now ----------
let on={},set=0;export const has=k=>!!on[k],full=()=>set>=4;
export function mod(o){on={};const eq=G.S.eq;for(const k in eq){const p=power(eq[k]);if(p)on[p.id]=1}set=pieces(eq);if(set>=2){o.dmg*=1.12;o.max=o.hp=Math.round(o.hp*1.12)}if(on.gale)o.spd+=5}
const near=(r,x=G.p.x,z=G.p.z)=>G.foes.filter(e=>!e.dead&&!e.hid&&hyp(e.x-x,e.z-z)<r+e.r);
// how much stronger a blow is against this enemy
export function mul(e,dot){const p=G.p;let m=1;if(on.frost&&e.slow>0)m*=1.25;if(on.hunt&&(e.boss||e.elite))m*=1.25;if(on.wrath&&p.hp<p.st.max*.4)m*=1.45;if(on.crowd||on.fury){if(G.time>(p.cwt||0)){p.cwt=G.time+.3;p.cw=near(9).length}if(on.crowd)m*=1+Math.min(.4,p.cw*.05);if(on.fury&&p.cw<2)m*=1.35}if(on.ambush&&p.amb&&!dot){p.amb=0;m*=3;X.text(p.x,4.1,p.z,'Ambush!','#ffb35a',1)}return m}
const D={dot:1,kb:1};
// a blow of our own hero has landed (not fire on the ground, not the blows below: those carry dot)
export function blow(e,crit){const p=G.p,n=p.bn=(p.bn||0)+1,c=G.c;
 if(on.ember&&n%3===0){const x=e.x,z=e.z;F.glow.add({x:x+2.6,y:11,z:z-2.6,vx:-14,vy:-58,vz:14,w:2.4,h:1.3,st:.035,t:1,c:[1,.5,.15],l:.2,thru:1});X.after(.18,()=>{F.boom(x,z,[1,.42,.1],2);A.syn('meteor');X.area(x,z,2.5,q=>X.dmg(q,.55,D))})}
 if(on.thunder&&n%5===0){const l=near(8,e.x,e.z).slice(0,3);if(l.length)A.syn('bolt');for(const q of l){F.bolt(q.x+rr(-1,1),13,q.z,q.x,q.h*.4,q.z,[.6,.8,1]);X.dmg(q,.8,D)}}
 if(on.twin&&n%4===0)X.after(.11,()=>{if(e.dead)return;F.floor.add({x:e.x,y:1.3,z:e.z,w:5,h:4,r:R()*6,c:[1,.9,.7],t:F.FX.SLASH,l:.2,gw:.3});A.play('swing',.6,1.3);X.dmg(e,.85,D)});
 if(on.grip&&n%6===0){F.ring(e.x,e.z,[.9,.7,.4],3,.4);X.dmg(e,.2,{dot:1,kb:0,root:1.8})}
 if(on.drain&&n%10===0)X.heal(p.st.max*.04);
 if(crit&&on.storm)for(let i=0;i<7;i++)p.cd[i]=Math.max(0,p.cd[i]-.5);
 if(set>=4&&n%8===0)OATH[SETS[G.hero.id].f](e,c,p)}
// the eighth blow of a full set
const OATH={
 wave(e,c,p){const f=Math.atan2(p.fz,p.fx);A.syn('blast');for(let j=0;j<6;j++)X.after(j*.06,()=>{const d=2+j*1.7,x=p.x+Math.cos(f)*d,z=p.z+Math.sin(f)*d;F.boom(x,z,[1,.6,.15],1.8);X.area(x,z,2.1,q=>X.dmg(q,.6,D))})},
 rose(e,c,p){F.ring(e.x,e.z,c,6,.6);F.boom(e.x,e.z,c,2.6);for(let j=0;j<22;j++){const a=j*.285;F.glow.add({x:e.x,y:.6,z:e.z,vx:Math.cos(a)*7,vz:Math.sin(a)*7,vy:rr(1,4),w:.6,t:F.FX.PETAL,c,l:.8,vr:4,thru:1})}A.syn('heal');X.area(e.x,e.z,3.6,q=>X.dmg(q,.9,D));X.team(.05)},
 stars(e,c){for(const [j,q] of [...near(9,e.x,e.z)].slice(0,5).entries())X.after(j*.08,()=>{F.glow.add({x:q.x+2.6,y:12,z:q.z-2.6,vx:-14,vy:-62,vz:14,w:2.8,h:1.5,st:.035,t:1,c,l:.2,thru:1});X.after(.17,()=>{F.boom(q.x,q.z,c,1.8);if(!(j%2))A.syn('meteor');X.area(q.x,q.z,2,o=>X.dmg(o,.6,D))})})},
 jump(e,c,p){let x=p.x,z=p.z,y=2;const ex=[];A.syn('bolt');for(let j=0;j<6;j++){const b=near(j?8:15,x,z).filter(q=>!ex.includes(q)).sort((a,b)=>hyp(a.x-x,a.z-z)-hyp(b.x-x,b.z-z))[0];if(!b)break;ex.push(b);F.bolt(x,y,z,b.x,b.h*.6,b.z,c);X.dmg(b,1.05,D);x=b.x;z=b.z;y=b.h*.6}},
 flasks(e,c){for(let j=0;j<4;j++)X.after(j*.09,()=>{const a=j*1.571+.6,x=e.x+Math.cos(a)*2,z=e.z+Math.sin(a)*2;F.boom(x,z,c,2.2);A.play('glass2',.5,1+j*.1);X.area(x,z,2.3,q=>X.dmg(q,.5,D))})},
 arrows(e,c){const x=e.x,z=e.z;F.floor.add({x,y:.1,z,w:7,t:F.FX.RUNE,c,l:.9,a:.45,vr:1});for(let j=0;j<9;j++)X.after(j*.06,()=>{const u=x+rr(-2.4,2.4),v=z+rr(-2.4,2.4);F.glow.add({x:u+1.4,y:11,z:v-1.4,vx:-8,vy:-62,vz:8,w:1.6,h:.7,st:.04,t:1,c,l:.18,thru:1});if(!(j%3)){A.syn('shoot');X.area(x,z,3.2,q=>X.dmg(q,.5,D))}})},
 ring(e,c,p){A.syn('plasma');F.ring(p.x,p.z,c,9,.5);for(let j=0;j<20;j++){const a=j*.314;F.glow.add({x:p.x,y:1.3,z:p.z,vx:Math.cos(a)*22,vz:Math.sin(a)*22,vy:0,w:1.6,h:.7,st:.05,t:1,c,l:.38,thru:1})}X.area(p.x,p.z,8,q=>X.dmg(q,.85,{dot:1,kb:6}))},
 roots(e,c){A.play('smash',.6,.9);for(let j=0;j<14;j++){const a=R()*6.28,r=rr(.4,3.6);F.dust.add({x:e.x+Math.cos(a)*r,y:.9,z:e.z+Math.sin(a)*r,w:.8,h:2.5,r:1.57+rr(-.4,.4),t:F.FX.SHARD,c:[.35,.7,.2],l:1.7,hold:.85})}X.area(e.x,e.z,3.8,q=>X.dmg(q,.85,{dot:1,kb:0,root:1.6}))}};
export function kill(e){if(on.harvest&&G.time-(G.hv||-9)>.12){G.hv=G.time;const x=e.x,z=e.z,h=e.h;X.after(.12,()=>{F.boom(x,z,[1,.1,.08],2.6);F.gibs(x,h*.5,z,e.bc,6,1);A.play('gore',.7,.9);X.area(x,z,3.6,q=>X.dmg(q,.8,D))})}}
export const free=()=>on.well&&R()<.25;
export function cast(){if(on.choir)X.stars(3)}
export function drink(){if(on.feast){const p=G.p;F.ring(p.x,p.z,[1,.95,.7],9,.6);F.boom(p.x,p.z,[1,.9,.55],4);F.flash(p.x,2,p.z,[1,.95,.7],16,.4,2);A.syn('blast');X.area(p.x,p.z,7,q=>X.dmg(q,1.6,{dot:1,kb:9}))}}
export function roll(){const p=G.p;if(on.ambush)p.amb=1;if(on.gale){p.rcd*=.7;F.ring(p.x,p.z,[.7,.95,1],6,.35);X.area(p.x,p.z,3.6,q=>X.dmg(q,.35,{dot:1,kb:11}))}if(on.trail)for(let i=0;i<4;i++)X.after(i*.09,()=>{const x=p.x,z=p.z;F.boom(x,z,[1,.45,.1],1.5);for(let j=1;j<5;j++)X.after(j*.4,()=>X.area(x,z,1.9,e=>X.dmg(e,.35,{kb:0,dot:1})))})}
// somebody hit us; d is what is about to be taken. Answers how much really is
export function hurt(d,from){const p=G.p;if(on.thorn){const e=from&&!from.dead?from:near(4.5)[0];if(e&&G.time-(p.tt||-9)>.25){p.tt=G.time;F.burst(e.x,e.h*.5,e.z,[1,.5,.2],10,7);X.after(.02,()=>{if(!e.dead)X.dmg(e,1.1,{dot:1,kb:6})})}}
 if(on.breath&&d>=p.hp&&G.time-(p.lb||-999)>90){p.lb=G.time;p.hp=Math.round(p.st.max*.33);p.inv=1.6;X.text(p.x,4.2,p.z,'Last Breath','#ffe2a0',1);F.ring(p.x,p.z,[1,.85,.45],10,.8);F.boom(p.x,p.z,[1,.8,.4],4);A.play('power',1,.8);X.area(p.x,p.z,6,q=>X.dmg(q,.6,{dot:1,kb:14}));return 0}return d}
export function coin(v){if(on.gold){X.heal(G.p.st.max*.004,1);return Math.round(v*1.3)}return v}
export function tick(dt){const p=G.p;if(!p||p.dead)return;if(on.shell&&(p.mst=(p.mst===undefined?3:p.mst)-dt)<=0){p.mst=12;if(!(p.sh>0)&&G.region!==0){p.shm=p.sh=p.st.max*.16;p.sht=8;A.play('shield',.4,1.3)}}
 // who wears a full set shines softly from the ground
 if(set>=4&&(p.oa=(p.oa||0)-dt)<0){p.oa=.5;F.floor.add({x:p.x,y:.07,z:p.z,w:3.6,t:F.FX.RUNE,c:G.c,l:.75,a:.32,vr:.6})}}
