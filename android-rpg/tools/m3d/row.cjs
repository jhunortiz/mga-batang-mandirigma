// row.cjs out body... : bodies side by side in the game light, seen from the front and the back, in two motions
const {open}=require('/home/user/rpg/tests/lib.cjs');const [,,out,...bs]=process.argv;(async()=>{const {b,p}=await open(1400,760);
await p.addStyleTag({content:'#tl,#qt,#mm,#toast,.ab,#stick,#base,#nub,.orb,.pot,#sp,#xp,.big,#big,.nm,#fx,.bar{opacity:0!important}'});
const e=await p.evaluate(async bs=>{await go(0,3,40,30);DBG.close();ff(6);const g=DBG.G,c0=g.p.card,B=c0.constructor,sc=c0.G.parent;g.dist=16;g.foes=[];ff(3);const RX=Math.SQRT1_2;const err=[];
 const R=[DBG.W.RX,DBG.W.RZ],U=[DBG.W.UX,DBG.W.UZ];window.L=[];
 for(const [i,n] of bs.entries())for(let r=0;r<2;r++){const [bn,w,cl]=n.split('/');const c=new B(sc,4.1).through();try{await c.wear({...g.p.card.last||{},body:bn,weapon:w||null,hold:DBG.hold?DBG.hold(w):null,key:/^[rn]\d/.test(bn)?0:1,gloves:i%4,boots:i%4,band:[[20,20,20],[200,60,40],[255,170,120]]})}catch(e){err.push(bn+' '+e.message);continue}
  const X=(i-(bs.length-1)/2)*Math.min(3.4,17/bs.length),Z=r?4.2:-3.4;c.yaw=Math.atan2((r?-1:.35)*U[0]+(r?.3:1)*R[0],(r?-1:.35)*U[1]+(r?.3:1)*R[1]);{const [cn,ct]=(cl||'idle').split(':');c.play(cn,{loop:false});c.tick((+ct||.25)+(0))};c.u.am.value.set(.9,.9,.95);c.u.lt.value.set(1.1,1,.85);c.u.ld.value.set(-.4,.6,.65);c.place(g.camx+R[0]*X+U[0]*Z,0,g.camz+R[1]*X+U[1]*Z);L.push(c)}
 c0.G.visible=false;DBG.G.hud=0;shot();return err},bs);if(e.length)console.log(e);
await p.screenshot({path:'/tmp/'+out+'.jpg',type:'jpeg',quality:88});await b.close()})()
