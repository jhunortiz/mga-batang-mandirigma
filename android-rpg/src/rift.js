// Moon Rifts: after the last book the moon tears open. Behind it wait broken pieces of the thirteen lands, never the same twice: other
// places, other enemies, another light, other omens and another king. Who beats the king before the moon sets may go one level deeper.
// There is no last level. Alone or with friends; the phone that opened the room runs the monsters and tells the others what it sees.
import * as F from './fx.js';
import * as W from './world.js';
import * as A from './audio.js';
import {ROOMS} from './data.js';
let G,X;const R=Math.random,hyp=Math.hypot,rr=(a,b)=>a+R()*(b-a),any=l=>l[R()*l.length|0],num=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;
export const init=(g,x)=>{G=g;X=x};
export const TIME=300,HALLS=4;
// monsters that belong together, and the kings that may wait at the end
const PACKS=[['tiyanak','bangkay','aswang'],['kalansay','whitelady','bangkay'],['sigbin','busaw','tiktik'],['siyokoy','sigbin','bangkay'],['santelmo','kapre','sigbin'],['nuno','centaur','busaw'],['bungisngis','aswang','tiyanak'],['pugot','kalansay','tiktik'],['manananggal','batibat','whitelady'],['tikbalang','aswang','kalansay']];
const KINGS=['kapre','tikbalang','bellman','whitelady','needle','centaur','suneater','laugher','pugot','nameless','sarangay','siyokoy','manananggal'];
// the light of the rift: what is added to the light and to the mist of the land
export const SKY=[['Red Moon',[.12,-.04,-.03],[.10,.0,.02]],['Blue Moon',[-.05,.02,.14],[.0,.03,.12]],['Green Moon',[-.04,.10,-.02],[.01,.09,.03]],['Violet Moon',[.06,-.03,.14],[.06,.0,.12]],['Golden Moon',[.14,.08,-.05],[.09,.06,.0]],['Dead Moon',[-.10,-.10,-.06],[-.01,-.01,.01]]];
// omens: what is different this time. The first ones are bad, the last ones are good
export const OMEN=[
 {id:'swift',n:'Hungry Pack',d:'Enemies run 20% faster.'},{id:'stout',n:'Thick Hide',d:'Enemies have 35% more life.'},{id:'burst',n:'Bad Blood',d:'The dead burst. Step away from them.'},
 {id:'fire',n:'Falling Moonstone',d:'Stones fall from the sky. Watch the red rings.'},{id:'cruel',n:'Sharp Claws',d:'Enemies hit harder, but have less life.'},{id:'elite',n:'Proud Blood',d:'Many more elite enemies.'},
 {id:'soul',n:'Restless Spirit',d:'Your spirit fills twice as fast.',good:1},{id:'rich',n:'Drowned Treasure',d:'Twice as many coins at the end.',good:1},{id:'calm',n:'Slow Moon',d:'You have one more minute.',good:1}];
export const has=k=>!!(G&&G.ar&&G.ar.rf&&G.ar.om.includes(k));
export const best=()=>(G.S.rift&&G.S.rift.b)||0;
const guest=()=>G.co&&G.co.guest,heroes=()=>[G.p,...(G.co?G.co.pups.map(x=>x.p).filter(Boolean):[])],pals=()=>G.co?G.co.pups.length:0,live=()=>G.foes.filter(e=>!e.dead&&e.arena);
const room=i=>ROOMS[i],size=o=>[o[2]-1.2,o[3]-1.2];
// ---------- opening ----------
function plan(L){const l=ROOMS.map((o,i)=>i).filter(i=>{const o=room(i);return o[4]>0&&Math.min(o[2],o[3])>=10&&o[6]!=='shrine'}),s=[],used=new Set();
 while(s.length<HALLS){const i=any(l),g=room(i)[4];if(s.includes(i)||used.has(g))continue;used.add(g);s.push(i)}
 const big=l.filter(i=>Math.min(room(i)[2],room(i)[3])>=13&&!s.includes(i));s.push(any(big));
 // what must be done in each hall
 const md=[];for(let i=0;i<HALLS;i++){const c=['horde','hunt','shards'].filter(m=>m!==md[i-1]&&(i||m!=='shards'));md.push(any(c))}md.push('king');
 const bad=[...OMEN].filter(o=>!o.good).sort(()=>R()-.5).slice(0,Math.min(3,L<3?0:L<8?1:L<16?2:3)),good=R()<.65?[any(OMEN.filter(o=>o.good))]:[];
 return{rooms:s,md,om:[...bad,...good].map(o=>o.id),pk:Array.from({length:HALLS},()=>R()*PACKS.length|0),king:any(KINGS),sky:R()*SKY.length|0}}
