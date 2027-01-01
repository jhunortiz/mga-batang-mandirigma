// Two to four browsers in one room through a local PeerServer (node /tmp/ps/srv.js).  node tests/coop.cjs [players]
const {open}=require('./lib.cjs');const N=+process.argv[2]||2,PO={host:'127.0.0.1',port:9000,path:'/',secure:false,config:{iceServers:[]}};
const wait=ms=>new Promise(f=>setTimeout(f,ms));let bad=0;const ok=(n,v,x='')=>{console.log(v?'  ok ':' BAD ',n,x);if(!v)bad++};
(async()=>{const T=[];for(let i=0;i<N;i++){const t=await open(1000,460),S0=t.S;t.S=async f=>{await t.p.evaluate(()=>shot());return S0(f)};await t.p.evaluate(o=>{window.PEEROPT=o;window.HOLD=1},PO);T.push(t)}
 const ev=(i,f,a)=>T[i].p.evaluate(f,a);
 // drive all worlds in small steps of real time
 const run=async(s,f)=>{const t=Date.now();let n=0;while(Date.now()-t<s*1000){for(let i=0;i<N;i++)await ev(i,()=>{if(window.GOD&&DBG.G.p&&!DBG.G.p.dead)DBG.G.p.inv=1;ff(2,.03)});if(f)await f(n++);await wait(8)}};
 for(let i=0;i<N;i++)await ev(i,async([i,h])=>{await go(h,3,7,i?8:12);DBG.close()},[i,[0,3,4,7][i]]);
 const code=await ev(0,()=>DBG.Co.host());ok('room code',/^\d{6}$/.test(code),code);
 const no=await ev(1,()=>DBG.Co.join('111111').then(()=>'in',e=>e));ok('wrong code refused',/no room/.test(no),no);
 for(let i=1;i<N;i++){const r=await Promise.race([ev(i,c=>DBG.Co.join(c).catch(e=>'ERR '+e),code),wait(20000).then(()=>'timeout')]);ok('player '+(i+1)+' joins',r===code,r)}
 await run(4);
 for(let i=0;i<N;i++)ok('player '+(i+1)+' sees the others',(await ev(i,()=>DBG.G.co.pups.filter(x=>x.p).length))===N-1);
 // walk: guest goes east, host must see it
 await ev(1,()=>{DBG.G.joy.x=1});await run(1.2);await ev(1,()=>{DBG.G.joy.x=0});await run(.8);
 const a=await ev(1,()=>[DBG.G.p.x,DBG.G.p.z]),b=await ev(0,()=>{const x=DBG.G.co.find(2).p;return[x.x,x.z]});ok('movement is the same',Math.hypot(a[0]-b[0],a[1]-b[1])<.5,JSON.stringify([a,b].map(v=>v.map(n=>+n.toFixed(1)))));
 await T[0].S('co_town');
 // to the forest together
 for(let i=0;i<N;i++)await ev(i,()=>{window.GOD=1});
 for(let i=0;i<N;i++)await ev(i,i=>{const g=DBG.G;g.p.x=-4+i*2;g.p.z=-30;g.camx=g.p.x;g.camz=g.p.z},i);await run(5);
 for(let i=0;i<N;i++)await ev(i,()=>DBG.close());await run(4);
 const fo=[];for(let i=0;i<N;i++)fo.push(await ev(i,()=>DBG.G.foes.filter(e=>!e.dead).map(e=>[e.id,e.k,+e.x.toFixed(1),+e.z.toFixed(1)])));console.log('  foes',fo.map(f=>f.length));
 ok('monsters are there',fo[0].length>0&&fo[1].length>0);
 const far=fo[1].map(e=>{const h=fo[0].find(o=>o[0]===e[0]);return h?Math.hypot(h[2]-e[2],h[3]-e[3]):99});ok('monsters stand in the same place',far.length&&far.filter(d=>d<2.5).length>=far.length*.8,far.map(d=>+d.toFixed(1)).join(' '));
 // everybody fights
 let shot=0;const hp0=await ev(1,()=>DBG.G.S.xp+DBG.G.S.lv*1e4);
 await run(30,async n=>{if(n%6)return;for(let i=0;i<N;i++)await ev(i,()=>{const g=DBG.G,p=g.p;DBG.close();if(p.dead)return;p.hp=Math.max(p.hp,p.st.max*.5);p.mp=p.st.mp;let b=null,m=40;for(const e of g.foes)if(!e.dead){const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<m){m=d;b=e}}g.atk=false;g.joy.x=g.joy.y=0;if(!b)return;const Y=Math.PI/4,dx=(b.x-p.x)/m,dz=(b.z-p.z)/m;if(m>g.hero.range*.8){g.joy.x=dx*Math.cos(Y)-dz*Math.sin(Y);g.joy.y=-(dx*Math.sin(Y)+dz*Math.cos(Y))}else{g.atk=true;if(Math.random()<.3)DBG.Gm.skill(Math.random()*3|0)}});if(n===60||n===120){shot++;for(let i=0;i<N;i++)await T[i].S('co_f'+shot+i)}});
 const k=[];for(let i=0;i<N;i++)k.push(await ev(i,()=>[DBG.G.kills,DBG.G.S.xp+DBG.G.S.lv*1e4,DBG.G.loot.length,DBG.G.p.hp|0]));console.log('  kills, xp, loot, hp',JSON.stringify(k));ok('kills count for everybody',k.every(x=>x[0]>0));ok('guest gains experience',k[1][1]>hp0);
 await ev(0,()=>{DBG.G.atk=false});
 // a guest breaks a root, the story moves in both worlds
 const rel=async i=>ev(i,()=>JSON.stringify([[0,1,2].map(j=>DBG.Gm.ms(0).o[j]?1:0),DBG.Gm.ms(0).k]));
 for(let i=0;i<N;i++)await ev(i,()=>{const g=DBG.G,o=DBG.W.relics.find(o=>o.m===0&&!o.done);g.atk=false;g.joy.x=g.joy.y=0;g.p.x=o.x+2;g.p.z=o.z;g.p.hp=g.p.st.max;DBG.close()});await run(1.5);
 await ev(1,()=>{DBG.Gm.useRelic(DBG.W.relics.find(o=>o.m===0&&!o.done))});await run(2);const r=[await rel(0),await rel(1)];ok('relic is broken for both',r[0]===r[1]&&/1/.test(JSON.parse(r[0])[0].join()),r.join(' '));
 // the king falls, the cage opens, everybody gets the reward
 for(let i=0;i<N;i++)await ev(i,()=>{const g=DBG.G,b=DBG.W.spawns.find(s=>s.boss==='kapre'||s.b==='kapre')||{x:30,z:-78};g.p.x=b.x+6;g.p.z=b.z;g.p.hp=g.p.st.max;g.p.dead=0;DBG.close()});await run(6);
 const bs=[];for(let i=0;i<N;i++)bs.push(await ev(i,()=>{const b=DBG.G.boss;DBG.close();return b&&[b.k,b.hp|0]}));console.log('  boss',JSON.stringify(bs));ok('the king is awake for both',bs[0]&&bs[1]);for(let i=0;i<N;i++)await T[i].S('co_b'+i);
 await ev(0,()=>{const q=DBG.G.S.ms[0];q.k=12;q.o=[1,1,1];for(const o of DBG.W.relics)if(o.m===0)o.done=1;DBG.G.co.dirty=1;const b=DBG.G.foes.find(e=>e.k==='kapre');if(b)DBG.Gm.takeHit(DBG.G.co.find(2),b.id,1e7,0,0,0,0,1)});await run(4);
 const sl=[];for(let i=0;i<N;i++)sl.push(await ev(i,()=>[!!DBG.G.S.boss.kapre,DBG.W.seals.filter(s=>s.open).length,DBG.Gm.ms(0).b]));ok('the king is dead for both',sl.every(x=>x[0]&&x[2]),JSON.stringify(sl));
 for(let i=0;i<N;i++)await ev(i,()=>{const o=DBG.W.cages.find(c=>c.m===0),g=DBG.G;g.p.x=o.x+2;g.p.z=o.z;DBG.close()});await run(1.5);const c0=await ev(1,()=>DBG.G.S.coin);await ev(1,()=>DBG.Gm.useCage(DBG.W.cages.find(c=>c.m===0)));await run(3);
 const click=i=>ev(i,()=>{const b=document.querySelector('.pan .btn,.dlg .btn');const t=document.querySelector('.pan h1,.dlg h3');b&&b.click();return t&&t.textContent});console.log('  cage',await click(0),'|',await click(1));await run(2);await T[1].S('co_done');console.log('  done',await click(0),'|',await click(1));const c1=await ev(1,()=>DBG.G.S.coin);ok('guest is paid',c1>c0,c0+' to '+c1);ok('mission done for both',await ev(0,()=>DBG.Gm.ms(0).d)&&await ev(1,()=>DBG.Gm.ms(0).d));
 // help a fallen friend
 await run(1);for(let i=0;i<N;i++)await ev(i,()=>{DBG.close();const g=DBG.G;for(const e of [...g.foes])if(g.co.host){e.hp=0;DBG.Gm.die(e)}});await ev(0,()=>{DBG.G.p.x+=9});await run(.6);await ev(1,()=>{window.GOD=0;const p=DBG.G.p;p.inv=0;p.sh=0;for(let i=0;i<40;i++){p.inv=0;DBG.Gm.takeHurt(1e6)}});await run(1);const dn=[await ev(1,()=>!!DBG.G.p.dead),await ev(0,()=>!!DBG.G.co.find(2).p.dead)];ok('fallen for both',dn[0]&&dn[1],dn.join());await ev(0,()=>{const g=DBG.G,x=g.co.find(2).p;g.p.x=x.x+5;g.p.z=x.z});await run(3);await T[1].S('co_fall');await ev(0,()=>{const g=DBG.G,x=g.co.find(2).p;g.p.x=x.x+1.5;g.p.z=x.z});await run(1.2);await T[0].S('co_help');await run(4);ok('helped up',await ev(1,()=>!DBG.G.p.dead&&DBG.G.p.hp>0));
 // friends panel
 await ev(0,()=>DBG.friends());await T[0].S('co_panel');await ev(0,()=>DBG.close());
 // gear
 await ev(1,async()=>{const g=DBG.G;g.S.eq.armor=DBG.makeItem(g.hero,20,3,'armor');await DBG.Gm.wear()});await run(2.5);ok('new armor is seen by the host',await ev(0,()=>DBG.G.co.find(2).S.eq.armor.q)===3);
 // the connection of a guest breaks and comes back
 await ev(1,()=>DBG.G.co.c.close());await run(7);ok('comes back after a break',await ev(1,()=>!!DBG.G.co&&!DBG.G.co.wait&&DBG.G.co.pups.length)===N-1&&await ev(0,()=>DBG.G.co.pups.length)===N-1);
 // guest leaves by choosing another warrior, host closes
 const own=await ev(1,()=>{DBG.Co.leave();return[!!DBG.G.co,DBG.G.p.x,DBG.G.foes.length]});await run(1);ok('guest leaves',!own[0]&&own[1]===3,JSON.stringify(own));ok('host sees that',await ev(0,()=>DBG.G.co.pups.length)===N-2);
 if(N>2){await ev(0,()=>DBG.Co.leave());await run(1.5);ok('room closed for the others',await ev(2,()=>!DBG.G.co&&DBG.G.p.x===3))}
 console.log(bad?bad+' BAD':'ALL OK');for(const t of T)await t.b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e);process.exit(2)});
