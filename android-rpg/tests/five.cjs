const L=require('/tmp/lib.cjs');(async()=>{const {b,p}=await L.open(400,200);await p.evaluate(()=>{window.HOLD=1});
const sel=(process.argv[2]||'0,1,2,3,4,5,6,7').split(',').map(Number),T=(process.argv[3]||'1').split(',').map(Number);
await p.setViewportSize({width:1600,height:200*sel.length});
await p.evaluate(async([sel,T])=>{document.body.innerHTML='<canvas id=z width=1600 height='+200*sel.length+' style="position:fixed;inset:0;width:1600px;height:'+200*sel.length+'px;background:#777"></canvas>';const x=document.getElementById('z').getContext('2d');let y=0;for(const i of sel){const q=T[y%T.length];const h=DBG.HEROES[i],eq={};for(const s of ['weapon','helm','armor','gloves','boots'])eq[s]={q};const d=await DBG.dress(h,eq);[0,4].forEach((c,k)=>{for(let r=0;r<5;r++)x.drawImage(d.canvas,c*320+40,r*320+20,240,290,(k*5+r)*160,y*200,160,193)});y++}},[sel,T]);
await p.screenshot({path:'/tmp/five.png'});await b.close()})()