export function start(L){L=Math.max(1,Math.min(best()+1,L|0));const q=plan(L);G.ar={rf:1,L,...q,st:-1,ph:'open',w8:.4,T:TIME+(q.om.includes('calm')?60:0),t:0,lv:Math.max(1,Math.round(X.lv())+1),q:[],n:0,k:0,sh:[]};G.ar.t=G.ar.T;G.bl=null;X.clear();X.fresh();if(G.co&&G.co.host)G.co.all('ar',news());hall(0);greet()}
const greet=()=>{const a=G.ar,o=a.om.map(k=>OMEN.find(q=>q.id===k)).filter(Boolean);G.ui.beast('Moon Rift '+a.L,SKY[a.sky][0]+(o.length?': '+o.map(q=>q.n).join(', '):''));A.play('organ',.5);A.syn('portal')};
function place(){const a=G.ar,o=room(a.rooms[a.st]);a.x=o[0];a.z=o[1];[a.rx,a.rz]=size(o)}
function hall(i){const a=G.ar;a.st=i;place();const p=G.p,k=(G.co?G.co.id:1)*1.571,x=a.x+Math.cos(k)*2,z=a.z+Math.sin(k)*2;if(p.dead)X.up();X.goTo(...(W.walk(x,z)?[x,z]:[a.x,a.z]));F.ring(p.x,p.z,[.6,.7,1],9,.8);a.sh=[];a.ph='fight';a.w8=1.6;a.n=a.k=0;a.q=[];if(guest())return;
 const m=a.md[i],P=PACKS[a.pk[i]]||PACKS[0],more=pals()*5,cnt=Math.min(38,15+Math.round(a.L*.45)+more),el=has('elite')?.22:.05+Math.min(.12,a.L*.006);
 a.ks=m==='king'?[a.king,any(PACKS)[0]]:P;X.load([...a.ks]);
 if(m==='king'){a.q.push([a.king,1]);a.n=1}else if(m==='hunt'){a.n=3+(pals()>1?1:0);for(let j=0;j<a.n;j++)a.q.push([any(P),0,1]);for(let j=0;j<cnt*.45;j++)a.q.push([any(P),0,0])}
 else if(m==='shards'){a.n=5+pals();for(let j=0;j<a.n;j++){let x,z,n=0;do{const u=j/a.n*6.283+rr(-.4,.4),r=rr(.5,.88);x=a.x+Math.cos(u)*a.rx*r;z=a.z+Math.sin(u)*a.rz*r}while(!W.walk(x,z)&&n++<20);a.sh.push([Math.round(x*10)/10,Math.round(z*10)/10])}for(let j=0;j<9+more;j++)a.q.push([any(P),0,R()<el])}
 else{a.n=cnt;for(let j=0;j<cnt;j++)a.q.push([any(P),0,R()<el])}
 tell()}
// ---------- what the friends must know ----------
export const news=()=>{const a=G.ar;return{rf:1,L:a.L,rooms:a.rooms,md:a.md,om:a.om,king:a.king,sky:a.sky,st:a.st,ph:a.ph,T:a.T,t:Math.round(a.t),n:a.n,k:a.k,sh:a.sh,late:a.late?1:0}};
function tell(){if(G.co&&G.co.host)G.co.all('ar',news());G.ui.quest()}
const ints=(l,n,m)=>Array.isArray(l)?l.slice(0,n).map(v=>num(v,0,m,0)|0):[];
export function hear(o){if(o.end!==undefined)return finish(o.end?1:0,num(o.tm,0,9999,0),o.dn?1:0);const nu=!G.ar;if(nu){X.fresh();G.ar={rf:1,q:[],st:-1};G.bl=null}const a=G.ar,s0=a.st,p0=a.ph;
 a.L=num(o.L,1,9999,1)|0;a.rooms=ints(o.rooms,HALLS+1,ROOMS.length-1);a.md=(Array.isArray(o.md)?o.md:[]).slice(0,HALLS+1).map(m=>['horde','hunt','shards','king'].includes(m)?m:'horde');a.om=(Array.isArray(o.om)?o.om:[]).filter(k=>OMEN.some(q=>q.id===k)).slice(0,4);a.king=KINGS.includes(o.king)?o.king:KINGS[0];a.sky=num(o.sky,0,SKY.length-1,0)|0;a.T=num(o.T,1,999,TIME);a.t=num(o.t,-9999,999,0);
 const st=num(o.st,0,HALLS,0)|0;if(!a.rooms.length)return;if(st!==s0)hall(st);a.ph=o.ph==='gate'?'gate':'fight';a.n=num(o.n,0,99,0);a.k=num(o.k,0,99,0);a.late=o.late?1:0;a.sh=(Array.isArray(o.sh)?o.sh:[]).slice(0,12).filter(s=>Array.isArray(s)&&Number.isFinite(s[0]+s[1]));if(nu)greet();else if(p0!==a.ph&&a.ph==='gate')opened();G.ui.quest()}
