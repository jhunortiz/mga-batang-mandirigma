// Side missions and bounties. The state is G.S.sd[i] = {k count, d done} and G.S.bn = three open bounties; bounties never run out.
import * as W from './world.js';
import * as F from './fx.js';
import * as A from './audio.js';
import {MON,REG,ROOMS,makeItem} from './data.js';
import {SIDE,BEASTS,EPI} from './sidedata.js';
export {SIDE};
let G,X;const R=Math.random,rr=(a,b)=>a+R()*(b-a),hyp=Math.hypot,pick=a=>a[R()*a.length|0];
export function initSide(g,api){G=g;X=api}
const plain=r=>ROOMS.filter(o=>o[4]===r&&!o[6]),free=(x,z)=>{for(let q=0;q<8;q+=.8)for(let i=0;i<12;i++){const a=i*.524+q,u=x+Math.cos(a)*q,v=z+Math.sin(a)*q;if(W.walk(u,v)&&!W.near(u,v).some(o=>hyp(o.x-u,o.z-v)<o.r+1))return[u,v]}return[x,z]};
const pts=new Map();
// where a mission happens: the den, the ring, or the four lights
function spotOf(q,id){const k=id+q.r+q.k;if(pts.has(k))return pts.get(k);const l=plain(q.r),i=SIDE.indexOf(q);let v=[];
 if(q.k==='beast'){const own=SIDE.findIndex(o=>o.r===q.r&&o.k==='beast')/3|0;let n=(i<0?q.at:i/3|0)%l.length;if(i<0&&n===own%l.length)n=(n+1)%l.length;const o=l[n];v=[free(o[0]-o[2]*.35,o[1]-o[3]*.3)]}
 if(q.k==='hold'){const o=l[(1+(i/3|0))%l.length];v=[free(o[0],o[1])]}
 if(q.k==='race'){const a=ROOMS.filter(o=>o[4]===q.r&&(!o[6]||o[6]==='cache')),c=[a[0]];while(c.length<4&&c.length<a.length){const u=c[c.length-1];c.push(a.filter(o=>!c.includes(o)).sort((p,s)=>hyp(p[0]-u[0],p[1]-u[1])-hyp(s[0]-u[0],s[1]-u[1]))[0])}v=c.map(o=>free(o[0]-1,o[1]+1))}
 pts.set(k,v);return v}
export const sd=i=>G.S.sd[i]||(G.S.sd[i]={k:0,d:0});
const lvOf=q=>Math.max(REG[q.r].lv+(q.k==='beast'?2:1),G.S.lv-4);
export const pay=q=>Math.round((q.b?40:70)+(q.b?16:24)*lvOf(q));
export const need=q=>q.k==='beast'?1:q.k==='race'?4:q.n;
const plural=(n,s)=>n>1?s+'s':s;
export const aim=q=>q.k==='beast'?'Kill '+q.nm:q.k==='hunt'?'Kill '+q.n+' '+MON[q.m].n:q.k==='gather'?'Find '+q.n+' '+plural(q.n,q.it)+' on '+MON[q.m].n:q.k==='hold'?'Hold the ring for '+q.n+' seconds':'Touch the 4 lights in '+q.n+' seconds';
const short=q=>q.k==='gather'?plural(2,q.it)[0].toUpperCase()+plural(2,q.it).slice(1):q.k==='hunt'?MON[q.m].n:q.k==='hold'?'Hold the ring':q.k==='race'?'Lights'+(run&&run.q===q?', '+Math.ceil(run.t)+' seconds left':''):'Kill '+q.nm;
// ---- bounties
function bounty(){const s=G.S,ok=[1,2,3,4,5,6,7,8,9,10,11,12].filter(r=>s.vis[r]&&REG[r].lv<=s.lv+2),r=pick(ok.length?ok:[1]),rg=REG[r],m=pick([...new Set(rg.m)]),b=R()<.5;
 return b?{b:1,r,k:'beast',m:pick([rg.el,m]),nm:pick(BEASTS)+' '+pick(EPI),at:R()*9|0,c:0,u:Date.now()%1e9+R()*1e3|0}:{b:1,r,k:'hunt',m,n:8+(R()*7|0),c:0,u:Date.now()%1e9+R()*1e3|0}}
