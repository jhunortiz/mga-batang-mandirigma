const L=require(__dirname+'/lib.cjs');const out=process.argv[2]||'fire';(async()=>{const {b,p,S}=await L.open(1000,460);const n=[],s=async k=>{await S(out+k);n.push(out+k)};
await p.evaluate(async()=>{await go(0,2,4,20);DBG.G.paused=false;ff(12);shot()});await s(0);
await p.evaluate(async()=>{const {G,Gm}=DBG;G.p.x=-34;G.p.z=-46;G.camx=G.p.x;G.camz=G.p.z;G.p.inv=99;for(let i=0;i<4;i++){ff(3);await new Promise(r=>setTimeout(r,500))}G.S.lv=20;G.p.mp=999;Gm.skill?Gm.skill(3):0;ff(8,.03);shot()});await s(1);
for(let k=2;k<6;k++){await p.evaluate(()=>{DBG.G.p.inv=99;ff(5,.03);shot()});await s(k)}
L.grid(n,out);await b.close()})()
