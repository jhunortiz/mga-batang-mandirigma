// ads: with a pretend window.Ads the buttons work; without it nothing changes
const {open}=require('./lib.cjs');(async()=>{const {b,p}=await open(915,412);let bad=0;const ok=(n,v)=>{console.log(v?'  ok ':'FAIL ',n);if(!v)bad++};
const kill=()=>p.evaluate(()=>{DBG.G.S.coin=1000;DBG.G.p.dead=1;DBG.G.p.hp=0;DBG.G.ui.dead();return [...document.querySelectorAll('.pan .btn')].map(x=>x.textContent)}),press=t=>p.evaluate(t=>{const x=[...document.querySelectorAll('.pan .btn')].find(x=>x.textContent.includes(t));x&&x.click();return !!x},t),coin=()=>p.evaluate(()=>[DBG.G.S.coin,DBG.G.p.dead,!!document.querySelector('.pan')]),wait=n=>p.waitForTimeout(n);
const fin=(i,c)=>p.evaluate(([i,c])=>{DBG.done(i,{coin:c,t:'x'});return [...document.querySelectorAll('.pan .btn')].map(x=>x.textContent)},[i,c]);
await p.evaluate(async()=>{await go(0,0,5,5);DBG.close()});
let l=await kill();ok('no Ads: one button '+l,l.length===1);await press('Rise');ok('no Ads: a tenth lost '+await coin(),(await coin())[0]===900);
l=await fin(0,100);ok('no Ads: mission has one button '+l,l.length===1);await press('Continue');await wait(100);ok('no Ads: closes',!(await coin())[2]);
await p.evaluate(()=>{window.LOG=[];window.EARN=true;window.Ads={needsPrivacy:true,privacy(){LOG.push('privacy')},ready:k=>!window.OFF,show:k=>{LOG.push(k);return new Promise((r,j)=>setTimeout(()=>window.EARN==='err'?j(Error('x')):r(window.EARN),250))}}});
l=await kill();ok('video offered '+l,l.length===2);await p.screenshot({path:'/tmp/ad1.png'});await press('Watch');ok('game held',await p.evaluate(()=>window.HOLD===1));await wait(500);let c=await coin();ok('all coins kept '+c,c[0]===1000&&!c[1]&&!c[2]);
await p.evaluate(()=>window.EARN=false);await kill();await press('Watch');await wait(500);c=await coin();ok('closed early: still fallen, no gift '+c,c[0]===1000&&c[1]&&c[2]);await press('Rise');ok('then the normal way '+await coin(),(await coin())[0]===900);
await p.evaluate(()=>window.EARN='err');await kill();await press('Watch');await wait(500);ok('ad fails: game goes on',await p.evaluate(()=>!window.HOLD));await press('Rise');
await p.evaluate(()=>{window.EARN=true;DBG.G.S.coin=500;LOG.length=0});await fin(0,100);await p.screenshot({path:'/tmp/ad2.png'});await press('Watch');await wait(500);c=await coin();ok('coins doubled '+c,c[0]===600);await press('Watch');await press('Continue');await wait(500);c=await coin();ok('only once, no second ad '+c+' '+await p.evaluate(()=>LOG+''),c[0]===600&&!c[2]&&await p.evaluate(()=>LOG.length===1));
// the break
const later=m=>p.evaluate(m=>{const n=Date.now;const o=window.N0=window.N0||Date.now;window.SH=(window.SH||0)+m*60e3;Date.now=()=>o.call(Date)+window.SH},m);
await p.evaluate(()=>{LOG.length=0;for(let i=0;i<4;i++)DBG.G.S.ms[i]={k:99,o:[1,1,1],b:1,r:1,i:1,d:1}});await fin(1,10);await press('Continue');await wait(500);ok('too soon: no break',await p.evaluate(()=>!LOG.length));
await later(6);await fin(1,10);await press('Continue');await wait(500);ok('break after six minutes',await p.evaluate(()=>LOG+''==='break'&&!document.querySelector('.pan')));
await later(6);await p.evaluate(()=>{for(let i=1;i<4;i++)DBG.G.S.ms[i].r=0});await fin(1,10);await press('Continue');await wait(500);ok('new player: none',await p.evaluate(()=>LOG.length===1));
await p.evaluate(()=>{for(let i=1;i<4;i++)DBG.G.S.ms[i].r=1;DBG.G.co={pups:[],tick(){},lv:()=>1}});l=await fin(1,10);await press('Continue');await wait(300);ok('with friends: none',l.length===1&&await p.evaluate(()=>{DBG.G.co=null;return LOG.length===1}));
await p.evaluate(()=>{window.OFF=1});l=await kill();ok('offline: no video button',l.length===1);await press('Rise');await p.evaluate(()=>{window.OFF=0;window.onBack()});ok('privacy in the menu',await press('Ad privacy')&&await p.evaluate(()=>LOG.includes('privacy')));
console.log(bad?bad+' FAILED':'ALL OK');await b.close()})()
