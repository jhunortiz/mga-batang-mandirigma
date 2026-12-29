// two players against a great enemy: does the friend see the darkness and get hurt by it on their own phone
const {open}=require('/home/user/rpg/tests/lib.cjs'),PO={host:'127.0.0.1',port:9000,path:'/',secure:false,config:{iceServers:[]}};
(async()=>{const T=[];for(let i=0;i<2;i++){const t=await open(500,240);await t.p.evaluate(o=>{window.PEEROPT=o;window.HOLD=1},PO);T.push(t)}const ev=(i,f,a)=>T[i].p.evaluate(f,a);
const run=async(s,f)=>{const t=Date.now();while(Date.now()-t<s*1000){for(let i=0;i<2;i++)await ev(i,()=>{ff(2,.04)});if(f&&await f())break;await new Promise(r=>setTimeout(r,5))}};
for(let i=0;i<2;i++)await ev(i,async i=>{await go(i*3,3,7,30);DBG.close()},i);const code=await ev(0,()=>DBG.Co.host());await ev(1,c=>DBG.Co.join(c),code);await run(2);
for(let i=0;i<2;i++)await ev(i,async i=>{DBG.close();document.querySelectorAll('.pan').forEach(x=>x.remove());const o=DBG.W.spawns.find(s=>s.boss==='kapre'),p=DBG.G.p;for(const s of DBG.W.spawns)s.done=true;p.x=o.x+(i?5:-4);p.z=o.z+6;for(let k=0;k<60&&!DBG.Gm.ready(['kapre']);k++)await new Promise(r=>setTimeout(r,100));window.SEEN={};window.LOW=1},i);
await ev(0,()=>{const o=DBG.W.spawns.find(s=>s.boss==='kapre');const e=DBG.Gm.spawn('kapre',o.x,o.z,20,{boss:1});e.sleep=0;DBG.Gm.wakeUp(e);window.E=e});
await run(40,async()=>{for(let i=0;i<2;i++)await ev(i,i=>{for(const o of DBG.Gm.Sh.list())SEEN[o.k]=(SEEN[o.k]||0)+1;const p=DBG.G.p;LOW=Math.min(LOW,p.hp/p.st.max);p.hp=p.st.max;if(i===0&&E.hp>E.max*.5&&(SEEN.w||SEEN.l))E.hp=E.max*.5},i);return ev(1,()=>SEEN.n>0&&(SEEN.w||0)+(SEEN.l||0)+(SEEN.f||0)>5)});
const r=[await ev(0,()=>[SEEN,LOW]),await ev(1,()=>[SEEN,LOW])];console.log(JSON.stringify(r),r[1][0].n&&r[1][1]<1?'ALL OK':'BAD');for(const t of T)await t.b.close()})()
