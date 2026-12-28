const L=require('/home/user/rpg/tests/lib.cjs');(async()=>{const {p,S,b}=await L.open(1000,460,{});
await p.evaluate(async()=>{await go(0,3,7,30);const g=DBG.G;g.S.b2={m:DBG.Gm.B2.BOOK2.length,s:0};try{g.S.done9=1}catch(e){}ff(20)});
console.log(await p.evaluate(()=>[DBG.Gm.riftOpen(),Object.keys(DBG.Gm).filter(k=>/Rf|Lg/.test(k))]));
await p.evaluate(()=>{const g=DBG.G,M=DBG.Gm;// all powers, worded
 g.p.x=-2;g.p.z=9.5;ff(12);shot()});await S('r1');
await p.evaluate(()=>{document.querySelector('#use').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))});await S('r2');
await p.evaluate(()=>{[...document.querySelectorAll('.ringp .btn')].find(x=>x.textContent=='Enter').click();ff(40);shot()});await S('r3');
console.log(JSON.stringify(await p.evaluate(()=>{const g=DBG.G,a=g.ar;return a&&{L:a.L,md:a.md,om:a.om,king:a.king,n:a.n,k:a.k,t:a.t,foes:g.foes.length}})));
const out=await p.evaluate(async()=>{const g=DBG.G,o=[];let n=0;while(g.ar&&n<4000){n++;g.p.hp=g.p.st.max;ff(4);if(!g.ar)break;const a=g.ar;for(const s of a.sh)if(!s[2]&&!(n%6)){g.p.x=s[0];g.p.z=s[1];break}if(!(n%2))for(const e of g.foes)if(e.arena&&!e.dead&&!e.hid){e.hp=1;DBG.Gm.Lg&&0;e.hp=0;DBG.Gm.die(e);break}if(!(n%12)){o.push([a.st,a.md[a.st],a.ph,a.k,a.n,Math.round(a.t)].join(' '));await new Promise(r=>setTimeout(r,30))}}shot();return[n,o.filter((x,i)=>i%6==0),g.S.rift,g.S.inv.slice(-3)]});console.log(JSON.stringify(out));await p.waitForTimeout(500);await S('r4');
await b.close();L.grid(['r1','r2','r3','r4'],'r43')})()
