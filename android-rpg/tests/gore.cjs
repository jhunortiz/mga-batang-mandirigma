// gore.cjs <out> : cage before and after, and a fight frozen at four moments
const L=require(__dirname+'/lib.cjs');const out=process.argv[2]||'gore';(async()=>{const {b,p,S}=await L.open(1000,460);const n=[],s=async k=>{await S(out+k);n.push(out+k)};
await p.evaluate(async()=>{await go(0,-92,68,20);const {G,Gm,W}=DBG;for(const m in DBG.MISSION){Gm.ms(+m).i=1}Gm.ms(1).b=1;G.S.boss.tikbalang=1;G.paused=false;const o=W.cages.find(c=>c.m===1);G.p.x=o.x+2.6;G.p.z=o.z+3.8;G.p.inv=99;G.camx=G.p.x;G.camz=G.p.z;G.ui.free=()=>{};ff(20);shot()});await s(0);
await p.evaluate(()=>{const {G,Gm,W}=DBG;Gm.useCage(W.cages.find(c=>c.m===1));ff(30);shot()});await s(1);
await p.evaluate(async()=>{const {G,Gm,W}=DBG;for(const e of G.foes)e.c.kill();G.foes=[];G.p.x=-34;G.p.z=-46;G.p.inv=99;G.camx=G.p.x;G.camz=G.p.z;W.spawns.forEach(s=>s.done=false);G.S.lv=5;G.p.st=Gm.stats();for(let i=0;i<9;i++){ff(3);await new Promise(r=>setTimeout(r,400))}});
for(let k=2;k<8;k++){await p.evaluate(()=>{const {G}=DBG;G.p.inv=99;for(let i=0;i<16;i++){const e=DBG.Gm.nearest(G.p.x,G.p.z,20);if(e){G.joy.x=0;G.joy.y=0;const d=Math.hypot(e.x-G.p.x,e.z-G.p.z);if(d>3){const W=DBG.W,x=e.x-G.p.x,z=e.z-G.p.z,l=Math.hypot(x,z);G.joy.x=(x*W.RX+z*W.RZ)/l;G.joy.y=(x*W.UX+z*W.UZ)/l}G.atk=true}ff(2,.03)}shot()});await s(k)}
L.grid(n,out);await b.close()})()
