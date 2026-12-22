// contact sheet of the run: rows = drawn sides, columns = 8 moments. usage: run.cjs <hero> <gear tier or -1> <out> [helm 0/1]
const L=require(__dirname+'/lib.cjs');const [h,q,out,hm]=process.argv.slice(2);(async()=>{const {b,p}=await L.open(1000,1000);await p.evaluate(([h])=>go(h,3,8,9),[+h]);
await p.evaluate(async([q,hm])=>{const g=DBG.G;for(const s of ['weapon','helm','armor','gloves','boots']){if(s==='helm'&&!hm){g.S.eq.helm=null;continue}const it=DBG.makeItem(g.hero,9,q,s);it.q=q;g.S.eq[s]=it}await DBG.Gm.wear();g.dist=13},[+q,+hm||0]);await p.addStyleTag({content:'body>*:not(canvas){opacity:0!important}'});await p.evaluate(()=>ff(20));
const D=[[0,1],[.7,.45],[1,0],[.7,-.7],[0,-1]],fs=[];for(const r of (process.env.R||'01234').split('').map(Number)){await p.evaluate(([x,y])=>{const g=DBG.G;g.joy.x=x;g.joy.y=-y;g.p.x=3;g.p.z=8;ff(12,.03);g.joy.x=g.joy.y=0;ff(12,.03);g.p.combo=0;g.atk=1;ff(1,.001);g.atk=0},D[r]);for(let i=0;i<8;i++){await p.evaluate(i=>{const g=DBG.G,P=g.p;g.shake=0;P.at=[.06,.14,.24,.31,.36,.46,.65,.88][i]*P.al-.02;P.act='atk';P.hitDone=1;P.x=3;P.z=8;ff(1,.02);P.x=3;P.z=8;g.camx=3;g.camz=8;ff(0);shot()},i);const [x,y]=await p.evaluate(()=>DBG.Gm.project(DBG.G.p.x,2.2,DBG.G.p.z));const f=`/tmp/an_${out}${r}${i}.png`;fs.push(f);await p.screenshot({path:f,clip:{x:x-125,y:y-135,width:250,height:270}})}}
require('child_process').execFileSync('python3',['-c',`
from PIL import Image
import sys
fs=sys.argv[2:];o=Image.new('RGB',(2000,270*(len(fs)//8)))
for i,f in enumerate(fs):o.paste(Image.open(f).convert('RGB'),(i%8*250,i//8*270))
o.save(sys.argv[1],quality=90)`,`/tmp/atk_${out}.jpg`,...fs]);await b.close()})()
