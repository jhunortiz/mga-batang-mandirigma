// hero.cjs <hero> <out>: the hero close by in the four armours, phone size
const L=require(__dirname+'/lib.cjs');const h=+process.argv[2]||0,out=process.argv[3]||'hero';(async()=>{const {b,p,S}=await L.open(800,370,{deviceScaleFactor:2.6});
for(let t=0;t<4;t++){await p.evaluate(async([h,t])=>{await go(h,-3,16,20);const g=DBG.G;if(t)for(const s of ['weapon','helm','armor','gloves','boots']){const it=DBG.makeItem(g.hero,[1,6,14,26][t],t,s);it.q=t;g.S.eq[s]=it}await DBG.Gm.wear();g.p.fx=.7;g.p.fz=.7;g.paused=false;g.joy.x=.3;g.joy.y=-.4;ff(3);g.joy.x=g.joy.y=0;ff(4);const el=document.querySelector('.reg,#reg');shot()},[h,t]);await p.waitForTimeout(t?400:3500);await S(out+t)}
await b.close();require('child_process').execFileSync('python3',['-c',`
from PIL import Image
o=Image.new('RGB',(2000,620))
for i in range(4):
    a=Image.open('/tmp/${out}%d.jpg'%i);w,h=a.size;o.paste(a.crop((w//2-250,h//2-330,w//2+250,h//2+290)),(i*500,0))
o.save('/tmp/${out}.jpg',quality=93)`])})()