export const title=q=>q.t||(q.k==='beast'?'Wanted: '+q.nm:'Hunt: '+MON[q.m].n);
export function prep(){const s=G.S;s.sd=s.sd||{};s.vis=s.vis||{};s.shr.forEach(i=>{const o=W.shrines[i-1];if(o)s.vis[W.reg[W.ci(o.x,o.z)]]=1});s.bn=s.bn||[];while(s.bn.length<3)s.bn.push(bounty());s.bd=s.bd||0;run=null;hold=null;pts.clear();clear()}
// every open mission as [id, mission, count]
export function open(r){const l=[];SIDE.forEach((q,i)=>{if(!sd(i).d&&(r===undefined||q.r===r))l.push(['s'+i,q,sd(i).k])});G.S.bn.forEach((q,i)=>{if(r===undefined||q.r===r)l.push(['b'+i,q,q.c])});return l}
const get=id=>id&&(id[0]==='s'?!sd(+id.slice(1)).d&&SIDE[+id.slice(1)]:G.S.bn[+id.slice(1)])||null;
export const tracked=()=>get(G.S.tr);
export function track(id){G.S.tr=id;X.save();G.ui.quest()}
// what the corner of the screen says: the followed one first, then those of this land already begun
export function lines(){const t=G.S.tr,l=open().filter(([id,q,c])=>id===t||q.r===G.region).sort((a,b)=>(b[0]===t)-(a[0]===t)||(b[1]===act())-(a[1]===act())||b[2]/need(b[1])-a[2]/need(a[1]));return l.slice(0,2).map(([id,q,c])=>[q.r===G.region?short(q):title(q)+', '+REG[q.r].n,Math.floor(c),need(q),id===t,q.k==='beast'])}
const act=()=>run?run.q:hold?hold.q:null;
export function goal(){const q=tracked();if(!q)return null;const p=G.p,near=l=>l.sort((a,b)=>hyp(a[0]-p.x,a[1]-p.z)-hyp(b[0]-p.x,b[1]-p.z))[0];if(q.k==='beast'||q.k==='hold')return spotOf(q,G.S.tr)[0];if(q.k==='race')return near(spotOf(q,G.S.tr).filter((_,i)=>!run||run.q!==q||!run.o[i]));
 const e=G.foes.filter(e=>!e.dead&&e.k===q.m).map(e=>[e.x,e.z]);if(e.length&&G.region===q.r)return near(e);const s=W.spawns.filter(s=>s.r===q.r&&!s.boss&&!s.done).map(s=>[s.x,s.z]);return near(s.length?s:W.spawns.filter(s=>s.r===q.r&&!s.boss).map(s=>[s.x,s.z]))}
function add(id,q,n=1){const o=id[0]==='s'?sd(+id.slice(1)):q,f=q.b?'c':'k',a=o[f];o[f]=Math.min(need(q),a+n);if(o[f]>=need(q))win(id,q);else if(Math.floor(o[f])!==Math.floor(a))G.ui.quest()}
function win(id,q){const s=G.S,i=+id.slice(1),c=pay(q),lv=lvOf(q);s.coin+=c;X.xp(Math.round(X.need(s.lv)*(q.b?.16:.3)));if(id[0]==='s')sd(i).d=1;else{s.bn[i]=bounty();s.bd++}if(s.tr===id)s.tr=null;
 let g='';if(!q.b||s.bd%3===0){const it=makeItem(G.hero,lv,q.k==='beast'?2:1);if(s.inv.length>=30)X.drop({t:'item',it},G.p);else X.item(it);g=it.n}else{s.pot.hp++;s.pot.mp++;g='2 potions'}
 A.play('victory',.8);if(!q.b)X.after(.7,()=>A.voice('done'));const p=G.p;F.ring(p.x,p.z,[1,.8,.3],9,.8);for(let j=0;j<26;j++)F.glow.add({x:p.x+rr(-1.4,1.4),y:rr(0,2),z:p.z+rr(-1.4,1.4),vx:0,vy:rr(3,9),vz:0,w:.42,c:[1,.8,.35],l:rr(.6,1.4),thru:1});G.ui.side(q.b?'Bounty complete':'Side mission complete',title(q),c,g);X.save();G.ui.quest()}
