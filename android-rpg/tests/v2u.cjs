const L=require('/tmp/lib.cjs');const k=process.argv[2];(async()=>{const {b,p,S}=await L.open(1600,740);
const at=async(h,x,z,lv,eq)=>{await p.evaluate(([h,x,z,lv])=>go(h,x,z,lv),[h,x,z,lv]);if(eq!==undefined)await p.evaluate(async q=>{const g=DBG.G;for(const s of ['weapon','helm','armor','gloves','boots']){const it=DBG.makeItem(g.hero,9,q,s);it.q=q;g.S.eq[s]=it}await DBG.Gm.wear()},eq);for(let i=0;i<4;i++){await p.waitForTimeout(400);await p.evaluate(()=>{const g=DBG.G;g.p.inv=99;ff(9)})}};
const F={fight:async()=>{await at(0,-34,-46,8,2);await p.evaluate(()=>{const g=DBG.G;const e=DBG.Gm.nearest(g.p.x,g.p.z,40);for(let i=0;i<12;i++){const q=DBG.Gm.nearest(g.p.x,g.p.z,40);if(!q)break;q.agro=1}g.p.inv=99;ff(30);g.atk=true;ff(8);shot()})},
graves:async()=>{await at(2,98,-94,9,1);await p.evaluate(()=>{const g=DBG.G;for(const e of g.foes)e.agro=1;ff(25);g.p.mp=200;DBG.Gm.skill(0);ff(7);shot()})},
map:async()=>{await at(0,3,7,9);await p.evaluate(()=>{DBG.W.seen.fill(1);DBG.map(false)});await p.waitForTimeout(500)},
crypt:async()=>{await at(3,98,-134,9,3);await p.evaluate(()=>{const g=DBG.G;for(const e of g.foes)e.agro=1;ff(25);g.atk=true;ff(9);shot()})},
back:async()=>{await at(1,3,9,9,1);await p.evaluate(()=>{const g=DBG.G;g.joy.y=1;ff(14);shot()})},
skills:async()=>{await at(7,3,7,9);await p.evaluate(()=>DBG.skills());await p.waitForTimeout(700)}};
await F[k]();await p.waitForTimeout(250);await S('u_'+k);await b.close()})()
