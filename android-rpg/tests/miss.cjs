// run from the current www and report every file the game asks for and does not get
const L=require('/tmp/lib.cjs');(async()=>{const {b,p}=await L.open(915,412);const bad=new Set;p.on('response',r=>r.status()>=400&&bad.add(r.url()));p.on('pageerror',e=>bad.add(e.message));
await p.evaluate(async()=>{for(const h of DBG.HEROES)for(let q=0;q<4;q++){const eq={};for(const s of ['weapon','helm','armor','gloves','boots'])eq[s]={q};await DBG.dress(h,eq)}});
for(const [h,x,z] of [[0,3,8],[6,-138,-66],[4,-112,-188]]){await p.evaluate(([h,x,z])=>go(h,3,x,z),[h,x,z]);await p.evaluate(()=>{ff(60);shot()});await p.waitForTimeout(1500)}
await p.screenshot({path:'/tmp/miss.jpg'});console.log('missing or errors:',[...bad]);await b.close()})()
