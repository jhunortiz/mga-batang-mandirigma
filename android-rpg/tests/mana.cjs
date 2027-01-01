// the mana bar over the hero, and no skill without mana
const {open,grid}=require('./lib.cjs');(async()=>{const {b,p,S}=await open(915,412,{deviceScaleFactor:1});let bad=0;const ok=(n,v,x='')=>{console.log(v?'  ok ':' BAD ',n,x);if(!v)bad++};
await p.evaluate(async()=>{window.HOLD=1;await go(0,-34,-46,12);DBG.close();ff(10);const g=DBG.G;g.p.inv=9;g.p.mp=g.p.st.mp;shot()});await S('mn0');
const r=await p.evaluate(()=>{const g=DBG.G,o=[];for(let i=0;i<4;i++){g.p.inv=9;g.p.lock=0;g.p.cd=[0,0,0,0,0,0,0];const a=g.p.mp;DBG.Gm.skill(i);o.push([DBG.Gm.K7.cost(g.hero,g.S,i),a-g.p.mp]);ff(1,.02);g.p.mp=g.p.st.mp}shot();return o});await S('mn1');ok('every skill takes its mana',r.every(x=>Math.abs(x[0]-x[1])<.01),JSON.stringify(r));
const n=await p.evaluate(()=>{const g=DBG.G,o=[];ff(30);g.p.inv=9;for(let i=0;i<4;i++){g.p.lock=0;g.p.cd=[0,0,0,0,0,0,0];g.p.mp=2;DBG.Gm.skill(i);o.push(g.p.mp===2&&g.p.cd[i]===0)}shot();return o});await S('mn2');ok('no skill without mana',n.every(Boolean),n.join());
ok('a potion brings it back',await p.evaluate(()=>{const g=DBG.G;g.p.mp=2;g.S.pot&&0;DBG.Gm.potion('mp');ff(4);return g.p.mp>10}));
console.log(bad?bad+' BAD':'ALL OK');grid(['mn0','mn1','mn2'],'mn',1,915,412);await b.close();process.exit(bad?1:0)})()
