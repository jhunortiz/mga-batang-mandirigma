// Plays Book Two from the first moon to the last film with a strong hero: every step, every king, the cards and the save.
const {open}=require('./lib.cjs');(async()=>{const {b,p,S}=await open(915,412);const hero=+process.argv[2]||0;
await p.evaluate(async h=>{await go(h,3,7,30);const s=DBG.G.S;DBG.close();for(let i=0;i<13;i++)s.ms[i]={k:20,o:[1,1,1],b:1,r:1,i:1,d:1};for(const k in DBG.BOSS)s.boss[k]=1;DBG.Gm.setWorld();DBG.Gm.B2.begin2();
 const g=DBG.G;g.p.st.dmg=900;window.kick=()=>{g.p.st.dmg=900;g.p.st.max=9e4;g.p.hp=9e4;g.p.inv=9}},hero);
const st=()=>p.evaluate(()=>{const g=DBG.G,b=g.S.b2;return[b.m,b.s,b.k,b.f.filter(Boolean).length,g.region,Math.round(g.p.x),Math.round(g.p.z),g.foes.filter(e=>!e.dead).length,!!g.cine]});
let key='',same=0;const shake=()=>p.evaluate(()=>{const a=Math.random()*6.3;for(let i=0;i<14;i++){DBG.W.move(DBG.G.p,Math.cos(a)*.4,Math.sin(a)*.4,.7);ff(1)}});for(let n=0;n<900;n++){const r=await p.evaluate(()=>{const g=DBG.G,b=g.S.b2;if(g.cine)return'film';const c=document.querySelector('.mis .btn');if(c){c.click();return'card'}if(b.m>6)return'end';if(g.paused)DBG.close();
  const w=DBG.Gm.now();if(!w.here&&g.region!==w.r){const e=g.foes;for(const x of e)x.agro=0;DBG.Gm.goLand(w.r);for(let i=0;i<8;i++){kick();ff(1)}return'go'}
  // walk along the road the arrows show, and hit what is near
  for(let i=0;i<30&&!g.paused&&!g.cine;i++){kick();const t=DBG.Gm.goal(),d=t?Math.hypot(t[0]-g.p.x,t[1]-g.p.z):0,f=DBG.Gm.nearest(g.p.x,g.p.z,14);if(f){g.atk=true;const q=Math.hypot(f.x-g.p.x,f.z-g.p.z);if(q>3){g.p.x+=(f.x-g.p.x)/q*.35;g.p.z+=(f.z-g.p.z)/q*.35}}else g.atk=false;
   if(!f&&t&&d>2){const a=g.road||[(t[0]-g.p.x)/d,(t[1]-g.p.z)/d];if(a){DBG.W.move(g.p,a[0]*.42,a[1]*.42,.7)}}ff(1)}return'play'});
 const s=await st(),k=s.slice(0,4).join();if(k!==key){console.log(n,r,s.join(' '));key=k;same=0;if(process.env.PIC&&s[1]){await p.evaluate(()=>shot());await S('b2_'+s[0]+s[1]+s[2])}}else if(++same%9===0&&same<110)await shake();else if(same>110){console.log('STUCK',r,s.join(' '));await p.evaluate(()=>{shot()});await S('stuck');break}
 if(r==='film'||r==='end'){console.log('finished at',n,r);break}await p.waitForTimeout(r==='play'?15:250)}
console.log(await p.evaluate(()=>JSON.stringify([DBG.G.S.b2,DBG.Gm.now(),DBG.G.S.lv,DBG.G.S.coin])));await b.close()})()
