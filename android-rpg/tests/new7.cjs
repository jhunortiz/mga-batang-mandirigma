const L=require(__dirname+'/lib.cjs');(async()=>{const {b,p,S}=await L.open(1000,460);const f=[];const s=async n=>{await p.evaluate(()=>shot());await S(n);f.push(n)};
await p.evaluate(async()=>{await go(1,92,-54,9);const {G,Gm}=DBG;G.ui.dead=()=>{};G.ui.story=()=>{};for(let i=0;i<30;i++){G.p.hp=999;ff(5)}G.ks=17;G.kt=G.time});await s('n1');
await p.evaluate(()=>{const {G,Gm}=DBG;for(const e of G.foes)e.c.kill();G.foes=[];G.p.x=70;G.p.z=-112;G.camx=70;G.camz=-112;G.joy.x=1;ff(10);Gm.roll();ff(6,.025)});await s('n2');
await p.evaluate(()=>{const {G}=DBG;G.joy.x=0;G.p.x=2;G.p.z=4;G.camx=2;G.camz=4;G.S.coin=900;ff(20);DBG.shop(DBG.G.npc.find(n=>n.id==='smith'));document.querySelectorAll('.tabs button')[2].click()});await p.waitForTimeout(600);await s('n3');
await p.evaluate(()=>{document.querySelector('.inf .ac .btn').click()});await p.waitForTimeout(400);await s('n4');
await p.evaluate(()=>{DBG.close();const {G}=DBG;G.p.x=-34;G.p.z=128;G.camx=-34;G.camz=128;ff(40)});await s('n5');
await p.evaluate(()=>{const {G}=DBG;DBG.missions('side');document.querySelector('.pan .scroll').scrollTop=300});await s('n6');
L.grid(f,'n7');await b.close()})()
