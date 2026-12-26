// The Ring of Trials: wave after wave in one hall. Between two waves every hero chooses one of three blessings, so no run is like
// the last one. Alone or with friends; the phone that opened the room runs the monsters. Only the record stays.
import * as F from './fx.js';
import * as W from './world.js';
import * as A from './audio.js';
import {ROOMS,REG} from './data.js';
let G,X;const R=Math.random,hyp=Math.hypot,rr=(a,b)=>a+R()*(b-a);
export const init=(g,x)=>{G=g;X=x};
export const BLESS=[
 {id:'might',n:'Strong Arm',d:'20% more damage',i:'yohann2'},{id:'life',n:'Big Heart',d:'25% more life, and all wounds close',i:'hp'},{id:'crit',n:'Sharp Eye',d:'12% more critical hits',i:'angelica2'},
 {id:'leech',n:'Red Moon',d:'Every blow gives back a little life',i:'ring3'},{id:'spd',n:'Wind Feet',d:'10% faster, and you can roll more often',i:'boots2'},{id:'mana',n:'Deep Well',d:'Mana comes back twice as fast',i:'mp'},
 {id:'def',n:'Stone Skin',d:'Enemies hurt you 15% less',i:'helm2'},{id:'bolt',n:'Storm Hand',d:'Every fifth blow calls lightning',i:'amulet2'},{id:'fire',n:'Ember Steps',d:'A roll leaves fire behind',i:'zaina2'},
 {id:'cold',n:'Cold Blade',d:'Your blows slow the enemy',i:'gloves2'},{id:'spirit',n:'Moon Child',d:'The spirit fills twice as fast',i:'amulet3'},{id:'swift',n:'Quick Mind',d:'Skills return 18% sooner',i:'ring2'}];
const room=()=>ROOMS.find(o=>o[6]==='kapre'),C=()=>{const o=room();return{x:o[0],z:o[1],r:Math.min(o[2],o[3])-1}};
// what walks in: weaker ones first. Every fifth wave a king comes
const POOL=[['tiyanak','bangkay'],['aswang','bangkay'],['kalansay','tiyanak'],['whitelady','kalansay'],['sigbin','busaw'],['tiktik','aswang'],['siyokoy','sigbin'],['santelmo','kapre'],['nuno','centaur'],['bungisngis','busaw'],['pugot','tiktik'],['manananggal','batibat']],
 KINGS=['kapre','tikbalang','bellman','whitelady','needle','centaur','suneater','laugher','pugot','nameless','sarangay','hunger'];
export const on=()=>G&&G.ar,open=()=>!!(G.S&&G.S.ms[0]&&G.S.ms[0].d);
const guest=()=>G.co&&G.co.guest,heroes=()=>[G.p,...(G.co?G.co.pups.map(x=>x.p).filter(Boolean):[])],live=()=>G.foes.filter(e=>!e.dead&&e.arena).length;
const kinds=w=>w%5===0?[KINGS[(w/5-1)%KINGS.length],POOL[(w/5)%POOL.length][0]]:POOL[Math.min(POOL.length-1,w<14?(w-1)*.8|0:R()*POOL.length|0)];
export function start(){const c=C();G.ar={...c,w:0,ph:'rest',t:3,q:[],ks:kinds(1),lv:Math.round(X.lv())};G.bl={};G.bn=0;X.clear();enter();if(G.co&&G.co.host)G.co.all('ar',news(1))}
function enter(){const c=C(),a=(G.co?G.co.id:1)*1.571;X.wear();G.p.hp=G.p.st.max;G.p.mp=G.p.st.mp;X.goTo(c.x+Math.cos(a)*3,c.z+Math.sin(a)*3);G.ui.quest();G.ui.beast('The Ring of Trials','How many waves can you stand?');A.play('organ',.5)}
export const news=go=>({w:G.ar.w,ph:G.ar.ph,l:G.ar.q.length+live(),go:go?1:0});
// a friend follows the host
export function hear(o){if(!o)return finish(0);if(Number.isFinite(o.end))return finish(o.end);const nu=!G.ar;if(nu)G.ar={...C(),q:[],t:0};const p=G.ar.ph,w=G.ar.w;Object.assign(G.ar,{w:o.w|0,ph:o.ph==='rest'?'rest':'fight',l:o.l|0});if(nu){G.bl={};G.bn=0;enter()}
 if(p!==G.ar.ph||w!==G.ar.w){if(G.ar.ph==='fight')G.ui.beast('Wave '+G.ar.w,G.ar.w%5===0?'A king comes':'');else if(!nu)cleared(G.ar.w)}G.ui.quest()}
function cleared(w){const c=Math.round((30+w*14)*(1+G.S.lv*.12));G.S.coin+=c;G.ar.pay=(G.ar.pay||0)+c;if(w%5===0)X.gift(w);A.play('victory',.6);const p=G.p;if(!p.dead)X.heal(p.st.max*.3);
 // three different blessings to choose from
 const l=[...BLESS].sort(()=>R()-.5).slice(0,3);G.ui.bless(l,w);X.save()}
