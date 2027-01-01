// foe.cjs out kind...: each kind (one row) standing, walking, winding up, striking, hurt, lifted, dead; the last one seen from behind
const {open}=require('/home/user/rpg/tests/lib.cjs');const [,,out,...ks]=process.argv;(async()=>{const H=ks.length*330+80;const {b,p}=await open(1500,Math.min(900,Math.max(560,H)));
await p.addStyleTag({content:'#tl,#qt,#mm,#toast,.ab,#stick,#base,#nub,.orb,.pot,#sp,#xp,.big,#big,.nm,#fx,.bar{opacity:0!important}'});
const e=await p.evaluate(async ks=>{await go(0,3,40,30);DBG.close();ff(6);const g=DBG.G,W=DBG.W;g.dist=ks.length>1?20:13;ff(30);for(const q of g.foes)q.c.kill();g.foes=[];g.hud=0;while(!DBG.Gm.ready(ks))await new Promise(r=>setTimeout(r,100));
 const R=[W.RX,W.RZ],U=[W.UX,W.UZ],S=ks.length>1?1:.75,L=[];g.p.card.G.visible=false;
 for(const [r,k] of ks.entries())for(let i=0;i<8;i++){const X=(i-3.5)*3.6*S*(ks.length>1?1:.8),Z=(r-(ks.length-1)/2)*8.5+2,e=DBG.Gm.spawn(k,g.camx+R[0]*X+U[0]*Z*-1,g.camz+R[1]*X+U[1]*Z*-1,20,{sz:Math.min(1,3.6/DBG.MON[k].h)});L.push([e,i])}
 g.foes=[];await new Promise(r=>setTimeout(r,300));
 for(const [e,i] of L){const c=e.c,a=i===7?2.6:.5*(i%2?1:-1)+.1;e.fx=-U[0]*Math.cos(a)+R[0]*Math.sin(a);e.fz=-U[1]*Math.cos(a)+R[1]*Math.sin(a);e.wt=.6;e.ht=.4;e.agro=i>0;e.st=['idle','idle','wind','hit','hurt','idle','idle','idle'][i];
  for(let n=0;n<16;n++){e.t=[0,0,.03+n*.034,n*.012,n*.008,0,0,0][i];if(i<5||i===7)c.act(e,.04,i===1||i===7?1:0,5+n*.04);else c.end(e,.08,i===5,5+n*.04)}
  c.u.am.value.set(.62,.62,.72);c.u.lt.value.set(1.15,.98,.8);c.u.ld.value.set(-.4,.6,.65);c.place(e.x,i===5?1.2:(e.m.fly||0)*1.4*(i<6||i===7?1:0),e.z)}
 shot();return L.map(([e])=>!!e.c.mesh).join()},ks);console.log(e);
await p.screenshot({path:'/tmp/'+out+'.jpg',type:'jpeg',quality:90});await b.close()})()
