// Playing together: up to four phones in one room, joined with a six-digit code. The phone that opens the room is the host:
// it runs the monsters and the story. The others send what their hero does and show what the host tells them.
// The phones talk to each other directly (WebRTC). PeerJS and its free public server only introduce them.
import {Peer} from 'peerjs';
import * as Gm from './game.js';
import * as W from './world.js';
import {lane,sendMe,sendAll,sendFoes} from './fastlane.js';
import {HEROES,PETS,SLOTS,MISSION} from './data.js';
const {G}=Gm,VER=4,PRE='mbm-forgotten-children-',MAX=4,ST=['idle','wind','hit','hurt'];
export const SEAT=['#ffd35c','#5fd0ff','#ff8ad8','#9dff7a'];
const num=(v,a,b,d=0)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d,hyp=Math.hypot;
const pack=m=>JSON.stringify(m,(k,v)=>typeof v==='number'&&v%1?Math.round(v*100)/100:v);
const send=(c,...m)=>{if(c&&c.open)try{c.send(pack(m))}catch(e){}};
const busy=c=>c&&c.dataChannel&&c.dataChannel.bufferedAmount>60000;
// ---------- what a hero looks like to the others ----------
const profile=()=>({h:G.hero.id,lv:G.S.lv,eq:Object.fromEntries(SLOTS.map(k=>[k,G.S.eq[k]]).filter(x=>x[1])),sk:G.S.sk,vig:G.S.vig||0,pet:G.S.pet,pets:G.S.pet?{[G.S.pet]:G.S.pets[G.S.pet]}:{}});
// everything that comes over the wire is checked before it is used
const plain=(o,d=0)=>{const r={};if(o&&typeof o==='object')for(const k of Object.keys(o).slice(0,16)){const v=o[k];if(!/^\w{1,12}$/.test(k)||k==='__proto__')continue;if(Number.isFinite(v))r[k]=num(v,-1e5,1e5);else if(typeof v==='string'&&/^[\w ,'-]{0,40}$/.test(v))r[k]=v;else if(v&&typeof v==='object'&&d<1)r[k]=plain(v,d+1)}return r};
function person(o){const hero=o&&HEROES.find(h=>h.id===o.h);if(!hero)return null;const eq={},sk=[0,1,2,3,4,5,6].map(i=>num(o.sk&&o.sk[i],1,8,1)|0);for(const k of SLOTS)if(o.eq&&o.eq[k]){const it=plain(o.eq[k]);it.s=k;it.q=num(it.q,0,3)|0;it.a=it.a&&typeof it.a==='object'?it.a:{};eq[k]=it}const pet=PETS.some(p=>p.id===o.pet)?o.pet:null;
 return{hero,S:{lv:num(o.lv,1,99,1)|0,eq,sk,pet,pets:pet?{[pet]:{xp:0,...plain(o.pets&&o.pets[pet]),lv:num(o.pets&&o.pets[pet]&&o.pets[pet].lv,1,30,1)|0}}:{}}}}
const story=()=>({c:Gm.B2.snap2(),m:G.S.ms,b:Object.keys(G.S.boss).filter(k=>G.S.boss[k])});
const missions=m=>{const r={};for(let i=0;i<MISSION.length;i++){const q=m&&m[i];if(q)r[i]={k:num(q.k,0,999)|0,o:[0,1,2].map(j=>q.o&&q.o[j]?1:0),b:q.b?1:0,r:q.r?1:0,i:1,d:q.d?1:0}}return r};
// ---------- this phone's hero ----------
const mine=()=>{const p=G.p;return[p.x,p.z,p.fx,p.fz,(p.act?0:hyp(p.vx||0,p.vz||0)>.6)?1:0,p.hp/p.st.max,p.dead?1:0,p.sh>0?1:0,p.up||0,document.hidden?1:0]};
function moved(x,s){if(!Array.isArray(s)||!s.slice(0,4).every(Number.isFinite))return;x.hp=num(s[5],0,1);x.up=num(s[8],0,1);x.at={nx:s[0],nz:s[1]};x.away=!!s[9];const p=x.p;if(!p)return;mark(p,s[0],s[1]);p.ax=s[2];p.az=s[3];p.go=s[4];p.away=x.away;if(s[7]){if(!(p.sh>0)){p.sh=p.shm=1e4}}else p.sh=0;if(s[6]){if(!p.dead){p.dead=.01;p.act=null;p.orbs=0}}else if(p.dead)p.dead=0}
// how fast somebody walks, from the last two reports: between reports we walk on in the same way
const mark=(o,x,z)=>{const n=performance.now(),t=(n-(o.nt||0))/1000;if(t>.02&&t<.5&&o.nx!==undefined){const a=(x-o.nx)/t,b=(z-o.nz)/t,l=hyp(a,b);if(l<40){o.wx=(o.wx||0)*.35+a*.65;o.wz=(o.wz||0)*.35+b*.65}else o.wx=o.wz=0}else o.wx=o.wz=0;o.nt=n;o.nx=x;o.nz=z};
const seat=(id,o)=>{const q=person(o);return q&&{id,...q,hp:1,up:0,at:{nx:3,nz:7}}};
let peer=null,co=null;const talk=(s,c)=>G.ui.toast(s,c);
const stopPeer=()=>{if(peer){const p=peer;peer=null;p.removeAllListeners();p.destroy()}};
const WHY={network:'The internet connection is not working',"server-error":'The room service did not answer. Try again',"socket-error":'The internet connection is not working',"socket-closed":'The internet connection is not working',"browser-incompatible":'Update Android System WebView in the Play Store',"peer-unavailable":'There is no room with that code',full:'That room is full',version:'Everybody needs the same version of the game',slow:'The room did not answer. Check the code and the internet'};
const why=t=>WHY[t]||'The connection failed. Try again';
const options=()=>window.PEEROPT||{config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]}};
// Looks at the road between this phone and a friend before anybody waits for a room: is the room service there, how quick is the
// line, can the phones talk directly, and is there a way round when they cannot. Answers {ok, ms, direct, round}.
export async function check(){const o=options(),ice=(o.config&&o.config.iceServers)||[],t=performance.now(),r={ok:0,ms:0,direct:0,round:0};
 const p=new Peer(o);r.ok=await new Promise(f=>{setTimeout(()=>f(0),9000);p.on('open',()=>f(1));p.on('error',()=>f(0))});r.ms=Math.round(performance.now()-t);p.removeAllListeners();p.destroy();
 let pc;try{pc=new RTCPeerConnection({iceServers:ice});pc.createDataChannel('x');await new Promise(f=>{setTimeout(f,6000);pc.onicecandidate=e=>{const c=e.candidate;if(!c)return f();const k=/ typ (\w+)/.exec(c.candidate);if(k&&k[1]==='srflx')r.direct=1;if(k&&k[1]==='relay')r.round=1;if(r.direct&&r.round)f()};pc.createOffer().then(d=>pc.setLocalDescription(d)).catch(f)})}catch(e){}if(pc)pc.close();return r}
// ---------- parts that host and guest share ----------
function room(o){return co=G.co={host:false,guest:false,id:1,code:'',pups:[],ms:{},seat:SEAT,told:new Set(),dirty:0,wait:'',t:0,t2:0,key:'',
 find(id){return this.pups.find(x=>x.id===id)||null},
 lv(){return Math.round((G.S.lv+this.pups.reduce((a,x)=>a+x.S.lv,0))/(1+this.pups.length))},
 world(){},hurt(){},died(){},tell(){},ask(){},hit(){},
 me(){this.key='';},
 // tell the others when the level, the pet or the gear changed
 news(){const s=G.S,k=JSON.stringify(profile());if(k===this.key)return;const first=!this.key;this.key=k;if(!first||this.sent)this.mine();this.sent=1},
 ...o}}
function gone(x){if(!x)return;Gm.unfriend(x);co.pups=co.pups.filter(q=>q!==x);talk(x.hero.name+' left','bad');G.ui.party()}
function come(x){co.pups.push(x);Gm.friend(x).catch(e=>console.error(e));talk(x.hero.name+' joined the fight','leg');G.ui.party()}
function change(x,o){const q=person(o);if(!q)return;const hero=q.hero!==x.hero;x.S=q.S;x.hero=q.hero;if(hero&&x.p){Gm.unfriend(x);x.gone=0}Gm.friend(x).catch(e=>console.error(e));G.ui.party()}
export function leave(quiet){const c=co;if(!c)return;clearInterval(c.beat);clearTimeout(c.again);c.bye();for(const x of c.pups)Gm.unfriend(x);if(G.ar&&G.p){if(c.guest)G.ar.w=G.ar.w||0;const w=G.ar.w;co=G.co=null;if(G.ar.rf)Gm.Rf.finish(0,0,0);else Gm.Ar.finish(w)}co=G.co=null;setTimeout(stopPeer,200);
 if(c.guest&&c.inside&&G.p){Gm.clearFoes();Gm.setWorld();if(!quiet){Gm.save();if(G.p.dead)Gm.revive();Gm.goTo(3,7)}}if(!quiet){G.ui.quest();G.ui.party()}}
// ---------- host ----------
export function host(){return new Promise((ok,no)=>{let n=0;const open=()=>{stopPeer();const code=String(100000+Math.random()*900000|0),p=peer=new Peer(PRE+code,options());let up=0;const late=setTimeout(()=>{if(!up){stopPeer();no(why('network'))}},15000);
  p.on('open',()=>{if(up)return;up=1;clearTimeout(late);if(!G.p){stopPeer();return no('')}begin(code);ok(code)});
  p.on('error',e=>{if(up){if(e.type!=='peer-unavailable')console.warn('room',e.type);return}clearTimeout(late);if(e.type==='unavailable-id'&&n++<5)return open();stopPeer();no(why(e.type))});
  // the introduction server may drop us; friends who are already here do not need it
  p.on('disconnected',()=>{if(up&&peer===p)setTimeout(()=>{if(peer===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},2500)});
  p.on('connection',c=>co&&co.host?welcome(c):c.close())};open()})}
function begin(code){const all=(...m)=>{for(const x of co.pups)send(x.con,...m)},others=(x,...m)=>{for(const q of co.pups)if(q!==x)send(q.con,...m)};
 room({host:true,code,ev:[],all,others,
  world(e){if(this.pups.length&&this.ev.length<260)this.ev.push(pack(e))},
  act(...a){all('a',1,a)},
  mine(){all('j',1,profile())},
  hurt(x,v){send(x.con,'u',v)},
  died(e){for(const x of this.pups)if(x.know&&x.know.delete(e.id))send(x.con,'d',e.id,e.x,e.z)},
  tell(t,i){all('t',t,i)},
  say2(m,i){all('tl',m,i)},
  bye(){all('bye')},
  // the later books: what the host sees of people, lights and steps; sent only when it changed, eight numbers a second are enough
  moon(){const c=Gm.B2.snap2();if(!c){if(this.ck){this.ck='';all('c',null)}return}const k=pack(c[0])+pack(c[1]),f=pack(c[2]);if(k!==this.ck||f!==this.cf||this.nn%64===0){const small=k===this.ck&&this.nn%64;this.ck=k;this.cf=f;for(const x of this.pups)if(!busy(x.con)){if(small)send(x.con,'cf',c[2],c[3]);else send(x.con,'c',c)}}},
  tick(dt){this.t-=dt;this.t2-=dt;if(!this.pups.length){this.ev.length=0;return}
   if(this.t2<=0){this.t2=1;this.news()}
   if(this.dirty){this.dirty=0;all('m',story())}
   if(this.t>0)return;this.t=.062;this.nn=(this.nn||0)+1;if(this.nn%4===0)this.moon();const ev=this.ev;this.ev=[];const ps=[[1,mine()],...this.pups.map(x=>[x.id,x.raw||null])];
   for(const x of this.pups){const [X,Z]=x.raw||[G.p.x,G.p.z];{const L=ps.filter(q=>q[0]!==x.id&&q[1]);if(x.fast.ready())sendAll(x.fast,L);else if(this.nn%2&&!busy(x.con))send(x.con,'p',L)}
    if(busy(x.con))continue;let b=[],l=0;const flush=()=>{if(b.length){try{x.con.send('["e",'+b.join(',')+']')}catch(e){}b=[];l=0}};for(const e of ev){const m=/^\[(-?\d+),(-?\d+)/.exec(e);if(!m||hyp(m[1]-X,m[2]-Z)>50)continue;b.push(e);if((l+=e.length)>9000)flush()}
    // new monsters first, then where they all are
    const F=[],N=[],cut=[];for(const e of G.foes){if(e.dead||e.gone)continue;const d=hyp(e.x-X,e.z-Z),k=x.know.get(e.id);if(k===undefined){if(d<60&&N.length<14){N.push(Gm.describe(e));x.know.set(e.id,'')}else continue}else if(d>76){cut.push(e.id);x.know.delete(e.id);continue}
     const s=[e.id,e.x,e.z,ST.indexOf(e.st),e.fx,e.fz,Math.round(e.hp),(e.mvd>0?1:0)|(e.agro?2:0)|(e.sleep?4:0)|(e.slow>0?8:0)|(e.root>0?16:0)|(e.go?32:0),e.n||0,e.st==='idle'?0:e.wt||0,e.st==='idle'?0:e.ht||0],q=pack(s);/* a packet can be lost: everything that changed goes again two times, and everybody once in a second */const w=x.rep.get(e.id)||0,due=(this.nn+e.id)%16===0;if(q!==k||w>0||due){if(d>34&&q!==k&&this.nn%2&&w<=0&&!due)continue;x.rep.set(e.id,q!==k?2:w-1);x.know.set(e.id,q);s.push(e.t||0);F.push(s)}}
    const live=new Set(G.foes.map(e=>e.id));for(const id of x.know.keys())if(!live.has(id)){cut.push(id);x.know.delete(id);x.rep.delete(id)}
    if(cut.length)send(x.con,'x',cut);if(N.length)send(x.con,'n',N);if(x.fast.ready())sendFoes(x.fast,F);else if(this.nn%2&&!busy(x.con))for(let i=0;i<F.length;i+=70)send(x.con,'f',F.slice(i,i+70));flush()}}});
 co.beat=setInterval(()=>{if(!co||!co.host)return;const now=Date.now();all('hb',document.hidden?1:0,Math.round(performance.now()));if(document.hidden){for(const x of co.pups)x.seen=now;return}for(const x of [...co.pups])if(now-x.seen>20000){try{x.con.close()}catch(e){}lost(x)}},1000)}
function lost(x){if(!co||!co.pups.includes(x))return;x.fast&&x.fast.close();gone(x);co.all('l',x.id)}
function welcome(c){let x=null;const bad=setTimeout(()=>{if(!x)c.close()},12000);
 c.on('data',d=>{let m;try{m=JSON.parse(d)}catch(e){return}if(!co||!co.host||!Array.isArray(m)||!G.p)return;const [t,a,b,e]=m;
  if(!x){if(t!=='hello')return;clearTimeout(bad);const no=w=>{send(c,'no',w);setTimeout(()=>c.close(),600)};if(a!==VER)return no('version');
   const back=co.pups.find(q=>q.tok===e);if(back){try{back.con.close()}catch(q){}lost(back)}if(co.pups.length>=MAX-1)return no('full');
   let id=2;while(co.find(id))id++;x=seat(id,b);if(!x){return no('version')}x.con=c;x.tok=e;x.know=new Map();x.rep=new Map();x.fast=lane(c,(t,a)=>{if(t==='s'&&x&&co&&co.host){x.seen=Date.now();x.raw=a;moved(x,a)}});x.seen=Date.now();const at=[G.p.x+1.6,G.p.z+1.2],s=W.walk(...at)?at:[G.p.x,G.p.z];x.at={nx:s[0],nz:s[1]};x.raw=null;
   send(c,'wel',id,s,story(),[[1,profile(),mine()],...co.pups.map(q=>[q.id,q.src,q.raw])]);x.src=b;co.others(x,'j',id,b,s);come(x);if(G.ar)send(c,'ar',G.ar.rf?Gm.Rf.news():Gm.Ar.news(1));return}
  x.seen=Date.now();
  if(t==='s'){if(Array.isArray(a)&&a.length===10&&a.every(Number.isFinite)){x.raw=a;moved(x,a)}}
  else if(t==='pg'){x.ping=num(performance.now()-a,0,9999)}
  else if(t==='gp'){send(x.con,'gp',a)}
  else if(t==='a'){if(!Array.isArray(a)||a.length>6)return;Gm.friendAct(x,a);co.others(x,'a',x.id,a)}
  else if(t==='h'){if(Array.isArray(a))for(const h of a.slice(0,80)){if(!Array.isArray(h)||!h.every(Number.isFinite))continue;Gm.takeHit(x,h[0],num(h[1],0,99999),num(h[2],-30,30),num(h[3],-30,30),num(h[4],0,6),num(h[5],0,6),h[6])}}
  else if(t==='j'){x.src=a;change(x,a);co.others(x,'j',x.id,a)}
  else if(t==='q'&&a&&x.raw){const near=o=>o&&hyp(o.x-x.raw[0],o.z-x.raw[1])<9;if(Number.isInteger(a.relic)){const o=W.relics[a.relic];if(near(o))Gm.useRelic(o)}else if(Number.isInteger(a.cage)){const o=W.cages[a.cage];if(near(o))Gm.useCage(o)}
   else if(Number.isFinite(a.x+a.z)&&hyp(a.x-x.raw[0],a.z-x.raw[1])<60&&W.walk(a.x,a.z)){const sid=/^[sb]\d+$/.test(a.sid)?a.sid:undefined,own=G.foes.filter(f=>!f.dead&&!f.gone&&f.own===x.id);if(own.length<12&&!(sid&&own.some(f=>f.osid===sid)))Gm.callIn({k:String(a.k),x:a.x,z:a.z,lv:num(a.lv,1,99,1)|0,o:a.o&&a.o.elite?{elite:1,big:1}:{},sid,nm:typeof a.nm==='string'&&/^[\w ,'-]{1,40}$/.test(a.nm)?a.nm:undefined,mul:num(a.mul,.5,3,1),agro:a.agro?1:0,min:a.min?1:0},x.id)}}
  else if(t==='bye'){lost(x);c.close()}});
 c.on('close',()=>x&&lost(x));c.on('error',()=>{})}
// ---------- guest ----------
export function join(code){return new Promise((ok,no)=>{const tok=Math.random().toString(36).slice(2,12);let inside=0,over=0;const fail=t=>{if(over)return;over=1;clearTimeout(slow);if(co&&co.guest)leave();stopPeer();no(why(t))},slow=setTimeout(()=>fail('slow'),25000);
 // called again when the connection breaks, for half a minute
 const go=()=>{if(over&&!inside)return;stopPeer();const p=peer=new Peer(options());p.on('open',()=>{if(peer!==p)return;const c=p.connect(PRE+code,{reliable:true,serialization:'raw'});hear(p,c)});p.on('error',e=>{if(peer!==p)return;if(!inside)fail(e.type);else retry()})};
 const retry=()=>{if(!co||!co.guest||co.again)return;co.wait='Connection lost. Trying again';G.ui.party();if(Date.now()-co.last>32000){leave();talk('The room is closed','bad');return}co.again=setTimeout(()=>{if(co){co.again=0;go()}},2500)};
 const hear=(p,c)=>{if(co)co.c=c;let fast=null;const quick=(t,a)=>{if(!co||!co.guest||peer!==p||!G.p)return;co.last=Date.now();if(t==='p'){for(const q of a){const x=co.find(q[0]);if(x)moved(x,q[1])}}else if(t==='f')for(const s of a)foe(s)};c.on('open',()=>send(c,'hello',VER,profile(),tok));c.on('close',()=>{if(peer===p&&inside)retry()});c.on('error',()=>{});
  c.on('data',d=>{let m;try{m=JSON.parse(d)}catch(e){return}if(!Array.isArray(m)||peer!==p||!G.p)return;const [t,a,b,e,f]=m;if(co&&co.guest)co.last=Date.now();
   if(t==='no'){fail(a);if(inside&&co){leave();talk(why(a),'bad')}return}
   if(t==='wel'){fast=lane(c,quick);if(!inside){over=1;clearTimeout(slow);inside=1;enter(code,c,retry);ok(code)}else{for(const x of co.pups)Gm.unfriend(x);co.pups=[];co.c=c;Gm.clearFoes()}co.id=a;co.wait='';co.fast=fast;tell(e);Gm.setWorld(co.boss);co.told=new Set(Object.keys(co.ms).filter(i=>co.ms[i].d).map(Number));
    if(Array.isArray(b)&&b.every(Number.isFinite)&&!G.p.dead)Gm.goTo(...b);if(Array.isArray(f))for(const [id,o,s] of f.slice(0,3)){const x=seat(id,o);if(x){if(s)moved(x,s);come(x)}}co.key='';co.sent=0;G.ui.quest();G.ui.party();return}
   if(!co||!co.guest)return;
   if(t==='p'){for(const q of a||[]){const x=co.find(q[0]);if(x)moved(x,q[1])}}
   else if(t==='f')for(const s of a||[])foe(s);
   else if(t==='n')co.todo.push(...(a||[]).filter(o=>o&&Number.isFinite(o.x+o.z+o.hp+o.mx)));
   else if(t==='e'){if(!document.hidden)for(const x of m.slice(1))if(Array.isArray(x))try{Gm.show(x)}catch(e){console.warn(e.message)}}
   else if(t==='d'){co.todo=co.todo.filter(o=>o.i!==a);const o=G.foes.find(o=>o.id===a);if(o){if(Number.isFinite(b+e)){o.x=b;o.z=e}o.ok=1;Gm.die(o)}}
   else if(t==='x')for(const id of a||[]){co.todo=co.todo.filter(o=>o.i!==id);Gm.dropFoe(id)}
   else if(t==='a'){const x=co.find(a);if(x&&Array.isArray(b))Gm.friendAct(x,b)}
   else if(t==='u'){if(!document.hidden&&Number.isFinite(a))Gm.takeHurt(a)}
   else if(t==='m')tell(a,1);
   else if(t==='c'){books(a)}else if(t==='cf'){co.fig2=figs(a);Gm.B2.setLeft(num(b,0,999))}
   else if(t==='ar'){if(a&&typeof a==='object')(a.rf?Gm.Rf:Gm.Ar).hear(a)}
   else if(t==='tl'){G.ui.tellOf(num(a,0,99)|0,num(b,0,9)|0)}else if(t==='big'){G.ui.beast(clean(a),clean(b))}
   else if(t==='t'){if(a==='relic'&&W.relics[b])Gm.touch(W.relics[b]);else if(a==='cage'&&W.cages[b])Gm.unlock(W.cages[b]);else if(a==='done'&&MISSION[b]){(co.ms[b]=co.ms[b]||{k:0,o:[],b:1,r:1,i:1}).d=1;Gm.reward(b)}else if(a==='moon'&&Gm.B2.BOOK2[b])Gm.won2(b)}
   else if(t==='j'){const x=co.find(a);if(x)change(x,b);else{const y=seat(a,b);if(y){if(Array.isArray(e))y.at={nx:e[0],nz:e[1]};come(y)}}}
   else if(t==='l')gone(co.find(a));
   else if(t==='gp'){const x=co.find(1);if(x)x.ping=num(performance.now()-a,0,9999)}
   else if(t==='hb'){send(co.c,'pg',b);send(co.c,'gp',Math.round(performance.now()));const w=a?'The host stepped away':'';if(co.wait!==w){co.wait=w;G.ui.party()}}
   else if(t==='bye'){leave();talk('The host closed the room','bad')}})};go()})}
const clean=v=>String(v||'').replace(/[^\w ,.'!?-]/g,'').slice(0,90);
const figs=l=>Array.isArray(l)?l.slice(0,24).filter(f=>Array.isArray(f)&&f.length===11&&Number.isFinite(f[0]+f[1]+f[2]+f[4]+f[5]+f[6]+f[7]+f[8]+f[10])&&f[1]<27&&f[2]<25).map(f=>{f[3]=num(f[3],.5,6,3);f[7]=num(f[7],.05,3,1);f[8]=num(f[8],0,2);f[9]=Array.isArray(f[9])&&f[9].length===3?f[9].map(v=>num(v,0,2)):[1,.8,.5];return f}):[];
// the later books of the host
function books(a){if(!co)return;const o=Array.isArray(a)&&a[0];if(!o){co.b2=null;co.fig2=[];co.goal2=null;return}const B=Gm.B2.BOOK2,m=num(o.m,0,B.length-1)|0;co.b2={m,s:num(o.s,0,B[m].st.length)|0,k:num(o.k,0,999),f:Array.isArray(o.f)?o.f.slice(0,8).map(v=>v?1:0):[],o:num(o.o,2,9)|0,i:1};if(B[m].king===undefined&&co.b2.s>=B[m].st.length)co.b2.s=B[m].st.length-1;co.goal2=Array.isArray(a[1])&&a[1].every(Number.isFinite)?a[1].slice(0,2):null;co.fig2=figs(a[2]);Gm.B2.setLeft(num(a[3],0,999));const k=[m,co.b2.s,Math.floor(co.b2.k),co.b2.f].join();if(k!==co.bk){const nu=co.bm!==m;co.bk=k;co.bm=m;G.ui.quest();if(nu)G.ui.beast(B[m].t,'')}}
// the story of the host: gates that opened while we were far away open here too
function tell(o,live){if(!o||!co)return;co.ms=missions(o.m);if(o.c!==undefined)books(o.c);const b={};for(const k of Array.isArray(o.b)?o.b:[])b[k]=1;co.boss=b;if(live)for(const q of W.seals)if(b[q.id])q.open=true;G.ui.quest()}
function foe(s){if(!Array.isArray(s)||!s.every(Number.isFinite))return;const e=G.foes.find(e=>e.id===s[0]);if(!e||e.dead)return;const [,x,z,st,fx,fz,hp,f,n,wt,ht,t]=s;mark(e,x,z);e.ax=fx;e.az=fz;e.hp=hp;e.go1=f&1;e.agro=f&2?1:0;e.slow=f&8?.5:0;e.root=f&16?.5:0;const k=ST[st]||'idle';if(e.st!==k||k==='wind'&&e.n!==n){e.st=k;e.t=t||0}e.n=n;if(wt)e.wt=wt;if(ht)e.ht=ht;e.go=f&32?[fx,fz]:null;if(e.sleep&&!(f&4)){e.sleep=0;if(e.boss)Gm.wakeUp(e)}}
function enter(code,c,retry){room({guest:true,inside:1,code,c,todo:[],hits:[],last:Date.now(),
  act(...a){send(this.c,'a',a)},
  mine(){send(this.c,'j',profile())},
  hit(e,v,kx,kz,slow,root,crit){this.hits.push([e.id,v,kx,kz,slow,root,crit?1:0])},
  ask(o){send(this.c,'q',o)},
  bye(){send(this.c,'bye')},
  tick(dt){this.t-=dt;this.t2-=dt;if(this.t2<=0){this.t2=1;this.news()}if(this.todo.length)this.todo=this.todo.filter(o=>!Gm.mirror(o));if(this.hits.length){send(this.c,'h',this.hits.splice(0,80))}if(this.t<=0){this.t=.06;const f=this.fast;if(f&&f.ready())sendMe(f,mine());else if(!busy(this.c))send(this.c,'s',mine())}}});
 Gm.clearFoes();
 co.beat=setInterval(()=>{if(!co||!co.guest)return;send(co.c,'s',mine());const q=Date.now()-co.last;if(document.hidden)return;if(q>40000){leave();talk('The room is closed','bad')}else if(q>9000&&!co.again)retry()},1000)}