export function pick(b){G.bl[b.id]=(G.bl[b.id]||0)+1;G.bn++;const o=G.p.st.max;X.stats();if(b.id==='life')G.p.hp=G.p.st.max;else G.p.hp+=G.p.st.max-o;F.ring(G.p.x,G.p.z,[1,.8,.35],7,.8);A.play('power',.8)}
export const mod=o=>{const b=G.bl;if(!b)return;const n=k=>b[k]||0;o.dmg*=1+.2*n('might');o.max=o.hp=o.hp*(1+.25*n('life'));o.crit=Math.min(75,o.crit+12*n('crit'));o.leech=Math.min(15,o.leech+2.5*n('leech'));o.spd=Math.min(55,o.spd+10*n('spd'));o.mreg*=1+n('mana');o.red=1-(1-o.red)*Math.pow(.85,n('def'))};
export const has=k=>G.bl&&G.bl[k]||0;
export function tick(dt){const a=G.ar;if(!a)return;const p=G.p;
 // the ring of light nobody leaves
 for(const e of [p])if(!e.dead){const d=hyp(e.x-a.x,e.z-a.z);if(d>a.r){e.x=a.x+(e.x-a.x)/d*a.r;e.z=a.z+(e.z-a.z)/d*a.r}}
 if((a.rt=(a.rt||0)-dt)<0){a.rt=1;F.floor.add({x:a.x,y:.08,z:a.z,w:a.r*2.16,t:F.FX.RING,c:a.ph==='rest'?[.4,.8,1]:[1,.35,.15],l:1.25,a:.5})}
 if(guest())return;if(a.ph==='rest'){const t0=Math.ceil(a.t);a.t-=dt;if(a.t<=3&&Math.ceil(a.t)!==t0)A.play('click',.4);if(a.t<=0&&X.ready([...new Set(a.ks)]))wave()}
 else{const cap=(G.quality?9:7)+(G.co?G.co.pups.length*2:0);if(a.q.length&&live()<cap&&(a.st=(a.st||0)-dt)<0){a.st=.32;const [k,boss,el]=a.q.shift(),q=rr(0,6.28),r=boss?0:a.r*.86,x=a.x+Math.cos(q)*r,z=a.z+Math.sin(q)*r,[u,v]=W.walk(x,z)?[x,z]:[a.x,a.z];F.boom(u,v,[.5,.1,.8],boss?4:1.6);const e=X.spawn(k,u,v,Math.max(1,Math.round(a.lv-1+a.w*.55)),boss?{boss:1}:{elite:el});e.arena=1;e.agro=1;if(boss){e.hp=e.max=Math.round(e.max*.42);X.wake(e)}else e.min=1}
  if(!a.q.length&&!live()){a.ph='rest';a.t=G.co?11:7;a.ks=kinds(a.w+1);X.ready([...new Set(a.ks)]);cleared(a.w)}}
 if(G.co&&G.co.host){const k=JSON.stringify(news());if(k!==a.k){a.k=k;G.co.all('ar',news())}}if((a.l=a.q.length+live())!==a.l0){a.l0=a.l;G.ui.quest()}
 if(heroes().every(h=>h.dead)){a.down=(a.down||0)+dt;if(a.down>1.6)finish(a.w)}else a.down=0}
function wave(){const a=G.ar,[k,m]=a.ks,n=Math.round(5+a.w*1.15+(G.co?G.co.pups.length*3:0));a.w++;a.ph='fight';a.q=[];if(a.w%5===0){a.q.push([k,1]);for(let i=0;i<Math.min(8,n*.4);i++)a.q.push([m])}else for(let i=0;i<Math.min(34,n);i++)a.q.push([a.ks[R()*a.ks.length|0],0,a.w>3&&R()<.07+a.w*.006]);G.ui.beast('Wave '+a.w,a.w%5===0?'A king comes':'');A.syn('roar')}
// it is over: fallen, or stopped by hand
export function finish(w){const a=G.ar;if(!a)return;w=w||a.w;if(G.co&&G.co.host)G.co.all('ar',{end:w});const done=Math.max(0,a.ph==='rest'?w:w-1),best=G.S.ar||0,rec=done>best;if(rec)G.S.ar=done;const bl=G.bl,pay=a.pay||0;G.ar=null;G.bl=null;if(!guest())X.clear();X.stats();X.home();X.save();G.ui.quest();G.ui.arena({w:done,best:Math.max(best,done),rec,pay,bl})}
export const line=()=>G.ar&&{t:'The Ring of Trials',s:G.ar.ph==='rest'?(G.ar.w?'Wave '+(G.ar.w+1)+' comes soon':'Get ready'):`Wave ${G.ar.w}, ${G.ar.l||0} left`,b:G.S.ar||0};