// ---------- a hall is won ----------
function opened(){const a=G.ar;A.play('victory',.6);A.syn('portal');if(!G.p.dead)X.heal(G.p.st.max*.25);X.say(a.st===HALLS-1?'The last gate opens. The king is waiting':'The next gate opens','leg');for(let i=0;i<3;i++)X.after(i*.3,()=>F.ring(a.x,a.z,[.6,.75,1],9,.8))}
function won(){const a=G.ar;a.ph='gate';a.w8=2.8;a.q=[];for(const e of live()){e.hp=0;X.die(e)}opened();tell()}
// what an enemy of this level is like
function bring(k,boss,el){const a=G.ar,q=rr(0,6.28),r=boss?.1:.9,x=a.x+Math.cos(q)*a.rx*r,z=a.z+Math.sin(q)*a.rz*r,[u,v]=W.walk(x,z)?[x,z]:[a.x,a.z];F.boom(u,v,boss?[1,.2,.2]:[.35,.4,1],boss?4:1.6);const e=X.spawn(k,u,v,a.lv,boss?{boss:1}:{elite:el?1:0}),h=Math.pow(1.1,a.L-1)*(has('stout')?1.35:1)*(has('cruel')?.8:1)*(boss?.5:.82);
 e.arena=1;e.agro=1;e.hp=e.max=Math.max(1,Math.round(e.max*h));e.dmg*=Math.pow(1.05,a.L-1)*(has('cruel')?1.3:1);if(has('swift'))e.sp*=1.2;if(el&&a.md[a.st]==='hunt')e.prey=1;if(boss){X.wake(e);e.rk=1}else e.min=1}
export function died(e){const a=G.ar;if(!a||!a.rf||guest())return;if(has('burst')&&!e.boss&&a.ph==='fight'){const x=e.x,z=e.z;F.floor.add({x,y:.09,z,w:5.4,t:F.FX.RING,c:[1,.15,.1],l:.75,a:.8});X.after(.75,()=>{F.boom(x,z,[1,.12,.08],2.7);A.play('gore',.6,.8);X.strike(x,z,2.6,X.base()*1.1)})}
 if(a.ph!=='fight')return;const m=a.md[a.st];if(m==='horde')a.k++;else if(m==='hunt'&&e.prey)a.k++;else if(m==='king'&&e.rk)a.k=1;else return;tell()}
