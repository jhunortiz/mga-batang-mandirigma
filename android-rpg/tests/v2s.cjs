const L=require('/tmp/lib.cjs');const [n,h,x,z]=process.argv.slice(2);(async()=>{const {b,p,S}=await L.open();
await p.evaluate(([h,x,z])=>go(h,x,z,18),[+h,+x,+z]);await p.waitForTimeout(1500);await p.evaluate(()=>{DBG.G.joy.x=.7;DBG.G.joy.y=.3;ff(12)});await p.waitForTimeout(1500);await p.evaluate(()=>{ff(14);shot()});await p.waitForTimeout(200);await S('v_'+n);await b.close()})()
