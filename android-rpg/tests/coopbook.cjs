// Friends in the later books, the shared spirit and the Ring of Trials.  node tests/coopbook.cjs [players]   (needs the local PeerServer)
const {open}=require('./lib.cjs');const N=+process.argv[2]||3,PO={host:'127.0.0.1',port:9000,path:'/',secure:false,config:{iceServers:[]}};
const wait=ms=>new Promise(f=>setTimeout(f,ms));let bad=0;const ok=(n,v,x='')=>{console.log(v?'  ok ':' BAD ',n,x);if(!v)bad++};
(async()=>{const T=await Promise.all(Array.from({length:N},()=>open(915,412)));for(const t of T)await t.p.evaluate(o=>{window.PEEROPT=o;window.HOLD=1},PO);
 const ev=(i,f,a)=>T[i].p.evaluate(f,a),all=f=>Promise.all(T.map((_,i)=>ev(i,f)));
 const run=async s=>{const t=Date.now();while(Date.now()-t<s*1000){await all(()=>{const p=DBG.G.p;if(!window.DIE&&p){p.inv=1;p.hp=Math.max(p.hp,p.st.max*.6)}ff(2,.03)});await wait(4)}};
 await Promise.all(T.map((_,i)=>ev(i,async i=>{await go([0,3,4,7][i],3,7,i?22:26);DBG.close();const s=DBG.G.S;for(let j=0;j<13;j++)s.ms[j]={k:20,o:[1,1,1],b:1,r:1,i:1,d:1};for(const k in DBG.BOSS)s.boss[k]=1;DBG.Gm.setWorld();DBG.Gm.B2.begin2();Object.assign(s.b2,i===2?{m:7,o:3,s:0,i:1}:i?{m:3,o:2,i:1}:{m:7,o:3,i:1})},i)));
 const code=await ev(0,()=>DBG.Co.host());for(let i=1;i<N;i++)await ev(i,c=>DBG.Co.join(c),code);await run(2);
 ok('fast lane is open',await ev(0,()=>DBG.G.co.pups.every(x=>x.fast.ready()))&&await ev(1,()=>!!DBG.G.co.fast&&DBG.G.co.fast.ready()));
 const st=i=>ev(i,()=>{const b=DBG.Gm.B2.st2();return[b.m,b.s]});ok('same mission for all',(await st(0)).join()===(await st(1)).join(),(await st(1)).join());
 ok('quest text of the host',(await ev(1,()=>DBG.Gm.now().t))===(await ev(0,()=>DBG.Gm.now().t)),await ev(1,()=>DBG.Gm.now().t));
 // to the shore: the person stands there for everybody; a guest finds him
 await Promise.all(T.map((_,i)=>ev(i,i=>{const p=DBG.G.p;p.x=-52+i*3;p.z=[104,100,102,103][i];DBG.G.camx=p.x;DBG.G.camz=p.z},i)));await run(2);await all(()=>DBG.close());
 await ev(1,()=>{const p=DBG.G.p;p.x=-25;p.z=96});await run(1.2);const s1=await st(0),s2=await st(1);ok('a guest finds Dakila',s1[1]===1&&s2[1]===1,s1+' '+s2);ok('his words are shown',await ev(1,()=>!!document.querySelector('.dlg')));await all(()=>DBG.close());
 for(let i=0;i<2;i++)await ev(i,()=>shot()),await T[i].S('cb_shore'+i);
 // the race: the guests touch the fires as well
 for(let k=0;k<3;k++){const w=k%N,g=await ev(0,()=>DBG.Gm.goal());await ev(w,g=>{const p=DBG.G.p;p.x=g[0]+1;p.z=g[1]+1},g);await run(.4)}const l=await ev(0,()=>DBG.G.S.b2.f.filter(Boolean).length),lg=await ev(1,()=>DBG.G.co.b2.f.filter(Boolean).length);ok('everybody lights a fire',l===3&&lg===l,l+' '+lg);
 // finish the mission: everybody gets the reward
 const c0=await ev(1,()=>DBG.G.S.coin),c2=N>2?await ev(2,()=>DBG.G.S.coin):0;await ev(0,()=>{const b=DBG.G.S.b2;b.s=2;b.k=29.9;b.f=[];const p=DBG.G.p;p.x=6;p.z=113});await run(6);const c1=await ev(1,()=>DBG.G.S.coin);ok('guest is paid',c1>c0,c0+' '+c1);if(N>2)ok('own story moves on too',await ev(2,()=>DBG.G.S.b2.m)===8);await ev(1,()=>shot());await T[1].S('cb_won');await all(()=>DBG.close());await run(1);ok('next mission for all',(await st(1))[0]===8,(await st(1)).join());
 // spirits together
 await Promise.all(T.map((_,i)=>ev(i,i=>{const p=DBG.G.p;p.x=2+i*2;p.z=112;DBG.close();DBG.G.pow=i?.6:1},i)));await run(1);await ev(0,()=>DBG.Gm.Sp.use());await run(.15);ok('friends can answer',await ev(1,()=>DBG.Gm.Sp.ready()));await ev(1,()=>DBG.Gm.Sp.use());await run(.5);ok('light of two',await ev(0,()=>DBG.G.tm.n)===2);await ev(0,()=>shot());await T[0].S('cb_spirit');
 // the Ring of Trials
 await run(1.5);await ev(0,()=>DBG.Gm.Ar.start());await run(6);const w=await all(()=>[DBG.G.ar&&DBG.G.ar.w,DBG.G.ar&&DBG.G.ar.ph,DBG.G.foes.filter(e=>!e.dead).length,Math.round(DBG.G.p.x)]);console.log('  ring',JSON.stringify(w));ok('all are in the ring',w.every(x=>x[0]===1&&x[1]==='fight'&&Math.abs(x[3]-30)<14));ok('monsters for all',w.every(x=>x[2]>0));for(let i=0;i<2;i++)await ev(i,()=>shot()),await T[i].S('cb_ring'+i);
 for(let k=0;k<14;k++){await ev(0,()=>{for(const e of [...DBG.G.foes])if(!e.dead){e.hp=0;DBG.Gm.die(e)}});await run(.5)}const b=await all(()=>!!document.querySelector('#bl')||DBG.G.bn>0);ok('blessings for all',b.every(Boolean),b.join());
 await all(()=>{window.DIE=1;const p=DBG.G.p;p.inv=0;p.sh=0;DBG.Gm.takeHurt(1e8)});await run(3);const e=await all(()=>[!!DBG.G.ar,!!document.querySelector('.ringp.end'),DBG.G.p.dead,Math.round(DBG.G.p.x)]);ok('the end for all',e.every(x=>!x[0]&&x[1]&&!x[2]),JSON.stringify(e));
 console.log(bad?bad+' BAD':'ALL OK');for(const t of T)await t.b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e);process.exit(2)});