// ---------- every moment ----------
let moon=0;
export function tick(dt){const a=G.ar,p=G.p;a.t-=dt;
 // nobody leaves the hall: past the edge there is only the night
 if(!p.dead){const u=(p.x-a.x)/a.rx,v=(p.z-a.z)/a.rz,d=hyp(u,v);if(d>1){p.x=a.x+u/d*a.rx;p.z=a.z+v/d*a.rz}}
 if((a.rt=(a.rt||0)-dt)<0){a.rt=1;for(let i=0;i<22;i++){const q=i/22*6.283+a.t*.1;F.glow.add({x:a.x+Math.cos(q)*a.rx*1.03,y:.2,z:a.z+Math.sin(q)*a.rz*1.03,vx:0,vy:rr(.6,1.5),vz:0,w:.5,c:[.5,.6,1],l:1.3,a:.7})}
  for(const s of a.sh)if(!s[2]){F.floor.add({x:s[0],y:.08,z:s[1],w:2.8,t:F.FX.RUNE,c:[.6,.8,1],l:1.25,a:.75,vr:.8});F.glow.add({x:s[0],y:1.5,z:s[1],w:1.7,h:3.4,c:[.6,.8,1],l:1.25,a:.8});F.glow.add({x:s[0],y:1.5,z:s[1],w:.9,t:F.FX.FLARE,c:[1,1,1],l:1.2,r:R()*3})}
  if(a.ph==='gate')F.floor.add({x:a.x,y:.09,z:a.z,w:6,t:F.FX.SWIRL,c:[.55,.7,1],l:1.3,a:.9,vr:3})}
 // stones of the moon: each phone drops its own, near its own hero
 if(has('fire')&&a.ph==='fight'&&!p.dead&&(moon-=dt)<0){moon=rr(2.6,4.2);for(let i=0;i<2;i++){const x=p.x+rr(-1,1)*(i?5:1.2),z=p.z+rr(-1,1)*(i?5:1.2);F.floor.add({x,y:.09,z,w:4.6,t:F.FX.RING,c:[1,.2,.12],l:1.15,a:.95});X.after(.95,()=>F.glow.add({x:x+2.6,y:11,z:z-2.6,vx:-14,vy:-58,vz:14,w:2.6,h:1.4,st:.035,t:1,c:[.7,.8,1],l:.2,thru:1}));X.after(1.15,()=>{F.boom(x,z,[.6,.7,1],2.3);A.syn('meteor');if(G.ar&&!p.dead&&hyp(p.x-x,p.z-z)<2.2)X.hurt(X.base()*1.2)})}}
 const s=Math.ceil(a.t);if(s!==a.s0){a.s0=s;if(s===60)X.say('One minute until the moon sets','bad');if(s<=10&&s>0)A.play('click',.5);if(s===0){a.late=1;X.say('The moon has set. Finish the king for a smaller reward','bad');A.play('organ',.5,.8)}G.ui.rift()}
 // who falls gets up again after a moment, but the moon does not wait
 if(p.dead&&!(G.co&&G.co.pups.some(x=>x.p&&!x.p.dead))){a.dn=(a.dn||0)+dt;if(a.dn>2.6){a.dn=0;if(!guest()){a.t-=20;X.say('You lost 20 seconds','bad')}X.up();const z=a.z;X.goTo(a.x,z)}}else a.dn=0;
 if(guest())return;
 if((a.nt=(a.nt||0)-dt)<0){a.nt=4;if(G.co&&G.co.host)G.co.all('ar',news())}
 if(a.ph==='gate'){if((a.w8-=dt)<0)hall(a.st+1);return}
 if((a.w8-=dt)>0)return;const m=a.md[a.st];
 const cap=(G.quality?9:7)+pals()*2;if(a.q.length&&live().length<cap&&(a.sp=(a.sp||0)-dt)<0&&X.ready([...new Set(a.ks)])){a.sp=m==='king'?.8:.26;bring(...a.q.shift())}
 if(m==='shards'){let got=0;for(const s of a.sh)if(!s[2]&&heroes().some(h=>!h.dead&&hyp(h.x-s[0],h.z-s[1])<1.9)){s[2]=1;a.k++;got=1;F.burst(s[0],1.4,s[1],[.6,.8,1],26,9);F.ring(s[0],s[1],[.7,.85,1],5,.5);A.syn('orb')}if(got)tell();if(!a.q.length&&live().length<3)for(let j=0;j<4;j++)a.q.push([any(a.ks),0,0])}
 if(m==='king'&&a.k<1&&!a.q.length&&live().length<3&&(a.hp2=(a.hp2||0)+dt)>9){a.hp2=0;for(let j=0;j<3+pals();j++)a.q.push([a.ks[1],0,0])}
 if(a.n&&a.k>=a.n){if(m==='king'){a.ph='end';const tm=Math.round(a.T-a.t);for(const e of live()){e.hp=0;X.die(e)}X.after(2.2,()=>finish(a.t>0?1:0,tm,1))}else won()}}
// ---------- the end ----------
// win 1 = in time, 0 = too late or given up; done = the king is dead
export function finish(win,tm=0,done=win){const a=G.ar;if(!a||!a.rf)return;if(!guest()&&G.co&&G.co.host)G.co.all('ar',{rf:1,end:win?1:0,tm,dn:done?1:0});const S=G.S,r=S.rift=S.rift||{b:0,t:{}},L=a.L;let rec=0;
 if(win){if(L>r.b){r.b=L;rec=1}if(!r.t[L]||tm<r.t[L]){r.t[L]=tm;if(!rec)rec=2}const k=Object.keys(r.t).map(Number).sort((x,y)=>y-x);for(const q of k.slice(12))delete r.t[q]}
 const pay=done?Math.round((180+L*55)*(1+S.lv*.1)*(win?1:.4)*(a.om.includes('rich')?2:1)):0,o={L,win,done,tm,rec,best:r.b,pay};G.ar=null;if(!guest())X.clear();S.coin+=pay;X.home();o.items=done?X.prize(L,win):[];X.save();G.ui.quest();G.ui.riftEnd(o)}
export const clock=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+String(s%60).padStart(2,'0')};
export const line=()=>{const a=G.ar;if(!a||!a.rf)return null;const m=a.md[a.st],s=a.ph==='gate'?'The gate is open':m==='horde'?'Defeat the enemies':m==='hunt'?'Hunt the marked ones':m==='shards'?'Gather the moon shards':'Defeat the king';return{t:'Moon Rift '+a.L,s:s+(a.ph==='gate'||m==='king'?'':` ${Math.min(a.k,a.n)}/${a.n}`),b:`Hall ${a.st+1} of ${HALLS+1}`,rf:1,late:a.t<=0}};