export function kill(e){if(e.sid){const q=get(e.sid);if(q&&q===e.sq)return add(e.sid,q)}if(e.boss)return;for(const [id,q] of open(G.region)){if(q.m!==e.k||q.k==='beast')continue;if(q.k==='hunt')add(id,q);else if(q.k==='gather'&&(R()<.7||(q.dry=(q.dry||0)+1)>1)){q.dry=0;X.text(e.x,e.h+.9,e.z,'+1 '+q.it,'#ffe2a0',1);A.play('coins',.35,1.5);add(id,q)}}}
// ---- things in the world
let run=null,hold=null,lamps=new Map(),T=0;
function clear(){for(const l of lamps.values()){const i=W.torches.indexOf(l);if(i>=0)W.torches.splice(i,1)}lamps.clear()}
function lamp(k,x,z,c,on){const l=lamps.get(k);if(on&&!l){const o={x,z,y:2.4,c,r:10,q:1};lamps.set(k,o);W.torches.push(o)}else if(!on&&l){lamps.delete(k);const i=W.torches.indexOf(l);if(i>=0)W.torches.splice(i,1)}}
export function sideTick(dt){const p=G.p;if(!p||!G.S.sd)return;T-=dt;const beat=T<0;if(beat)T=.8;const seen=new Set();
 if(G.region>0&&!G.S.vis[G.region])G.S.vis[G.region]=1;
 for(const [id,q] of G.region>0?open(G.region):[]){if(q.k==='hunt'||q.k==='gather')continue;const P=spotOf(q,id);
  if(q.k==='beast'){const [x,z]=P[0],d=hyp(x-p.x,z-p.z);if(d<44&&X.ready([q.m])&&d<24&&!p.dead&&!G.foes.some(e=>e.sid&&!e.gone&&(e.sid===id||!e.dead))){const [x0,z0]=d>7?[x,z]:free(x+(p.x<x?9:-9),z),e=X.spawn(q.m,x0,z0,lvOf(q),{elite:1,big:1});e.sid=id;e.sq=q;e.nm=q.nm;e.hp=e.max=Math.round(e.max*(q.b?1.7:2.2))}
   const e=G.foes.find(e=>e.sid===id);if(e&&e.agro&&!e.cry){e.cry=1;A.syn('roar');G.shake=.5;G.ui.beast(q.nm,q.b?'Bounty':'Side mission')}
   if(d<34&&beat)F.floor.add({x,y:.07,z,w:3,gw:1.4,t:F.FX.RING,c:[1,.15,.08],l:1.3,a:.4})}
  if(q.k==='hold'){const [x,z]=P[0],d=hyp(x-p.x,z-p.z),r=6.5,inn=d<r&&!p.dead;if(d<36){seen.add(id);lamp(id,x,z,[1,.62,.2],true);if(beat){F.floor.add({x,y:.075,z,w:r*2,t:F.FX.RING,c:inn?[1,.8,.3]:[.75,.42,.14],l:1.25,a:inn?.8:.5})}
    if(R()<dt*14){const a=R()*6.283;F.glow.add({x:x+Math.cos(a)*r,y:.1,z:z+Math.sin(a)*r,vx:0,vy:rr(1,inn?5:2.4),vz:0,w:.3,c:[1,.65,.2],l:1,thru:1})}}
   if(inn){if(!hold||hold.q!==q){hold={q,w:.6};G.ui.beast(q.t,'Stay inside the ring')}hold.w-=dt;if(hold.w<0){hold.w=4.6;const n=G.foes.filter(e=>!e.dead&&e.agro).length;if(n<8&&X.ready([...new Set(REG[q.r].m)]))for(let i=0;i<3;i++){const a=R()*6.283,u=x+Math.cos(a)*9.5,v=z+Math.sin(a)*9.5;if(!W.walk(u,v))continue;F.boom(u,v,[.5,.1,.2],1.6);const e=X.spawn(pick(REG[q.r].m),u,v,lvOf(q)-1);e.agro=1;e.min=1}}add(id,q,dt)}
   else if(hold&&hold.q===q)hold=null}
  if(q.k==='race'){P.forEach(([x,z],i)=>{const got=run&&run.q===q&&run.o[i],d=hyp(x-p.x,z-p.z),k=id+i;if(got||d>40)return;seen.add(k);lamp(k,x,z,[.45,.8,1],true);const y=1.7+Math.sin(G.time*2.4+i)*.3;if(R()<dt*26)F.glow.add({x:x+rr(-.3,.3),y:y+rr(-.3,.3),z:z+rr(-.3,.3),vx:rr(-.6,.6),vy:rr(-.2,1.4),vz:rr(-.6,.6),w:rr(.3,.9),c:[.4,.8,1],l:.8,thru:1});if((lampT[k]=(lampT[k]||0)-dt)<0){lampT[k]=.24;F.glow.add({x,y,z,w:1.9,t:F.FX.FLARE,c:[.5,.85,1],l:.36,thru:1})}if(beat)F.floor.add({x,y:.07,z,w:1.4,gw:2,t:F.FX.RING,c:[.4,.8,1],l:1.1,a:.6});
    if(d<2.2&&!p.dead){if(!run||run.q!==q){run={q,id,o:[],t:q.n};G.ui.beast(q.t,'Touch all four lights before the time is over')}run.o[i]=1;F.ring(x,z,[.4,.8,1],7,.6);F.burst(x,1.6,z,[.5,.85,1],26,8);A.syn('heal');A.play('power',.6,1.2);add(id,q)}})}}
 if(run){run.t-=dt;const w=Math.ceil(run.t);if(w!==run.w){run.w=w;G.ui.quest()}const o=get(run.id);if(o!==run.q)run=null;else if(run.t<0||p.dead){sd(+run.id.slice(1)).k=0;run=null;X.say('The lights went out. Touch one to try again.','bad');G.ui.quest()}}
 for(const k of [...lamps.keys()])if(!seen.has(k))lamp(k,0,0,0,false)}
const lampT={};
export function spots(){return open().filter(([,q])=>q.k!=='hunt'&&q.k!=='gather').flatMap(([id,q])=>spotOf(q,id).filter((_,i)=>!run||run.q!==q||!run.o[i]).map(([x,z])=>[x,z,'#ff9a3d']))}
// the followed hunt: its monsters come more often
export const want=r=>{const q=tracked();return q&&q.r===r&&(q.k==='hunt'||q.k==='gather')?q.m:null};
