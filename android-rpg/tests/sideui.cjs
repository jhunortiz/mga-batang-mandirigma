const L=require(__dirname+'/lib.cjs');(async()=>{const {b,p,S}=await L.open(1000,460);const f=[];const s=async n=>{await p.evaluate(()=>shot());await S(n);f.push(n)};
await p.evaluate(async()=>{await go(0,4,-60,6);const {G,Gm,W}=DBG;G.ui.dead=()=>{};G.ui.story=()=>{};Gm.Side.track('s0');ff(30);DBG.missions('side')});await p.waitForTimeout(500);await s('u1');
await p.evaluate(()=>DBG.missions('bounty'));await s('u2');await p.evaluate(()=>DBG.side('s0',DBG.SIDE[0]));await s('u3');
await p.evaluate(()=>{DBG.close();const {G,Gm}=DBG;const g=Gm.Side.goal();G.p.x=g[0]+9;G.p.z=g[1]+3;G.camx=G.p.x;G.camz=G.p.z;for(let i=0;i<14;i++){G.p.hp=999;ff(5)}});await s('u4');
await p.evaluate(()=>{const {G,Gm}=DBG;Gm.Side.track('s2');const g=Gm.Side.goal();for(const e of G.foes)e.c.kill();G.foes=[];G.p.x=g[0];G.p.z=g[1];G.camx=G.p.x;G.camz=G.p.z;G.S.lv=9;G.p.mp=99;for(let i=0;i<30;i++){G.p.hp=999;ff(4)}Gm.skill(1);ff(8)});await s('u5');
await p.evaluate(()=>{const {G,Gm}=DBG;Gm.Side.track('s5');const g=Gm.Side.goal();for(const e of G.foes)e.c.kill();G.foes=[];G.p.x=g[0]+4;G.p.z=g[1]+1;G.camx=G.p.x;G.camz=G.p.z;for(let i=0;i<14;i++){G.p.hp=999;ff(4)}});await s('u6');
L.grid(f,'ui');await b.close()})()
